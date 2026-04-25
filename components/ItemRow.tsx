import { Pressable, StyleSheet, Text, View } from 'react-native';
import { format } from 'date-fns';

import type { TrackedItem } from '@/lib/types';
import { returnDeadline } from '@/lib/dates';
import { urgencyForItem } from '@/lib/urgency';
import Theme from '@/constants/Theme';

type Props = { item: TrackedItem; onPress: () => void };

export function ItemRow({ item, onPress }: Props) {
  const u = urgencyForItem(item);
  const by = returnDeadline(item.purchaseDate, item.returnWindowDays);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, { backgroundColor: u.background }, pressed && { opacity: 0.9 }]}
    >
      <View style={styles.top}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={[styles.badge, { color: u.color }]}>{u.label}</Text>
      </View>
      {item.store ? <Text style={styles.meta}>{item.store}</Text> : null}
      <Text style={styles.meta}>
        Return by {format(by, 'MMM d, yyyy')}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Theme.border,
  },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { fontSize: 18, fontWeight: '600', color: Theme.textPrimary, flex: 1 },
  badge: { fontSize: 15, fontWeight: '600' },
  meta: { marginTop: 4, fontSize: 14, color: Theme.textSecondary },
});
