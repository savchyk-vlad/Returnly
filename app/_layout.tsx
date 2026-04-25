import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';

import { ItemsProvider } from '@/context/ItemsContext';
import { useColorScheme } from '@/components/useColorScheme';
import Theme from '@/constants/Theme';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

const navLight = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Theme.background,
    card: Theme.background,
    text: Theme.textPrimary,
    border: Theme.border,
    primary: Theme.cta,
  },
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme() ?? 'light';
  return (
    <ItemsProvider>
      <ThemeProvider value={navLight}>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            contentStyle: { backgroundColor: Theme.background },
            headerStyle: { backgroundColor: Theme.background },
            headerTitleStyle: { fontWeight: '600', color: Theme.textPrimary },
            headerTintColor: Theme.textPrimary,
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="add-item"
            options={{
              title: 'Add item',
              presentation: 'modal',
            }}
          />
          <Stack.Screen
            name="item/[id]"
            options={{
              title: 'Item',
            }}
          />
        </Stack>
      </ThemeProvider>
    </ItemsProvider>
  );
}
