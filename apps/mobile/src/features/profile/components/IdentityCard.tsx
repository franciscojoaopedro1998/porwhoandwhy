import { palette } from "@pww/design-tokens";
import { BadgeCheck } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { roleLabel } from "@/lib/labels";
import { Txt } from "@/ui";
import { BrandLockup, BrandMark } from "@/ui/brand-mark";

import type { Member } from "../data";

const VERIFY_BASE = "https://porwhowhy.ao/verify";

/** Cartão digital de membro com QR de verificação pública. */
export function IdentityCard({ member }: { member: Member }) {
  const theme = useTheme();
  const { t } = useI18n();
  const year = new Date(member.since).getFullYear();

  return (
    <View style={[styles.card, { backgroundColor: theme.ink }]}>
      <View style={styles.watermark} pointerEvents="none">
        <BrandMark size={235} tone="inverted" />
      </View>

      <View style={styles.topRow}>
        <BrandLockup size={24} tone="inverted" category />
        <View style={[styles.statusPill, { backgroundColor: theme.accent }]}>
          <View style={[styles.statusDot, { backgroundColor: theme.ink }]} />
          <Txt variant="caption" color={theme.ink} style={styles.statusLabel}>
            {t("profile_active")}
          </Txt>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.identity}>
          <Txt color={theme.inkForeground} numberOfLines={1} style={styles.name}>
            {member.fullName}
          </Txt>
          <Txt variant="small" color="#B9BEBE">
            {roleLabel(t, member.role)} · {member.country}
          </Txt>
          <Txt variant="caption" color="#8E9494" style={styles.refLabel}>
            {t("profile_card_ref")}
          </Txt>
          <Txt variant="mono" color={theme.inkForeground} style={styles.ref}>
            {member.ref}
          </Txt>
          <View style={styles.verifiedRow}>
            <BadgeCheck size={13} color={theme.accent} />
            <Txt variant="caption" color="#B9BEBE">
              {t("profile_card_verified")} · {t("profile_member_since", { year })}
            </Txt>
          </View>
        </View>

        <View style={styles.qrBox}>
          <QRCode
            value={`${VERIFY_BASE}/${member.ref}`}
            size={66}
            color={palette.obsidian}
            backgroundColor="#FFFFFF"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    aspectRatio: 1.586,
    borderRadius: Radius.xl,
    padding: Spacing.three + 2,
    justifyContent: "space-between",
    overflow: "hidden",
  },
  watermark: {
    position: "absolute",
    right: -46,
    bottom: -58,
    opacity: 0.07,
  },
  topRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  statusDot: { width: 5, height: 5, borderRadius: 3 },
  statusLabel: { fontSize: 9, letterSpacing: 0.6, textTransform: "uppercase" },
  bottomRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  identity: { flex: 1, gap: 1 },
  name: { fontFamily: "Manrope_800ExtraBold", fontSize: 20, letterSpacing: -0.4 },
  refLabel: { marginTop: 8, letterSpacing: 1.2, textTransform: "uppercase", fontSize: 8 },
  ref: { fontSize: 14, letterSpacing: 0.6 },
  verifiedRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  qrBox: {
    backgroundColor: "#FFFFFF",
    padding: 5,
    borderRadius: Radius.sm,
  },
});
