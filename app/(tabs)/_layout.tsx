import { Pressable, StyleSheet, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import { ReturnlyTabBar } from '@/components/ReturnlyTabBar';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';

export default function TabLayout() {
  const colorScheme = useColorScheme() ?? 'light';
  const router = useRouter();

  return (
    <Tabs
      tabBar={(props) => <ReturnlyTabBar {...props} />}
      screenOptions={{
        headerShown: useClientOnlyValue(false, true),
        headerShadowVisible: false,
        headerStyle: { backgroundColor: Colors[colorScheme].background },
        headerTitleStyle: { fontSize: 18, fontWeight: '600' },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Returns',
          headerRight: () => (
            <Pressable
              onPress={() => router.push('/add-item')}
              style={({ pressed }) => [headerStyles.plusWrap, { marginRight: 16, opacity: pressed ? 0.85 : 1 }]}
              accessibilityLabel="Add item"
              accessibilityRole="button"
            >
              <View style={headerStyles.plusCircle}>
                <FontAwesome name="plus" size={18} color={Colors[colorScheme].tint} />
              </View>
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen
        name="warranties"
        options={{
          title: 'Warranties',
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
        }}
      />
    </Tabs>
  );
}

const headerStyles = StyleSheet.create({
  plusWrap: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
