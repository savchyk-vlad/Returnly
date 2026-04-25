import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View, FlatList, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';

import { ItemRow } from '@/components/ItemRow';
import { useItems } from '@/context/ItemsContext';
import { daysUntilReturn, isReturnExpired } from '@/lib/dates';
import type { TrackedItem } from '@/lib/types';
import Theme from '@/constants/Theme';

function sortByReturn(a: TrackedItem, b: TrackedItem) {
  const da = isReturnExpired(a) ? 9999 : daysUntilReturn(a);
  const db = isReturnExpired(b) ? 9999 : daysUntilReturn(b);
  if (da !== db) return da - db;
  return a.name.localeCompare(b.name);
}

export default function ReturnsScreen() {
  const { items, isLoading, canAddMore } = useItems();
  const router = useRouter();
  const sorted = useMemo(() => [...items].sort(sortByReturn), [items]);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Theme.cta} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={sorted}
        keyExtractor={(i) => i.id}
        contentContainerStyle={sorted.length ? styles.list : styles.emptyList}
        ListHeaderComponent={
          sorted.length ? (
            <Text style={styles.hint}>
              {canAddMore
                ? 'Sorted by return deadline. Tap a row to edit.'
                : 'Free plan limit reached. Upgrade in Settings to add more.'}
            </Text>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No items yet</Text>
            <Text style={styles.emptySub}>
              Track a purchase and we will remind you before the return window closes.
            </Text>
            <Pressable
              onPress={() => router.push('/add-item')}
              style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}
            >
              <Text style={styles.ctaText}>Add your first item</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <ItemRow
            item={item}
            onPress={() => router.push({ pathname: '/item/[id]', params: { id: item.id } })}
          />
        )}
      />
      {sorted.length > 0 && (
        <Pressable
          onPress={() => router.push('/add-item')}
          style={({ pressed }) => [styles.fab, pressed && { opacity: 0.9 }]}
        >
          <Text style={styles.fabText}>+</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.background },
  list: { padding: 20, paddingBottom: 100 },
  emptyList: { flexGrow: 1 },
  hint: { fontSize: 14, color: Theme.textSecondary, marginBottom: 16, lineHeight: 20 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Theme.background },
  empty: { flex: 1, paddingHorizontal: 32, paddingTop: 60, alignItems: 'center' },
  emptyTitle: { fontSize: 22, fontWeight: '700', color: Theme.textPrimary, textAlign: 'center' },
  emptySub: {
    marginTop: 12,
    fontSize: 16,
    color: Theme.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  cta: {
    marginTop: 28,
    backgroundColor: Theme.cta,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  ctaText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Theme.cta,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  fabText: { color: '#fff', fontSize: 32, lineHeight: 36, fontWeight: '300', marginTop: -2 },
});
