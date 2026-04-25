import * as Crypto from 'expo-crypto';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { FREE_TIER_MAX_ITEMS, type TrackedItem } from '@/lib/types';
import {
  cancelItemNotifications,
  ensureNotificationChannel,
  requestNotificationPermission,
  syncItemReminders,
} from '@/lib/notifications';

const KEY_ITEMS = 'returnly:items';
const KEY_PRO = 'returnly:isPro';

type ItemsContextValue = {
  items: TrackedItem[];
  isPro: boolean;
  isLoading: boolean;
  canAddMore: boolean;
  setIsPro: (v: boolean) => Promise<void>;
  addItem: (draft: Omit<TrackedItem, 'id' | 'notificationIds'>) => Promise<{ ok: true } | { ok: false; reason: 'limit' }>;
  updateItem: (item: TrackedItem) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
};

const ItemsContext = createContext<ItemsContextValue | null>(null);

function parseItems(json: string | null): TrackedItem[] {
  if (!json) return [];
  try {
    const x = JSON.parse(json) as unknown;
    if (!Array.isArray(x)) return [];
    return x.map((row) => {
      if (!row || typeof row !== 'object') return null;
      const o = row as Record<string, unknown>;
      if (
        typeof o.id === 'string' &&
        typeof o.name === 'string' &&
        typeof o.store === 'string' &&
        typeof o.purchaseDate === 'string' &&
        typeof o.returnWindowDays === 'number' &&
        Array.isArray(o.notificationIds)
      ) {
        return {
          id: o.id,
          name: o.name,
          store: o.store,
          purchaseDate: o.purchaseDate,
          returnWindowDays: o.returnWindowDays,
          warrantyMonths: typeof o.warrantyMonths === 'number' ? o.warrantyMonths : undefined,
          notificationIds: o.notificationIds.filter((n) => typeof n === 'string'),
        } as TrackedItem;
      }
      return null;
    }).filter((v): v is TrackedItem => v != null);
  } catch {
    return [];
  }
}

export function ItemsProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<TrackedItem[]>([]);
  const [isPro, setProState] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await ensureNotificationChannel();
      const [rawItems, rawPro] = await Promise.all([
        AsyncStorage.getItem(KEY_ITEMS),
        AsyncStorage.getItem(KEY_PRO),
      ]);
      if (cancelled) return;
      setItems(parseItems(rawItems));
      setProState(rawPro === 'true');
      setIsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback(async (next: TrackedItem[], pro: boolean) => {
    await AsyncStorage.multiSet([
      [KEY_ITEMS, JSON.stringify(next)],
      [KEY_PRO, pro ? 'true' : 'false'],
    ]);
  }, []);

  const setIsPro = useCallback(
    async (v: boolean) => {
      setProState(v);
      await AsyncStorage.setItem(KEY_PRO, v ? 'true' : 'false');
    },
    []
  );

  const canAddMore = isPro || items.length < FREE_TIER_MAX_ITEMS;

  const addItem = useCallback(
    async (draft: Omit<TrackedItem, 'id' | 'notificationIds'>) => {
      if (!isPro && items.length >= FREE_TIER_MAX_ITEMS) {
        return { ok: false as const, reason: 'limit' as const };
      }
      const perm = await requestNotificationPermission();
      if (!perm.granted) {
        // Still save item; user can enable in Settings.
      }
      const base: TrackedItem = {
        ...draft,
        id: Crypto.randomUUID(),
        notificationIds: [],
      };
      const withN = await syncItemReminders(null, base);
      const next = [withN, ...items];
      setItems(next);
      await persist(next, isPro);
      return { ok: true as const };
    },
    [isPro, items, persist]
  );

  const updateItem = useCallback(
    async (updated: TrackedItem) => {
      const before = items.find((i) => i.id === updated.id);
      if (!before) return;
      const draft: TrackedItem = { ...updated, notificationIds: [] };
      const withN = await syncItemReminders(before, draft);
      const next = items.map((i) => (i.id === updated.id ? withN : i));
      setItems(next);
      await persist(next, isPro);
    },
    [items, isPro, persist]
  );

  const removeItem = useCallback(
    async (id: string) => {
      const found = items.find((i) => i.id === id);
      if (found) await cancelItemNotifications(found);
      const next = items.filter((i) => i.id !== id);
      setItems(next);
      await persist(next, isPro);
    },
    [items, isPro, persist]
  );

  const value = useMemo<ItemsContextValue>(
    () => ({
      items,
      isPro,
      isLoading,
      canAddMore,
      setIsPro,
      addItem,
      updateItem,
      removeItem,
    }),
    [addItem, canAddMore, isLoading, isPro, items, removeItem, setIsPro, updateItem]
  );

  return <ItemsContext.Provider value={value}>{children}</ItemsContext.Provider>;
}

export function useItems() {
  const ctx = useContext(ItemsContext);
  if (!ctx) throw new Error('useItems must be used within ItemsProvider');
  return ctx;
}
