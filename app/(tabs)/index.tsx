import { useMemo } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';

import { FloatingAddButton } from '@/components/FloatingAddButton';
import { ReturnsEmptyState } from '@/components/ReturnsEmptyState';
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
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.loadingContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <ActivityIndicator size="large" color={Theme.cta} />
      </ScrollView>
    );
  }

  if (sorted.length === 0) {
    return (
      <View style={styles.screen}>
        <ReturnsEmptyState onAdd={() => router.push('/add-item')} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={sorted}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        bounces
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <Text style={styles.hint}>
            {canAddMore
              ? 'Sorted by return deadline. Tap a row to edit.'
              : 'Free plan limit reached. Upgrade in Settings to add more.'}
          </Text>
        }
        renderItem={({ item }) => (
          <ItemRow
            item={item}
            onPress={() => router.push({ pathname: '/item/[id]', params: { id: item.id } })}
          />
        )}
      />
      <FloatingAddButton onPress={() => router.push('/add-item')} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Theme.background },
  list: { padding: 20, paddingBottom: 120 },
  hint: { fontSize: 14, color: Theme.textSecondary, marginBottom: 16, lineHeight: 20 },
  loadingContent: { flexGrow: 1, minHeight: 400, alignItems: 'center', justifyContent: 'center', backgroundColor: Theme.background },
});
