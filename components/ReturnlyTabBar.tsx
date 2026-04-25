import { useEffect, useRef, type ReactNode } from 'react';
import {
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { Ionicons } from '@expo/vector-icons';

const ACTIVE_BG = '#FF4D4F';
const ACTIVE_FG = '#FFFFFF';
const INACTIVE = '#9CA3AF';
const PILL_H = 46;
const PILL_R = 24;
const ICON = 24;

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const TAB_LABEL: Record<string, string> = {
  index: 'Returns',
  warranties: 'Warranties',
  settings: 'Settings',
};

function TabSymbol({
  routeName,
  color,
  size = ICON,
}: {
  routeName: string;
  color: string;
  size?: number;
}) {
  const wrap = (node: ReactNode) => (
    <View style={styles.iconBox} pointerEvents="none">
      {node}
    </View>
  );

  if (routeName === 'index') {
    return wrap(
      <SymbolView
        name="arrow.uturn.left.circle.fill"
        size={size}
        tintColor={color}
        resizeMode="scaleAspectFit"
        fallback={<Ionicons name="return-up-back" size={size} color={color} />}
      />
    );
  }
  if (routeName === 'warranties') {
    return wrap(
      <SymbolView
        name="checkmark.shield.fill"
        size={size}
        tintColor={color}
        resizeMode="scaleAspectFit"
        fallback={<Ionicons name="shield-checkmark" size={size} color={color} />}
      />
    );
  }
  if (routeName === 'settings') {
    return wrap(
      <SymbolView
        name="gearshape"
        size={size}
        tintColor={color}
        resizeMode="scaleAspectFit"
        fallback={<Ionicons name="settings-outline" size={size} color={color} />}
      />
    );
  }
  return null;
}

/**
 * Custom bottom tabs: red pill for active, icon-only for inactive, label only on active.
 */
export function ReturnlyTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const prev = useRef(state.index);

  useEffect(() => {
    if (prev.current !== state.index) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      prev.current = state.index;
    }
  }, [state.index]);

  return (
    <View
      style={[
        styles.bar,
        {
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const { options } = descriptors[route.key];
        const label = TAB_LABEL[route.name] ?? (typeof options.title === 'string' ? options.title : route.name);
        const activeColor = isFocused ? ACTIVE_FG : INACTIVE;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <View key={route.key} style={styles.slot}>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={options.title != null && typeof options.title === 'string' ? options.title : label}
              onPress={onPress}
              style={({ pressed }) => {
                const base = isFocused ? 1.05 : 1;
                const press = pressed ? 0.96 : 1;
                return [
                  styles.pill,
                  isFocused && styles.pillActive,
                  !isFocused && styles.pillIdle,
                  { transform: [{ scale: base * press }] },
                ];
              }}
            >
              <TabSymbol routeName={route.name} color={activeColor} />
              {isFocused && (
                <Text style={styles.label} numberOfLines={1}>
                  {label}
                </Text>
              )}
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingTop: 10,
    paddingHorizontal: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.06)',
  },
  slot: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: PILL_H,
    borderRadius: PILL_R,
  },
  pillActive: {
    backgroundColor: ACTIVE_BG,
    paddingHorizontal: 18,
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  pillIdle: {
    backgroundColor: 'transparent',
    paddingHorizontal: 12,
  },
  iconBox: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: ACTIVE_FG,
    fontSize: 15,
    fontWeight: '700',
    maxWidth: 120,
  },
});
