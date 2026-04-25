import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ItemForm } from '@/components/ItemForm';
import { useItems } from '@/context/ItemsContext';
import Theme from '@/constants/Theme';

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { items, updateItem, removeItem } = useItems();
  const router = useRouter();
  const item = items.find((i) => i.id === id);

  if (!item) {
    return (
      <View style={styles.miss}>
        <Text style={styles.missText}>We could not find this item.</Text>
      </View>
    );
  }

  const onDelete = () => {
    Alert.alert('Delete item?', 'Reminders for this return will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removeItem(item.id);
          router.replace('/(tabs)');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={88}
      >
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <ItemForm
            initial={item}
            submitLabel="Save changes"
            onDelete={onDelete}
            onSubmit={async (draft) => {
              await updateItem({ ...item, ...draft });
              router.back();
            }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Theme.background },
  flex: { flex: 1 },
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
  miss: { flex: 1, backgroundColor: Theme.background, alignItems: 'center', justifyContent: 'center', padding: 24 },
  missText: { fontSize: 16, color: Theme.textSecondary, textAlign: 'center' },
});
