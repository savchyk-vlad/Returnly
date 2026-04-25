import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ItemForm } from '@/components/ItemForm';
import { useItems } from '@/context/ItemsContext';
import Theme from '@/constants/Theme';

export default function AddItemScreen() {
  const router = useRouter();
  const { addItem, canAddMore } = useItems();

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={88}
      >
        <ScrollView
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces
        >
          <View>
            <ItemForm
              blockedByLimit={!canAddMore}
              submitLabel="Save item"
              onSubmit={async (draft) => {
                const r = await addItem(draft);
                if (r.ok) {
                  router.back();
                }
              }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Theme.background },
  flex: { flex: 1 },
  body: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 },
});
