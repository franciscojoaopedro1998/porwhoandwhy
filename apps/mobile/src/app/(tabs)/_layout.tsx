import { TabList, TabSlot, Tabs, TabTrigger, type TabTriggerSlotProps } from "expo-router/ui";
import { Compass, House, type LucideIcon, Plus, Target, UserRound } from "lucide-react-native";
import type { ComponentProps } from "react";
import { Platform, Pressable, StyleSheet, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Fonts, Radius, Spacing, TabBarHeight } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Txt } from "@/ui";

type TabButtonProps = Omit<TabTriggerSlotProps, "ref"> &
  Pick<ComponentProps<typeof Pressable>, "ref"> & {
    label: string;
    icon: LucideIcon;
    accent?: boolean;
  };

function TabButton({ label, icon: Icon, accent = false, isFocused, ...props }: TabButtonProps) {
  const theme = useTheme();
  const active = Boolean(isFocused);
  const color = active ? theme.text : theme.muted;

  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      style={styles.tab}
    >
      {accent ? (
        <View
          style={[
            styles.accentIcon,
            { backgroundColor: theme.accent, borderColor: theme.background },
          ]}
        >
          <Icon size={25} color={theme.ink} strokeWidth={2.2} />
        </View>
      ) : (
        <View style={[styles.iconWrap, active && { backgroundColor: theme.surface }]}>
          <Icon size={21} color={color} strokeWidth={active ? 2.2 : 1.8} />
        </View>
      )}
      <Txt
        variant="caption"
        color={accent ? theme.text : color}
        style={[styles.label, (active || accent) && styles.labelActive]}
      >
        {label}
      </Txt>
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
              paddingBottom: insets.bottom + 8,
              backgroundColor: theme.background,
              borderTopColor: theme.border,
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
    left: 0,
    right: 0,
    bottom: 0,
    height: TabBarHeight,
    paddingTop: 9,
    paddingHorizontal: Spacing.one,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  iconWrap: {
    height: 26,
    minWidth: 40,
    borderRadius: Radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  accentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -26,
    borderWidth: 4,
    borderColor: "#FFFFFF",
  },
  label: { fontSize: 10, lineHeight: 13 },
  labelActive: { fontFamily: Fonts.bodySemi },
});
