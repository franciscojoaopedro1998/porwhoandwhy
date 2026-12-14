import { palette } from "@pww/design-tokens";
import { canAcceptMission, todayInLuanda } from "@pww/shared";
import { useRouter } from "expo-router";
import { ChevronRight, ShieldCheck } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Spacing } from "@/constants/theme";
import { useAuth } from "@/features/auth";
import { MenuButton } from "@/features/drawer";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA } from "@/lib/format";
import { Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import {
  BrandCallout,
  Ledger,
  Masthead,
  Overline,
  SectionRule,
  Stamp,
  UnderlineTabs,
} from "@/ui/dossier";

import { MissionCard } from "./components/MissionCard";
import { type OrgMission, toCard, useOrgMissions } from "./store";

type MissionFilter = "all" | "field" | "remote";

export function MissionsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
  const { session } = useAuth();
  const { missions, takenOf, myAssignmentFor, assignmentsOf } = useOrgMissions();
  const [filter, setFilter] = useState<MissionFilter>("all");
  const isOrganization = session?.accountType === "organization";
  const accountType = session?.accountType ?? "person";

  const mine = useMemo(() => missions.filter((m) => m.owner === "me"), [missions]);

  // Só aparecem as missões publicadas que esta conta pode aceitar (público certo) ou que já aceitou.
  const open = useMemo(() => {
    const today = todayInLuanda();
    return missions.filter((m) => {
      if (m.owner === "me" || m.status !== "published") return false;
      if (myAssignmentFor(m.id)) return true;
      const verdict = canAcceptMission({
        status: m.status,
        audience: m.audience,
        accountType,
        endsOn: m.endsOn,
        slots: m.slots,
        taken: takenOf(m),
        today,
      });
      return verdict !== "audience" && verdict !== "expired";
    });
  }, [missions, accountType, myAssignmentFor, takenOf]);

  const filtered = useMemo(() => {
    if (filter === "field") return open.filter((m) => m.fieldwork);
    if (filter === "remote") return open.filter((m) => !m.fieldwork);
    return open;
  }, [open, filter]);

  const accepted = open.filter((m) => myAssignmentFor(m.id)).length;

  return (
    <Screen>
      <Masthead
        overline={t("missions_kicker")}
        title={t("missions_title")}
        subtitle={t("missions_subtitle")}
        right={<MenuButton />}
      />

      {isOrganization ? (
        <>
          <BrandCallout
            overline={t("om_create_q")}
            title={t("om_create")}
            hint={t("om_create_hint")}
            onPress={() => router.push("/mission/new")}
          />
          <View style={styles.section}>
            <SectionRule index={1} title={t("om_mine")} />
            {mine.length === 0 ? (
              <Txt variant="small" color={theme.textSecondary}>
                {t("om_empty_mine")}
              </Txt>
            ) : (
              mine.map((mission) => (
                <OwnerRow
                  key={mission.id}
                  mission={mission}
                  taken={takenOf(mission)}
                  toReview={
                    assignmentsOf(mission.id).filter((a) => a.status === "submitted").length
                  }
                  onOpen={() =>
                    router.push(
                      mission.status === "draft"
                        ? { pathname: "/mission/edit/[id]", params: { id: mission.id } }
                        : { pathname: "/mission/[id]", params: { id: mission.id } },
                    )
                  }
                />
              ))
            )}
          </View>
          <SectionRule index={2} title={t("om_open")} />
        </>
      ) : (
        <View style={styles.note}>
          <View style={[styles.noteFio, { backgroundColor: palette.teal }]} />
          <ShieldCheck size={18} color={theme.accentInk} strokeWidth={1.8} />
          <Txt variant="small" color={theme.textSecondary} style={styles.flex}>
            {t("missions_note")}
          </Txt>
        </View>
      )}

      <Ledger
        cells={[
          { value: open.length, label: t("mission_filter_all") },
          { value: open.filter((m) => m.fieldwork).length, label: t("mission_filter_field") },
          { value: accepted, label: t("mission_applied"), accent: true },
        ]}
      />

      <UnderlineTabs
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: t("mission_filter_all") },
          { value: "field", label: t("mission_filter_field") },
          { value: "remote", label: t("mission_filter_remote") },
        ]}
      />

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <BrandMark size={56} />
          <Txt variant="bodyStrong">{t("mission_empty")}</Txt>
        </View>
      ) : (
        <View style={styles.list}>
          {filtered.map((mission) => {
            const openDetail = () =>
              router.push({ pathname: "/m/[id]", params: { id: mission.id } });
            return (
              <MissionCard
                key={mission.id}
                mission={toCard(mission, takenOf(mission))}
                applied={Boolean(myAssignmentFor(mission.id))}
                onApply={openDetail}
                onOpen={openDetail}
              />
            );
          })}
        </View>
      )}
    </Screen>
  );
}

function OwnerRow({
  mission,
  taken,
  toReview,
  onOpen,
}: {
  mission: OrgMission;
  taken: number;
  toReview: number;
  onOpen: () => void;
}) {
  const theme = useTheme();
  const { t, locale } = useI18n();
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: theme.border },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.flex}>
        <Overline>{`${mission.ref} · ${t(`aud_${mission.audience}`)}`}</Overline>
        <Txt variant="bodyStrong" numberOfLines={2}>
          {mission.title || "—"}
        </Txt>
        <Txt variant="caption" color={theme.muted}>
          {`${t("om_slots_line", { taken: Math.min(taken, mission.slots), total: mission.slots })} · ${formatAOA(mission.budget, locale)}`}
        </Txt>
      </View>
      <View style={styles.rowRight}>
        <Stamp
          label={
            toReview > 0 ? t("om_to_review", { n: toReview }) : t(`om_status_${mission.status}`)
          }
          tone={toReview > 0 ? "ink" : mission.status === "published" ? "teal" : "muted"}
          solid={toReview > 0}
        />
        <ChevronRight size={18} color={theme.muted} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  note: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.two, paddingLeft: 12 },
  noteFio: { position: "absolute", left: 0, top: 2, bottom: 2, width: 2, borderRadius: 1 },
  section: { gap: Spacing.one },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowRight: { alignItems: "flex-end", gap: Spacing.two },
  empty: { alignItems: "center", gap: Spacing.two, paddingVertical: Spacing.five },
  list: { gap: Spacing.three },
});
