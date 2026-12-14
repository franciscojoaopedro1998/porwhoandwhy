import { palette } from "@pww/design-tokens";
import { useRouter } from "expo-router";
import { ChevronRight, RotateCcw, Search, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, TextInput, View } from "react-native";

import { Spacing } from "@/constants/theme";
import { type FieldCaptureStatus, useFieldCaptures } from "@/features/field-capture";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatDate, formatRelative } from "@/lib/format";
import { useSearchHistory } from "@/lib/search-history";
import { IconButton, Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import { DetailBar, Masthead, Overline, Stamp, Stub, UnderlineTabs } from "@/ui/dossier";

import { DEMO_REPORTS } from "./data";

type Tab = "captures" | "searches" | "reports";
type StatusFilter = "all" | FieldCaptureStatus;

const STATUS_TONE = { draft: "muted", queued: "light", synced: "teal" } as const;

/** Histórico: registos de campo (com estado e pesquisa), pesquisas do Descobrir e relatórios entregues. */
export function HistoryScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const { captures } = useFieldCaptures();
  const { entries, clear, remove } = useSearchHistory();
  const [tab, setTab] = useState<Tab>("captures");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [term, setTerm] = useState("");

  const filtered = useMemo(() => {
    const needle = term.trim().toLowerCase();
    return captures.filter((item) => {
      if (status !== "all" && item.status !== status) return false;
      if (!needle) return true;
      return [item.name, item.activity, item.location?.label ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [captures, status, term]);

  return (
    <Screen bottom="stack">
      <DetailBar onBack={() => router.back()} backLabel={t("action_back")} />
      <Masthead overline={t("hist_kicker")} title={t("hist_title")} subtitle={t("hist_subtitle")} />

      <UnderlineTabs
        value={tab}
        onChange={setTab}
        options={[
          { value: "captures", label: `${t("hist_tab_captures")} ${captures.length}` },
          { value: "searches", label: `${t("hist_tab_searches")} ${entries.length}` },
          { value: "reports", label: `${t("hist_tab_reports")} ${DEMO_REPORTS.length}` },
        ]}
      />

      {tab === "captures" ? (
        <View style={styles.section}>
          <View style={[styles.search, { borderBottomColor: theme.text }]}>
            <Search size={18} color={theme.text} />
            <TextInput
              value={term}
              onChangeText={setTerm}
              placeholder={t("hist_search")}
              placeholderTextColor={theme.muted}
              autoCorrect={false}
              style={[styles.searchInput, { color: theme.text }]}
              accessibilityLabel={t("hist_search")}
            />
          </View>
          <UnderlineTabs
            scroll
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: t("fc_filter_all") },
              { value: "draft", label: t("fc_status_draft") },
              { value: "queued", label: t("fc_status_queued") },
              { value: "synced", label: t("fc_status_synced") },
            ]}
          />
          {filtered.length === 0 ? (
            <Empty text={t("hist_empty_captures")} />
          ) : (
            <View style={[styles.list, { borderTopColor: theme.text }]}>
              {filtered.map((item, position) => (
                <Pressable
                  key={item.clientId}
                  onPress={() =>
                    router.push({ pathname: "/capture/[id]", params: { id: item.clientId } })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={item.name || t("fc_name")}
                  style={({ pressed }) => [
                    styles.row,
                    { borderBottomColor: theme.border },
                    pressed && styles.pressed,
                  ]}
                >
                  <Txt variant="mono" color={palette.teal} style={styles.index}>
                    {String(position + 1).padStart(2, "0")}
                  </Txt>
                  <View style={styles.flex}>
                    <Overline numberOfLines={1}>
                      {[
                        item.category ? t(`cat_${item.category}`) : null,
                        item.location?.label.split(",")[0],
                        formatRelative(item.updatedAt, locale),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </Overline>
                    <Txt variant="bodyStrong" numberOfLines={1}>
                      {item.name || "—"}
                    </Txt>
                    {item.activity ? (
                      <Txt variant="small" color={theme.textSecondary} numberOfLines={1}>
                        {item.activity}
                      </Txt>
                    ) : null}
                  </View>
                  <Stamp
                    label={t(`fc_status_${item.status}`)}
                    tone={STATUS_TONE[item.status]}
                    solid={item.status === "synced"}
                  />
                </Pressable>
              ))}
            </View>
          )}
        </View>
      ) : null}

      {tab === "searches" ? (
        <View style={styles.section}>
          {entries.length === 0 ? (
            <Empty text={t("hist_empty_searches")} />
          ) : (
            <>
              <View style={[styles.list, { borderTopColor: theme.text }]}>
                {entries.map((entry) => (
                  <View key={entry.query} style={[styles.row, { borderBottomColor: theme.border }]}>
                    <Pressable
                      onPress={() =>
                        router.navigate({ pathname: "/discover", params: { q: entry.query } })
                      }
                      accessibilityRole="button"
                      accessibilityLabel={`${t("hist_repeat")}: ${entry.query}`}
                      style={({ pressed }) => [styles.searchRow, pressed && styles.pressed]}
                    >
                      <RotateCcw size={16} color={theme.muted} />
                      <View style={styles.flex}>
                        <Txt variant="bodyStrong" numberOfLines={1}>
                          {entry.query}
                        </Txt>
                        <Overline>{formatRelative(entry.at, locale)}</Overline>
                      </View>
                      <ChevronRight size={16} color={theme.muted} />
                    </Pressable>
                    <IconButton
                      icon={X}
                      label={t("fc_delete")}
                      onPress={() => remove(entry.query)}
                    />
                  </View>
                ))}
              </View>
              <Pressable
                onPress={clear}
                accessibilityRole="button"
                hitSlop={8}
                style={styles.clear}
              >
                <Txt variant="smallStrong" style={styles.underline}>
                  {t("hist_clear")}
                </Txt>
              </Pressable>
            </>
          )}
        </View>
      ) : null}

      {tab === "reports" ? (
        <View style={styles.section}>
          {DEMO_REPORTS.map((report) => (
            <Pressable
              key={report.id}
              onPress={() => Alert.alert(report.ref, t("common_demo"))}
              accessibilityRole="button"
              accessibilityLabel={report.title}
              style={({ pressed }) => [
                styles.report,
                { borderColor: theme.text, backgroundColor: theme.card },
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.reportHead}>
                <Overline>{`${report.client} · ${t("hist_pages", { n: report.pages })}`}</Overline>
                <Stamp label={t("pur_status_delivered")} tone="teal" solid tilt={-3} />
              </View>
              <Txt variant="cardTitle">{report.title}</Txt>
              <Txt variant="mono" color={theme.muted} style={styles.hash}>
                {`SHA-256 ${report.sha256.slice(0, 12)}…${report.sha256.slice(-6)}`}
              </Txt>
              <Stub left={report.ref} right={formatDate(report.at, locale)} top />
            </Pressable>
          ))}
          <Txt variant="caption" color={theme.muted}>
            {t("hist_report_note")}
          </Txt>
        </View>
      ) : null}
    </Screen>
  );
}

function Empty({ text }: { text: string }) {
  const theme = useTheme();
  return (
    <View style={styles.empty}>
      <BrandMark size={48} />
      <Txt variant="small" color={theme.textSecondary} style={styles.center}>
        {text}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: "center" },
  pressed: { opacity: 0.7 },
  underline: { textDecorationLine: "underline" },
  section: { gap: Spacing.three },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    borderBottomWidth: 1.5,
    minHeight: 48,
  },
  searchInput: { flex: 1, fontSize: 16, paddingVertical: Spacing.two },
  list: { borderTopWidth: 2 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    minHeight: 64,
    paddingVertical: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  searchRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: Spacing.three },
  index: { width: 20, fontSize: 12 },
  clear: { alignSelf: "flex-start", minHeight: 44, justifyContent: "center" },
  report: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    gap: Spacing.two,
  },
  reportHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  hash: { fontSize: 11, letterSpacing: 0.4 },
  empty: { alignItems: "center", gap: Spacing.three, paddingVertical: Spacing.five },
});
