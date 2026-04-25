import { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

import { useItems } from '@/context/ItemsContext';
import { FREE_TIER_MAX_ITEMS } from '@/lib/types';
import Theme from '@/constants/Theme';
import { requestNotificationPermission } from '@/lib/notifications';

export default function SettingsScreen() {
  const { items, isPro, canAddMore, setIsPro } = useItems();
  const [status, setStatus] = useState<Notifications.NotificationPermissionsStatus | null>(null);

  useEffect(() => {
    void Notifications.getPermissionsAsync().then(setStatus);
  }, []);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      bounces
    >
      <View style={styles.block}>
        <Text style={styles.h}>Plan</Text>
        <Text style={styles.p}>
          {isPro
            ? 'Pro — unlimited items'
            : `Free — up to ${FREE_TIER_MAX_ITEMS} items (${items.length} used).`}
        </Text>
        {!isPro && !canAddMore && (
          <Text style={styles.warn}>Item limit reached. Pro unlocks unlimited tracking (coming next).</Text>
        )}
        {__DEV__ && (
          <Pressable
            onPress={() => setIsPro(!isPro)}
            style={({ pressed }) => [styles.btn, pressed && { opacity: 0.9 }]}
          >
            <Text style={styles.btnText}>[dev] Pro: {isPro ? 'on' : 'off'}</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.block}>
        <Text style={styles.h}>Reminders</Text>
        <Text style={styles.p}>
          Status: {status == null ? '…' : status.granted ? 'enabled' : 'not enabled'}
        </Text>
        <Pressable
          onPress={async () => {
            const r = await requestNotificationPermission();
            setStatus(r);
            if (Platform.OS === 'ios' && r.status === 'denied') {
              Linking.openSettings();
            }
          }}
          style={({ pressed }) => [styles.btn, pressed && { opacity: 0.9 }]}
        >
          <Text style={styles.btnText}>
            {status?.granted ? 'Re-check permission' : 'Enable notifications'}
          </Text>
        </Pressable>
        <Text style={styles.s}>
          We only schedule on-device alerts for 3 days, 1 day, and the last day before your return
          deadline. No account and no server.
        </Text>
      </View>

      <View style={styles.block}>
        <Text style={styles.h}>About</Text>
        <Text style={styles.s}>Version {Constants.expoConfig?.version ?? '1.0.0'}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Theme.background },
  content: { padding: 20, paddingBottom: 100, gap: 24, flexGrow: 1 },
  block: { gap: 10 },
  h: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6, color: Theme.textSecondary },
  p: { fontSize: 16, color: Theme.textPrimary, lineHeight: 22 },
  s: { fontSize: 14, color: Theme.textSecondary, lineHeight: 20 },
  warn: { color: Theme.urgent, fontSize: 14, lineHeight: 20 },
  btn: { alignSelf: 'flex-start', backgroundColor: Theme.card, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1, borderColor: Theme.border },
  btnText: { color: Theme.textPrimary, fontWeight: '600', fontSize: 16 },
});
