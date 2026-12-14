import { palette } from "@pww/design-tokens";
import Constants from "expo-constants";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import {
  Bell,
  ChevronRight,
  ClipboardList,
  HelpCircle,
  History,
  Info,
  LogOut,
  type LucideIcon,
  Menu,
  ReceiptText,
  Settings,
  Wallet,
  X,
} from "lucide-react-native";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Alert,
  BackHandler,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Fonts, ScreenGutter, Spacing } from "@/constants/theme";
import { useAuth } from "@/features/auth";
import { DEMO_NOTIFICATIONS } from "@/features/notifications";
import { useNotificationReadState } from "@/features/notifications/read-state";
import { demoMember } from "@/features/profile/data";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { THEME_PREFERENCES, useThemePreference } from "@/lib/theme-preference";
import { IconButton, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import { Stamp, ThreadMark } from "@/ui/dossier";

/**
 * Drawer da app: navegação secundária (conta, preferências, ajuda) fora da barra de separadores.
 * Escuro como a tab bar, abre da esquerda com spring; fecha ao tocar fora, no X ou no "voltar".
 */

type DrawerValue = { open: () => void; close: () => void; isOpen: boolean };
const DrawerContext = createContext<DrawerValue | null>(null);

const SPRING = { damping: 24, stiffness: 240, mass: 0.8 } as const;
const MUTED = "#8E9494";
const RULE = "rgba(255,255,255,0.1)";

export function DrawerProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const open = useCallback(() => {
    if (Platform.OS !== "web") void Haptics.selectionAsync();
    setMounted(true);
    setIsOpen(true);
  }, []);
  const close = useCallback(() => setIsOpen(false), []);

  const value = useMemo(() => ({ open, close, isOpen }), [open, close, isOpen]);

  return (
    <DrawerContext.Provider value={value}>
      {children}
      {mounted ? <DrawerPanel isOpen={isOpen} onClosed={() => setMounted(false)} /> : null}
    </DrawerContext.Provider>
  );
}

export function useDrawer() {
  const value = useContext(DrawerContext);
  if (!value) throw new Error("useDrawer deve ser usado dentro de DrawerProvider");
  return value;
}

/**
 * Faixa invisível na borda esquerda dos separadores: deslizar para a direita abre o drawer.
 * Fica fora das stacks para não competir com o gesto de voltar do iOS.
 */
export function DrawerEdge() {
  const { open, isOpen } = useDrawer();
  const swipe = usePanGesture({
    runOnJS: true,
    activeOffsetX: 16,
    failOffsetY: [-12, 12],
    onActivate: () => {
      if (!isOpen) open();
    },
  });
  return (
    <GestureDetector gesture={swipe}>
      <View style={styles.edge} />
    </GestureDetector>
  );
}

/** Botão que abre o drawer (cabeçalhos dos separadores). */
export function MenuButton() {
  const { open } = useDrawer();
  const { t } = useI18n();
  return <IconButton icon={Menu} label={t("drawer_open")} onPress={open} />;
}

function DrawerPanel({ isOpen, onClosed }: { isOpen: boolean; onClosed: () => void }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const panelWidth = Math.min(width * 0.86, 360);
  const progress = useSharedValue(0);
  const { close } = useDrawer();
  const { t } = useI18n();

  useEffect(() => {
    const done = (finished?: boolean) => {
      "worklet";
      if (finished && !isOpen) runOnJS(onClosed)();
    };
    if (reduce) progress.value = withTiming(isOpen ? 1 : 0, { duration: 0 }, done);
    else if (isOpen) progress.value = withSpring(1, SPRING);
    else progress.value = withTiming(0, { duration: 180 }, done);
  }, [isOpen, reduce, progress, onClosed]);

  useEffect(() => {
    if (!isOpen) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [isOpen, close]);

  // Arrastar o painel para a esquerda fecha; segue o dedo e decide pela distância ou velocidade.
  const theme = useTheme();
  const drag = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-12, 12],
    failOffsetY: [-14, 14],
    onUpdate: (event) => {
      progress.value = Math.min(1, Math.max(0, 1 + event.translationX / panelWidth));
    },
    onDeactivate: (event) => {
      if (event.translationX < -panelWidth * 0.3 || event.velocityX < -600) close();
      else progress.value = withSpring(1, SPRING);
    },
  });

  const scrim = useAnimatedStyle(() => ({ opacity: progress.value * 0.55 }));
  const panel = useAnimatedStyle(() => ({
    transform: [{ translateX: (progress.value - 1) * panelWidth }],
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={isOpen ? "auto" : "none"}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={close}
        accessibilityRole="button"
        accessibilityLabel={t("drawer_close")}
        importantForAccessibility="no"
      >
        <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrim]} />
      </Pressable>
      <GestureDetector gesture={drag}>
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.panel,
            {
              width: panelWidth,
              paddingTop: insets.top + Spacing.two,
              backgroundColor: theme.panel,
              borderColor: theme.panelBorder,
              borderRightWidth: 1,
            },
            panel,
          ]}
        >
          <DrawerContent bottomInset={insets.bottom} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

function DrawerContent({ bottomInset }: { bottomInset: number }) {
  const router = useRouter();
  const { t, locale, setLocale } = useI18n();
  const { preference, setPreference } = useThemePreference();
  const { session, signOut } = useAuth();
  const { close } = useDrawer();
  const { read } = useNotificationReadState();
  const unread = DEMO_NOTIFICATIONS.filter((n) => !read.includes(n.id)).length;
  const version = Constants.expoConfig?.version ?? "1.0.0";
  const name = session?.user.name?.trim() || demoMember.fullName;

  const go = (action: () => void) => {
    close();
    setTimeout(action, 160);
  };
  const demo = (title: string, body: string) => go(() => Alert.alert(title, body));

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingBottom: bottomInset + Spacing.four }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.top}>
        <BrandMark size={34} tone="inverted" />
        <IconButton icon={X} label={t("drawer_close")} variant="ink" onPress={close} />
      </View>

      <View style={styles.identity}>
        <Txt style={styles.name} numberOfLines={1}>
          {name}
        </Txt>
        <View style={styles.identityRow}>
          <Txt variant="mono" color={MUTED} style={styles.ref}>
            {demoMember.ref}
          </Txt>
          <Stamp label={t("profile_active")} tone="teal" solid tilt={-3} />
        </View>
      </View>

      <Section label={t("drawer_section_account")} />
      <Row
        icon={Bell}
        label={t("notif_title")}
        badge={unread > 0 ? String(unread) : undefined}
        onPress={() => go(() => router.push("/notifications"))}
      />
      <Row
        icon={Wallet}
        label={t("profile_earnings")}
        onPress={() => go(() => router.push("/earnings"))}
      />
      <Row
        icon={ClipboardList}
        label={t("drawer_forms")}
        onPress={() => go(() => router.push("/forms"))}
      />
      <Row
        icon={History}
        label={t("drawer_history")}
        onPress={() => go(() => router.push("/history"))}
      />
      <Row
        icon={ReceiptText}
        label={t("drawer_purchases")}
        onPress={() => go(() => router.push("/purchases"))}
      />
      <Row
        icon={Settings}
        label={t("profile_settings")}
        onPress={() => demo(t("profile_settings"), t("common_demo"))}
      />

      <Section label={t("profile_preferences")} />
      <View style={styles.pref}>
        <Txt variant="bodyStrong" color={palette.white}>
          {t("profile_language")}
        </Txt>
        <View style={styles.segment}>
          {(["pt", "en"] as const).map((code) => {
            const active = locale === code;
            return (
              <Pressable
                key={code}
                onPress={() => setLocale(code)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                style={[
                  styles.segmentItem,
                  { backgroundColor: active ? palette.white : "transparent" },
                ]}
              >
                <Txt variant="smallStrong" color={active ? palette.obsidian : MUTED}>
                  {t(code === "pt" ? "language_pt" : "language_en")}
                </Txt>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.pref}>
        <Txt variant="bodyStrong" color={palette.white}>
          {t("drawer_theme")}
        </Txt>
        <Segment
          options={THEME_PREFERENCES.map((value) => ({ value, label: t(`theme_${value}`) }))}
          value={preference}
          onChange={setPreference}
        />
      </View>

      <Section label={t("drawer_section_help")} />
      <Row
        icon={HelpCircle}
        label={t("profile_help")}
        onPress={() => go(() => void Linking.openURL("mailto:ola@porwhowhy.ao"))}
      />
      <Row
        icon={Info}
        label={t("profile_about")}
        onPress={() => demo(t("profile_about"), t("profile_about_body"))}
      />

      <View style={styles.rule}>
        <ThreadMark width={34} />
        <Txt variant="small" color={palette.white} style={styles.flex}>
          {t("fc_rule_free")}
        </Txt>
      </View>

      <Pressable
        onPress={() => go(signOut)}
        accessibilityRole="button"
        accessibilityLabel={t("profile_logout")}
        style={({ pressed }) => [styles.logout, pressed && styles.pressed]}
      >
        <LogOut size={18} color="#FF8A80" strokeWidth={1.8} />
        <Txt variant="bodyStrong" color="#FF8A80">
          {t("profile_logout")}
        </Txt>
      </Pressable>

      <Txt variant="mono" color={MUTED} style={styles.version}>
        {t("profile_version", { v: version })}
      </Txt>
    </ScrollView>
  );
}

function Segment<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.segment}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={[
              styles.segmentItem,
              { backgroundColor: active ? palette.white : "transparent" },
            ]}
          >
            <Txt variant="smallStrong" color={active ? palette.obsidian : MUTED}>
              {option.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

function Section({ label }: { label: string }) {
  return (
    <Txt variant="mono" color={palette.teal} style={styles.section}>
      {label}
    </Txt>
  );
}

function Row({
  icon: Icon,
  label,
  badge,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  badge?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Icon size={19} color={MUTED} strokeWidth={1.8} />
      <Txt variant="bodyStrong" color={palette.white} style={styles.flex}>
        {label}
      </Txt>
      {badge ? (
        <View style={styles.badge}>
          <Txt variant="mono" color={palette.obsidian} style={styles.badgeText}>
            {badge}
          </Txt>
        </View>
      ) : null}
      <ChevronRight size={16} color={MUTED} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  scrim: { backgroundColor: "#000" },
  edge: { position: "absolute", left: 0, top: 120, bottom: 140, width: 18 },
  panel: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: palette.obsidian,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 18,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 24,
    shadowOffset: { width: 8, height: 0 },
    elevation: 24,
  },
  content: { paddingHorizontal: ScreenGutter },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  identity: {
    gap: Spacing.two,
    paddingVertical: Spacing.four,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: RULE,
  },
  name: { fontFamily: Fonts.heading, fontSize: 24, letterSpacing: -0.6, color: palette.white },
  identityRow: { flexDirection: "row", alignItems: "center", gap: Spacing.three },
  ref: { fontSize: 12, letterSpacing: 0.8 },
  section: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    marginTop: Spacing.four,
    marginBottom: Spacing.one,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    minHeight: 52,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: RULE,
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 4,
    paddingHorizontal: 6,
    backgroundColor: palette.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontSize: 11 },
  pref: { gap: Spacing.two, paddingVertical: Spacing.two },
  segment: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: RULE,
    borderRadius: 8,
    padding: 3,
  },
  segmentItem: {
    flex: 1,
    minHeight: 40,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  rule: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    marginTop: Spacing.five,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: "rgba(0,199,183,0.35)",
    borderRadius: 8,
  },
  logout: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    minHeight: 52,
    marginTop: Spacing.four,
  },
  version: { fontSize: 10, letterSpacing: 1, marginTop: Spacing.two },
});
