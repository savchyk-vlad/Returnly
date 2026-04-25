import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Platform,
  Alert,
} from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { format, parseISO, startOfDay } from 'date-fns';

import Theme from '@/constants/Theme';
import type { TrackedItem } from '@/lib/types';
import { FREE_TIER_MAX_ITEMS } from '@/lib/types';

const WINDOW_CHIPS = [7, 14, 30, 60, 90] as const;
const WARR_CHIPS: (number | null)[] = [null, 12, 24, 36, 60];

type Props = {
  initial?: TrackedItem;
  onSubmit: (data: Omit<TrackedItem, 'id' | 'notificationIds'>) => Promise<void>;
  submitLabel: string;
  onDelete?: () => void;
  deleteLabel?: string;
  /** When true, new item is blocked (free cap). */
  blockedByLimit?: boolean;
};

export function ItemForm({
  initial,
  onSubmit,
  submitLabel,
  onDelete,
  deleteLabel = 'Delete',
  blockedByLimit = false,
}: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [store, setStore] = useState(initial?.store ?? '');
  const [purchase, setPurchase] = useState(() => {
    if (initial?.purchaseDate) return startOfDay(parseISO(initial.purchaseDate));
    return startOfDay(new Date());
  });
  const [returnWindow, setReturnWindow] = useState(
    String(initial?.returnWindowDays ?? 30)
  );
  const [warranty, setWarranty] = useState<number | null>(initial?.warrantyMonths ?? null);
  const [iosPicker, setIosPicker] = useState(false);
  const [androidOpen, setAndroidOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const pick = (d: Date) => {
    setPurchase(startOfDay(d));
  };

  const onDateChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android' && event.type === 'dismissed') {
      setAndroidOpen(false);
      return;
    }
    if (date) pick(date);
    if (Platform.OS === 'android' && event.type === 'set') {
      setAndroidOpen(false);
    }
  };

  const submit = async () => {
    if (blockedByLimit) {
      Alert.alert(
        'Limit reached',
        `Free version tracks up to ${FREE_TIER_MAX_ITEMS} items. Upgrade to Pro for unlimited.`
      );
      return;
    }
    const n = name.trim();
    if (!n) {
      Alert.alert('Name required', 'Add a name for this item.');
      return;
    }
    const rw = parseInt(returnWindow, 10);
    if (Number.isNaN(rw) || rw < 1 || rw > 999) {
      Alert.alert('Return window', 'Use a return window between 1 and 999 days.');
      return;
    }
    setBusy(true);
    try {
      await onSubmit({
        name: n,
        store: store.trim(),
        purchaseDate: format(purchase, 'yyyy-MM-dd'),
        returnWindowDays: rw,
        warrantyMonths: warranty ?? undefined,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.field}>
        <Text style={styles.label}>Item</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Headphones"
          placeholderTextColor={Theme.textSecondary}
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Store (optional)</Text>
        <TextInput
          value={store}
          onChangeText={setStore}
          placeholder="e.g. Amazon"
          placeholderTextColor={Theme.textSecondary}
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Purchase date</Text>
        {Platform.OS === 'ios' ? (
          <>
            <Pressable
              onPress={() => setIosPicker((v) => !v)}
              style={({ pressed }) => [styles.input, styles.datePress, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.dateText}>{format(purchase, 'MMM d, yyyy')}</Text>
            </Pressable>
            {iosPicker && (
              <View>
                <DateTimePicker
                  value={purchase}
                  mode="date"
                  display="inline"
                  onChange={onDateChange}
                  themeVariant="light"
                />
                <Pressable
                  onPress={() => setIosPicker(false)}
                  style={({ pressed }) => [styles.iosDone, pressed && { opacity: 0.8 }]}
                >
                  <Text style={styles.iosDoneText}>Done</Text>
                </Pressable>
              </View>
            )}
          </>
        ) : (
          <>
            <Pressable
              onPress={() => setAndroidOpen(true)}
              style={({ pressed }) => [styles.input, styles.datePress, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.dateText}>{format(purchase, 'MMM d, yyyy')}</Text>
            </Pressable>
            {androidOpen && (
              <DateTimePicker
                value={purchase}
                mode="date"
                display="default"
                onChange={onDateChange}
              />
            )}
          </>
        )}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Return window (days)</Text>
        <View style={styles.chips}>
          {WINDOW_CHIPS.map((d) => {
            const active = returnWindow === String(d);
            return (
              <Pressable
                key={d}
                onPress={() => setReturnWindow(String(d))}
                style={({ pressed }) => [
                  styles.chip,
                  active && styles.chipOn,
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text style={[styles.chipText, active && styles.chipTextOn]}>{d}</Text>
              </Pressable>
            );
          })}
        </View>
        <TextInput
          value={returnWindow}
          onChangeText={setReturnWindow}
          keyboardType="number-pad"
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Warranty (optional)</Text>
        <View style={styles.chips}>
          {WARR_CHIPS.map((m) => {
            const active = m === null ? warranty === null : warranty === m;
            const label = m == null ? 'None' : `${m} mo`;
            return (
              <Pressable
                key={String(m ?? 'n')}
                onPress={() => setWarranty(m)}
                style={({ pressed }) => [
                  styles.chip,
                  active && styles.chipOn,
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text style={[styles.chipText, active && styles.chipTextOn]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable
        onPress={submit}
        disabled={busy}
        style={({ pressed }) => [styles.save, (pressed || busy) && { opacity: 0.85 }]}
      >
        <Text style={styles.saveText}>{busy ? 'Saving…' : submitLabel}</Text>
      </Pressable>

      {onDelete && initial && (
        <Pressable
          onPress={onDelete}
          style={({ pressed }) => [styles.danger, pressed && { opacity: 0.8 }]}
        >
          <Text style={styles.dangerText}>{deleteLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 20, paddingBottom: 32 },
  field: { gap: 8 },
  label: { fontSize: 13, fontWeight: '600', color: Theme.textSecondary, letterSpacing: 0.2 },
  input: {
    backgroundColor: Theme.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Theme.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: Theme.textPrimary,
  },
  datePress: { justifyContent: 'center' },
  dateText: { fontSize: 16, color: Theme.textPrimary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Theme.card,
    borderWidth: 1,
    borderColor: Theme.border,
  },
  chipOn: { backgroundColor: '#111', borderColor: '#111' },
  chipText: { fontSize: 14, color: Theme.textPrimary, fontWeight: '500' },
  chipTextOn: { color: '#fff' },
  save: {
    marginTop: 8,
    backgroundColor: Theme.cta,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveText: { color: Theme.ctaText, fontSize: 17, fontWeight: '600' },
  danger: { alignItems: 'center', paddingVertical: 8 },
  dangerText: { color: Theme.urgent, fontSize: 16, fontWeight: '600' },
  iosDone: { alignItems: 'center', paddingVertical: 12, marginTop: 4 },
  iosDoneText: { color: '#007AFF', fontSize: 17, fontWeight: '600' },
});
