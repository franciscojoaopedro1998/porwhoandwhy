import { palette } from "@pww/design-tokens";
import Constants from "expo-constants";
import { Globe, HelpCircle, Info, LogOut, Settings, Wallet } from "lucide-react-native";
import { Alert, Linking, StyleSheet, View } from "react-native";
import { Spacing } from "@/constants/theme";
import { useAuth } from "@/features/auth";
import { useFieldCaptures } from "@/features/field-capture";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import { Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import {
  DossierRow,
  Ledger,
  Masthead,
  Overline,
  SectionRule,
  Stamp,
  Stub,
  Tag,
  UnderlineTabs,
} from "@/ui/dossier";

import { IdentityCard } from "./components/IdentityCard";
import { demoMember, type MemberCredential } from "./data";

export function ProfileScreen() {
  const theme = useTheme();
  const { t, locale, setLocale } = useI18n();
  const version = Constants.expoConfig?.version ?? "1.0.0";
  const { session, signOut } = useAuth();
  const { captures, pendingSync } = useFieldCaptures();
  const member = {
    ...demoMember,
    fullName: session?.user.name?.trim() || demoMember.fullName,
  };

  const demo = (title: string, body: string) => Alert.alert(title, body);

  return (
    <Screen>
      <Masthead overline={t("profile_kicker")} title={t("profile_title")} />

      <IdentityCard member={member} />

      <View style={styles.tags}>
        {demoMember.skills.map((skill) => (
          <Tag key={skill} label={skill} />
        ))}
      </View>

      <Ledger
        cells={[
          { value: captures.length, label: t("fc_stat_total") },
          { value: pendingSync, label: t("fc_stat_queued"), accent: true },
          {
            value: demoMember.credentials.filter((c) => c.status === "active").length,
            label: t("profile_credentials"),
          },
        ]}
      />

      <View style={styles.section}>
        <SectionRule index={1} title={t("profile_credentials")} />
        <View style={styles.list}>
          {demoMember.credentials.map((credential) => (
            <CredentialCard key={credential.id} credential={credential} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionRule index={2} title={t("profile_preferences")} />
        <View style={styles.pref}>
          <View style={styles.prefLabel}>
            <Globe size={18} color={theme.textSecondary} strokeWidth={1.8} />
            <View style={styles.flex}>
              <Txt variant="bodyStrong">{t("profile_language")}</Txt>
              <Txt variant="caption" color={theme.muted}>
                {t("profile_language_note")}
              </Txt>
            </View>
          </View>
          <UnderlineTabs
            value={locale}
            onChange={setLocale}
            options={[
              { value: "pt", label: t("language_pt") },
              { value: "en", label: t("language_en") },
            ]}
          />
        </View>
        <View>
          <DossierRow
            icon={Wallet}
            label={t("profile_earnings")}
            onPress={() => demo(t("profile_earnings"), t("common_demo"))}
          />
          <DossierRow
            icon={Settings}
            label={t("profile_settings")}
            onPress={() => demo(t("profile_settings"), t("common_demo"))}
          />
          <DossierRow
            icon={HelpCircle}
            label={t("profile_help")}
            onPress={() => {
              void Linking.openURL("mailto:ola@porwhowhy.ao");
            }}
          />
          <DossierRow
            icon={Info}
            label={t("profile_about")}
            onPress={() => demo(t("profile_about"), t("profile_about_body"))}
          />
        </View>
      </View>

      <View style={styles.logout}>
        <DossierRow icon={LogOut} label={t("profile_logout")} onPress={signOut} danger />
      </View>

      <View style={styles.about}>
        <BrandMark size={28} />
        <Txt variant="caption" color={theme.muted} style={styles.flex}>
          {t("profile_about_body")}
        </Txt>
      </View>
      <Overline>{t("profile_version", { v: version })}</Overline>
    </Screen>
  );
}

function CredentialCard({ credential }: { credential: MemberCredential }) {
  const theme = useTheme();
  const { t, locale } = useI18n();
  const active = credential.status === "active";

  return (
    <View style={[styles.credential, { borderColor: active ? theme.text : theme.border }]}>
      <View style={styles.credentialHead}>
        <Overline numberOfLines={1}>
          {credential.role} · {credential.organizer}
        </Overline>
        <Stamp
          label={active ? t("profile_credential_valid") : t("profile_credential_expired")}
          tone={active ? "teal" : "muted"}
          tilt={active ? -3 : 0}
        />
      </View>
      <Txt variant="cardTitle" style={styles.credentialTitle}>
        {credential.mission}
      </Txt>
      <View style={styles.permissions}>
        <View style={[styles.fio, { backgroundColor: palette.teal }]} />
        <Overline>{t("profile_permissions")}</Overline>
        {credential.permissions.map((permission) => (
          <Txt key={permission} variant="small" color={theme.textSecondary}>
            {permission}
          </Txt>
        ))}
      </View>
      <Stub
        top
        left={t("profile_credential_until", { date: formatDate(credential.validUntil, locale) })}
        right={credential.id.toUpperCase()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
  section: { gap: Spacing.three },
  list: { gap: Spacing.three },
  pref: { gap: Spacing.two },
  prefLabel: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.three },
  credential: { borderWidth: 1.5, borderRadius: 8, overflow: "hidden" },
  credentialHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
  },
  credentialTitle: { paddingHorizontal: Spacing.three, marginTop: Spacing.two },
  permissions: {
    gap: 4,
    marginHorizontal: Spacing.three,
    marginVertical: Spacing.three,
    paddingLeft: 12,
  },
  fio: { position: "absolute", left: 0, top: 2, bottom: 2, width: 2, borderRadius: 1 },
  logout: { marginTop: -Spacing.two },
  about: { flexDirection: "row", alignItems: "center", gap: Spacing.three },
});
