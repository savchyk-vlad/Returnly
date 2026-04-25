import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import Theme from '@/constants/Theme';

const ILLUSTRATION = require('../assets/images/empty-returns.png');

type Props = { onAdd: () => void };

/**
 * No returns — scroll-safe centered layout, illustration, primary CTA.
 */
export function ReturnsEmptyState({ onAdd }: Props) {
  const fade = useRef(new Animated.Value(0)).current;
  const illScale = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 480,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(illScale, {
        toValue: 1,
        friction: 7,
        tension: 76,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, illScale]);

  const onPress = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onAdd();
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      bounces
    >
      <Animated.View style={[styles.block, { opacity: fade }]}>
        <Animated.Image
          source={ILLUSTRATION}
          style={[
            styles.image,
            {
              opacity: 0.9,
              transform: [{ scale: illScale }],
            },
          ]}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
        <Text style={styles.title}>No returns yet</Text>
        <Text style={styles.subtitle}>You’re all caught up 🎉</Text>
        <Pressable
          onPress={onPress}
          style={({ pressed }) => [
            styles.button,
            { transform: [{ scale: pressed ? 0.98 : 1 }], opacity: pressed ? 0.92 : 1 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Add return"
        >
          <Text style={styles.buttonText}>+ Add Return</Text>
        </Pressable>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Theme.background },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    paddingBottom: 48,
  },
  block: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  image: {
    width: 240,
    maxWidth: '100%',
    height: 220,
    marginBottom: 16,
  },
  title: {
    marginTop: 0,
    fontSize: 23,
    fontWeight: '600',
    color: Theme.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 16,
    lineHeight: 22,
    color: Theme.textSecondary,
    textAlign: 'center',
  },
  button: {
    marginTop: 28,
    minWidth: 200,
    height: 48,
    paddingHorizontal: 24,
    borderRadius: 24,
    backgroundColor: Theme.urgent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
