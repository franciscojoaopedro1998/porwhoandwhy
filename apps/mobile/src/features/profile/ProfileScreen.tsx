import Constants from "expo-constants";
import {
  ChevronRight,
  Globe,
  HelpCircle,
  Info,
  LogOut,
  Settings,
  Wallet,
} from "lucide-react-native";
import { Alert, Linking, Pressable, StyleSheet, View } from "react-native";
import { Spacing } from "@/constants/theme";
import { useAuth } from "@/features/auth";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import { Badge, Card, Chip, Divider, Kicker, Screen, SectionHeader, Txt } from "@/ui";

import { IdentityCard } from "./components/IdentityCard";
import { demoMember, type MemberCredential } from "./data";

export function ProfileScreen() {
  const theme = useTheme();
  const { t, locale, setLocale } = useI18n();
  const version = Constants.expoConfig?.version ?? "1.0.0";
  const { session, signOut } = useAuth();
  const member = {
    ...demoMember,
    fullName: session?.user.name?.trim() || demoMember.fullName,
  };

  const demo = (title: string, body: string) => Alert.alert(title, body);

  return (
    <Screen>
      <View style={styles.heading}>
        <Kicker>{t("profile_kicker")}</Kicker>
        <Txt variant="title">{t("profile_title")}</Txt>
      </View>

      <IdentityCard member={member} />

      <View style={styles.skills}>
        {demoMember.skills.map((skill) => (
          <Badge key={skill} label={skill} tone="neutral" />
        ))}
      </View>

      <Divider />

      <View style={styles.section}>
        <SectionHeader title={t("profile_credentials")} />
        <View style={styles.list}>
          {demoMember.credentials.map((credential) => (
            <CredentialCard key={credential.id} credential={credential} />
          ))}
        </View>
      </View>

      <Divider />

      <View style={styles.section}>
        <SectionHeader title={t("profile_preferences")} />
        <Card>
          <View style={styles.prefRow}>
            <View style={styles.prefLabel}>
              <Globe size={16} color={theme.textSecondary} />
              <View style={styles.flex}>
                <Txt variant="smallStrong">{t("profile_language")}</Txt>
                <Txt variant="caption" color={theme.muted}>
                  {t("profile_language_note")}
                </Txt>
              </View>
            </View>
            <View style={styles.languageRow}>
              <Chip
                label={t("language_pt")}
                active={locale === "pt"}
                onPress={() => setLocale("pt")}
              />
              <Chip
                label={t("language_en")}
                active={locale === "en"}
                onPress={() => setLocale("en")}
              />
            </View>
          </View>
        </Card>
      </View>

      <View style={styles.list}>
        <MenuRow
          icon={Wallet}
          label={t("profile_earnings")}
          onPress={() => demo(t("profile_earnings"), t("common_demo"))}
        />
        <MenuRow
          icon={Settings}
          label={t("profile_settings")}
          onPress={() => demo(t("profile_settings"), t("common_demo"))}
        />
        <MenuRow
          icon={HelpCircle}
          label={t("profile_help")}
          onPress={() => {
            void Linking.openURL("mailto:ola@porwhowhy.ao");
          }}
        />
        <MenuRow
          icon={Info}
          label={t("profile_about")}
          onPress={() => demo(t("profile_about"), t("profile_about_body"))}
        />
        <MenuRow icon={LogOut} label={t("profile_logout")} onPress={signOut} />
      </View>

      <View style={styles.about}>
        <Txt variant="caption" color={theme.muted}>
          {t("profile_about_body")}
        </Txt>
        <Txt variant="mono" color={theme.muted}>
          {t("profile_version", { v: version })}
        </Txt>
      </View>
    </Screen>
  );
}

function CredentialCard({ credential }: { credential: MemberCredential }) {
  const theme = useTheme();
  const { t, locale } = useI18n();
  const active = credential.status === "active";

  return (
    <Card>
      <View style={styles.credentialTop}>
        <Badge
          label={active ? t("profile_credential_valid") : t("profile_credential_expired")}
          tone={active ? "verified" : "neutral"}
          dot
        />
        <Txt variant="caption" color={theme.muted}>
          {t("profile_credential_until", {
            date: formatDate(credential.validUntil, locale),
          })}
        </Txt>
      </View>
      <Txt variant="cardTitle">{credential.mission}</Txt>
      <Txt variant="caption" color={theme.muted}>
        {credential.role} · {credential.organizer}
      </Txt>
      <View style={styles.permissions}>
        <Txt variant="caption" color={theme.muted}>
          {t("profile_permissions")}
        </Txt>
        {credential.permissions.map((permission) => (
          <View key={permission} style={styles.permissionRow}>
            <View style={[styles.permissionDot, { backgroundColor: theme.accent }]} />
            <Txt variant="small" color={theme.textSecondary} style={styles.flex}>
              {permission}
            </Txt>
          </View>
        ))}
      </View>
    </Card>
  );
}

function MenuRow({
  icon: Icon,
  label,
  onPress,
}: {
  icon: typeof Settings;
  label: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.menuRow,
        { borderColor: theme.border },
        pressed && styles.pressed,
      ]}
    >
      <Icon size={17} color={theme.textSecondary} />
      <Txt variant="body" style={styles.flex}>
        {label}
      </Txt>
      <ChevronRight size={16} color={theme.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  heading: { gap: Spacing.two },
  skills: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
  section: { gap: Spacing.three },
  list: { gap: Spacing.two },
  prefRow: { gap: Spacing.three },
  prefLabel: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.two },
  languageRow: { flexDirection: "row", gap: Spacing.two },
  credentialTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  permissions: { gap: 5, marginTop: Spacing.one },
  permissionRow: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  permissionDot: { width: 4, height: 4, borderRadius: 2, marginTop: 7 },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    borderWidth: 1,
    borderRadius: 12,
  },
  pressed: { opacity: 0.7 },
  about: { gap: Spacing.one, paddingTop: Spacing.two },
});
