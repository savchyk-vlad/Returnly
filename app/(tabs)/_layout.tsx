import { Pressable } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';

function TabBarIcon(props: { name: React.ComponentProps<typeof FontAwesome>['name']; color: string }) {
  return <FontAwesome size={24} style={{ marginBottom: -2 }} {...props} />;
}

export default function TabLayout() {
  const colorScheme = useColorScheme() ?? 'light';
  const router = useRouter();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme].tint,
        headerShown: useClientOnlyValue(false, true),
        headerShadowVisible: false,
        headerStyle: { backgroundColor: Colors[colorScheme].background },
        headerTitleStyle: { fontSize: 18, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Returns',
          tabBarIcon: ({ color }) => <TabBarIcon name="undo" color={color} />,
          headerRight: () => (
            <Pressable
              onPress={() => router.push('/add-item')}
              style={({ pressed }) => ({ marginRight: 16, opacity: pressed ? 0.6 : 1 })}
            >
              <FontAwesome name="plus" size={22} color={Colors[colorScheme].tint} />
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen
        name="warranties"
        options={{
          title: 'Warranties',
          tabBarIcon: ({ color }) => <TabBarIcon name="shield" color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <TabBarIcon name="cog" color={color} />,
        }}
      />
    </Tabs>
  );
}
