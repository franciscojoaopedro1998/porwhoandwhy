import * as Haptics from "expo-haptics";
import { TabList, TabSlot, Tabs, TabTrigger, type TabTriggerSlotProps } from "expo-router/ui";
import { Compass, House, type LucideIcon, Plus, Target, UserRound } from "lucide-react-native";
import { type ComponentProps, useEffect } from "react";
import {
  type GestureResponderEvent,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Fonts, Radius, TabBarFloat, TabBarHeight } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";

const SPRING = { damping: 18, stiffness: 220, mass: 0.7 } as const;

type TabButtonProps = Omit<TabTriggerSlotProps, "ref"> &
  Pick<ComponentProps<typeof Pressable>, "ref"> & {
    label: string;
    icon: LucideIcon;
    accent?: boolean;
  };

function tick() {
  if (Platform.OS !== "web") void Haptics.selectionAsync();
}

/**
 * Separador: inactivo mostra só o ícone; activo abre uma pílula escura com o rótulo (spring).
 * O botão central (Registar) é a acção principal do explorador e fica sempre em destaque.
 */
function TabButton({
  label,
  icon: Icon,
  accent = false,
  isFocused,
  onPress,
  ...props
}: TabButtonProps) {
  const theme = useTheme();
  const active = Boolean(isFocused);
  const progress = useSharedValue(active ? 1 : 0);
  const press = useSharedValue(0);

  useEffect(() => {
    progress.value = withSpring(active ? 1 : 0, SPRING);
  }, [active, progress]);

  const pillStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scaleX: interpolate(progress.value, [0, 1], [0.6, 1]) }],
  }));
  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(press.value, [0, 1], [1, 0.9]) }],
  }));
  const labelStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    maxWidth: interpolate(progress.value, [0, 1], [0, 90]),
    marginLeft: interpolate(progress.value, [0, 1], [0, 6]),
  }));

  const handlePress = (event: GestureResponderEvent) => {
    tick();
    onPress?.(event);
  };

  if (accent) {
    return (
      <Pressable
        {...props}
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
        style={styles.accentTab}
      >
        <Animated.View
          style={[styles.accentButton, { backgroundColor: theme.accent }, contentStyle]}
        >
          <Plus size={26} color={theme.ink} strokeWidth={2.6} />
        </Animated.View>
      </Pressable>
    );
  }

  const fg = active ? theme.inkForeground : theme.muted;

  return (
    <Pressable
      {...props}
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
      style={styles.tab}
    >
      <Animated.View style={[styles.tabInner, contentStyle]}>
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.pill, { backgroundColor: theme.text }, pillStyle]}
        />
        <Icon size={21} color={fg} strokeWidth={active ? 2.3 : 1.9} />
        <Animated.Text
          numberOfLines={1}
          style={[styles.label, { color: theme.background }, labelStyle]}
        >
          {label}
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { t } = useI18n();
  // Na web o documento faz scroll (pré-visualização); a barra fica presa ao fundo do ecrã.
  const webFixed = Platform.OS === "web" ? ({ position: "fixed", zIndex: 20 } as ViewStyle) : null;

  return (
    <Tabs style={[styles.root, { backgroundColor: theme.background }]}>
      <TabSlot />
      <TabList asChild>
        <View
          style={StyleSheet.flatten([
            styles.bar,
            webFixed,
            {
              bottom: insets.bottom + TabBarFloat,
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ])}
        >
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
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bar: {
    position: "absolute",
    left: 14,
    right: 14,
    height: TabBarHeight,
    paddingHorizontal: 8,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 14,
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", height: "100%" },
  tabInner: {
    height: 42,
    minWidth: 42,
    paddingHorizontal: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  pill: { borderRadius: Radius.pill },
  label: { fontFamily: Fonts.bodySemi, fontSize: 12, overflow: "hidden" },
  accentTab: { width: 64, alignItems: "center", justifyContent: "center" },
  accentButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#00BFAE",
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
