import { Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import Theme from '@/constants/Theme';

type Props = { onPress: () => void };

const BASE_BOTTOM = 28;
const H = 52;
const R = 26;

/**
 * Home-only FAB: “+ Add Return” — bottom-right, above tab & safe area.
 */
export function FloatingAddButton({ onPress }: Props) {
  const insets = useSafeAreaInsets();

  const handle = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Pressable
      onPress={handle}
      style={({ pressed }) => [
        styles.btn,
        { bottom: BASE_BOTTOM + insets.bottom, right: 20 },
        {
          opacity: pressed ? 0.9 : 1,
          transform: [{ scale: pressed ? 0.96 : 1 }],
        },
      ]}
      accessibilityLabel="Add return"
      accessibilityRole="button"
    >
      <Text style={styles.text}>+ Add Return</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    position: 'absolute',
    zIndex: 2,
    height: H,
    minHeight: H,
    minWidth: 200,
    paddingHorizontal: 28,
    borderRadius: R,
    backgroundColor: Theme.urgent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF4D4F',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
