import {
  LOGO_DOT_R,
  LOGO_DOT_Y,
  LOGO_LEFT_X,
  LOGO_RIGHT_X,
  palette,
  threadPath,
} from "@pww/design-tokens";
import * as Haptics from "expo-haptics";
import { TabList, TabSlot, Tabs, TabTrigger, type TabTriggerSlotProps } from "expo-router/ui";
import { Compass, House, type LucideIcon, Plus, Target, UserRound } from "lucide-react-native";
import { type ComponentProps, createContext, useContext, useEffect, useRef, useState } from "react";
import {
  type GestureResponderEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";

import { Fonts, TabBarFloat, TabBarHeight } from "@/constants/theme";
import { DrawerEdge } from "@/features/drawer";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";

/**
 * Barra de separadores "O Fio": escura e flutuante. O separador activo é marcado pelo fio da
 * marca (o arco teal que liga os dois "?"), que desliza de separador em separador.
 */

const SPRING = { damping: 20, stiffness: 260, mass: 0.6 } as const;
const THREAD_W = 30;
const BAR_INK = palette.obsidian;
const IDLE = "#7C8282";

type Indicator = { x: SharedValue<number>; ready: SharedValue<number>; reduce: boolean };
const IndicatorContext = createContext<Indicator | null>(null);

function tick() {
  if (Platform.OS !== "web") void Haptics.selectionAsync();
}

type TabButtonProps = Omit<TabTriggerSlotProps, "ref"> &
  Pick<ComponentProps<typeof Pressable>, "ref"> & {
    label: string;
    icon: LucideIcon;
    accent?: boolean;
  };

function TabButton({
  label,
  icon: Icon,
  accent = false,
  isFocused,
  onPress,
  ...props
}: TabButtonProps) {
  const indicator = useContext(IndicatorContext);
  const active = Boolean(isFocused);
  const center = useRef<number | null>(null);
  const press = useSharedValue(0);
  const on = useSharedValue(active ? 1 : 0);

  const moveHere = () => {
    if (!indicator || center.current === null || accent) return;
    const target = center.current - THREAD_W / 2;
    indicator.x.value =
      indicator.ready.value && !indicator.reduce ? withSpring(target, SPRING) : target;
    indicator.ready.value = 1;
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: só reage à mudança de separador
  useEffect(() => {
    on.value = withSpring(active ? 1 : 0, SPRING);
    if (active) moveHere();
  }, [active]);

  const onLayout = (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    center.current = x + width / 2;
    if (active) moveHere();
  };

  const scale = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(press.value, [0, 1], [1, 0.88]) },
      { translateY: accent ? 0 : interpolate(on.value, [0, 1], [3, -1]) },
    ],
  }));

  const handlePress = (event: GestureResponderEvent) => {
    tick();
    onPress?.(event);
  };

  return (
    <Pressable
      {...props}
      onLayout={onLayout}
      onPress={handlePress}
      onPressIn={() => {
        press.value = withSpring(1, SPRING);
      }}
      onPressOut={() => {
        press.value = withSpring(0, SPRING);
      }}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      style={accent ? styles.accentTab : styles.tab}
    >
      {accent ? (
        <Animated.View style={[styles.accentButton, scale]}>
          <Plus size={24} color={BAR_INK} strokeWidth={2.8} />
        </Animated.View>
      ) : (
        <Animated.View style={[styles.tabInner, scale]}>
          <Icon size={21} color={active ? palette.white : IDLE} strokeWidth={active ? 2.2 : 1.8} />
          <Animated.Text
            numberOfLines={1}
            style={[styles.label, { color: active ? palette.white : IDLE }]}
          >
            {label}
          </Animated.Text>
        </Animated.View>
      )}
    </Pressable>
  );
}

/** O fio da marca, recortado do logo (os dois pontos e o arco). */
function Thread() {
  return (
    <Svg width={THREAD_W} height={16} viewBox="24 61 52 28">
      <Path d={threadPath} fill={palette.teal} />
      {[LOGO_LEFT_X, LOGO_RIGHT_X].map((cx) => (
        <Circle key={cx} cx={cx} cy={LOGO_DOT_Y} r={LOGO_DOT_R} fill={palette.teal} />
      ))}
    </Svg>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const theme = useTheme();
  const reduce = useReducedMotion();
  const x = useSharedValue(0);
  const ready = useSharedValue(0);
  const [indicator] = useState<Indicator>(() => ({ x, ready, reduce }));
  indicator.reduce = reduce;

  const threadStyle = useAnimatedStyle(() => ({
    opacity: ready.value,
    transform: [{ translateX: x.value }],
  }));

  // Na web o documento faz scroll (pré-visualização); a barra fica presa ao fundo do ecrã.
  const webFixed = Platform.OS === "web" ? ({ position: "fixed", zIndex: 20 } as ViewStyle) : null;

  return (
    <IndicatorContext.Provider value={indicator}>
      <Tabs style={styles.root}>
        <TabSlot />
        <DrawerEdge />
        <TabList asChild>
          <View
            style={StyleSheet.flatten([
              styles.bar,
              { backgroundColor: theme.panel, borderColor: theme.panelBorder, borderWidth: 1 },
              webFixed,
              { bottom: insets.bottom + TabBarFloat },
            ])}
          >
            <Animated.View pointerEvents="none" style={[styles.thread, threadStyle]}>
              <Thread />
            </Animated.View>
            <TabTrigger name="index" href="/(tabs)" asChild>
              <TabButton label={t("nav_home")} icon={House} />
            </TabTrigger>
            <TabTrigger name="discover" href="/discover" asChild>
              <TabButton label={t("nav_discover")} icon={Compass} />
            </TabTrigger>
            <TabTrigger name="submit" href="/submit" asChild>
              <TabButton label={t("nav_submit")} icon={Plus} accent />
            </TabTrigger>
            <TabTrigger name="missions" href="/missions" asChild>
              <TabButton label={t("nav_missions")} icon={Target} />
            </TabTrigger>
            <TabTrigger name="profile" href="/profile" asChild>
              <TabButton label={t("nav_profile")} icon={UserRound} />
            </TabTrigger>
          </View>
        </TabList>
      </Tabs>
    </IndicatorContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bar: {
    position: "absolute",
    left: 12,
    right: 12,
    height: TabBarHeight,
    paddingHorizontal: 6,
    borderRadius: 24,
    backgroundColor: BAR_INK,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 16,
  },
  thread: { position: "absolute", left: 0, bottom: 5 },
  tab: { flex: 1, height: "100%", alignItems: "center", justifyContent: "center" },
  tabInner: { alignItems: "center", gap: 3 },
  label: { fontFamily: Fonts.bodySemi, fontSize: 10, letterSpacing: 0.2 },
  accentTab: { width: 62, height: "100%", alignItems: "center", justifyContent: "center" },
  accentButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: palette.teal,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "0deg" }],
  },
});
