import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';

import { useItems } from '@/context/ItemsContext';
import type { TrackedItem } from '@/lib/types';
import { warrantyEndDate, daysUntilWarrantyEnd } from '@/lib/dates';
import Theme from '@/constants/Theme';

function withWarranty(item: TrackedItem): item is TrackedItem & { warrantyMonths: number } {
  return item.warrantyMonths != null && item.warrantyMonths > 0;
}

export default function WarrantiesScreen() {
  const { items, isLoading } = useItems();
  const router = useRouter();
  const list = useMemo(() => {
    return items
      .filter(withWarranty)
      .sort((a, b) => {
        const da = daysUntilWarrantyEnd(a) ?? 0;
        const db = daysUntilWarrantyEnd(b) ?? 0;
        const aX = da < 0;
        const bX = db < 0;
        if (aX !== bX) return aX ? 1 : -1;
        return da - db;
      });
  }, [items]);

  if (isLoading) return <View style={styles.screen} />;

  return (
    <FlatList
      style={styles.screen}
      data={list}
      keyExtractor={(i) => i.id}
      contentContainerStyle={list.length ? styles.list : styles.emptyList}
      showsVerticalScrollIndicator={false}
      bounces
      keyboardShouldPersistTaps="handled"
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No warranties yet</Text>
          <Text style={styles.emptySub}>
            Add warranty months when you create or edit a purchase. We will show the timeline here.
          </Text>
        </View>
      }
      renderItem={({ item }) => {
        const end = warrantyEndDate(item.purchaseDate, item.warrantyMonths!);
        const left = daysUntilWarrantyEnd(item);
        const sub =
          left == null
            ? ''
            : left < 0
              ? 'Expired'
              : left === 0
                ? 'Last day of warranty'
                : left === 1
                  ? '1 day left on warranty'
                  : `${left} days left on warranty`;
        return (
          <Pressable
            onPress={() => router.push({ pathname: '/item/[id]', params: { id: item.id } })}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
          >
            <Text style={styles.name} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.sub}>{sub}</Text>
            <Text style={styles.meta}>Warranty through {format(end, 'MMM d, yyyy')}</Text>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.background },
  list: { padding: 20, paddingBottom: 100 },
  emptyList: { flexGrow: 1, justifyContent: 'center', padding: 20, paddingBottom: 40 },
  card: {
    backgroundColor: '#F0FDF4',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  name: { fontSize: 18, fontWeight: '600', color: Theme.textPrimary },
  sub: { marginTop: 4, fontSize: 15, color: Theme.safe, fontWeight: '600' },
  meta: { marginTop: 4, fontSize: 14, color: Theme.textSecondary },
  empty: { paddingHorizontal: 32, paddingTop: 60, alignItems: 'center' },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: Theme.textPrimary, textAlign: 'center' },
  emptySub: { marginTop: 10, fontSize: 16, color: Theme.textSecondary, textAlign: 'center', lineHeight: 22 },
});
