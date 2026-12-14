import type { DiscoveryCategory } from "@pww/shared";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Search } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { Fonts, Spacing } from "@/constants/theme";
import { MenuButton } from "@/features/drawer";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { categoryLabel } from "@/lib/labels";
import { recordSearch } from "@/lib/search-history";
import { Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import { Masthead, Overline, UnderlineTabs } from "@/ui/dossier";

import { DiscoveryCard } from "./components/DiscoveryCard";
import { DEMO_DISCOVERIES } from "./data";

export function DiscoverScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
  const params = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(typeof params.q === "string" ? params.q : "");
  // Repetir uma pesquisa a partir do histórico
  useEffect(() => {
    if (typeof params.q === "string") setQuery(params.q);
  }, [params.q]);
  const [category, setCategory] = useState<DiscoveryCategory | "all">("all");

  const categories = useMemo(
    () => Array.from(new Set(DEMO_DISCOVERIES.map((item) => item.category))),
    [],
  );

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    return DEMO_DISCOVERIES.filter((item) => {
      const matchesCategory = category === "all" || item.category === category;
      if (!matchesCategory) return false;
      if (!term) return true;
      return [item.title, item.summary, item.location?.label ?? "", item.author.name]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [query, category]);

  return (
    <Screen>
      <Masthead
        overline={t("discover_kicker")}
        title={t("discover_title")}
        subtitle={t("discover_subtitle")}
        right={<MenuButton />}
      />

      <View style={[styles.search, { borderBottomColor: theme.text }]}>
        <Search size={20} color={theme.text} strokeWidth={2} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t("discover_search")}
          placeholderTextColor={theme.muted}
          returnKeyType="search"
          onSubmitEditing={() => void recordSearch(query, category)}
          onEndEditing={() => void recordSearch(query, category)}
          autoCorrect={false}
          style={[styles.searchInput, { color: theme.text }]}
          accessibilityLabel={t("common_search")}
        />
      </View>

      <UnderlineTabs
        scroll
        value={category}
        onChange={setCategory}
        options={[
          { value: "all" as const, label: t("common_all") },
          ...categories.map((item) => ({ value: item, label: categoryLabel(t, item) })),
        ]}
      />

      <Overline>
        {t(results.length === 1 ? "results_one" : "results_many", { n: results.length })}
      </Overline>

      {results.length === 0 ? (
        <View style={styles.empty}>
          <BrandMark size={56} />
          <Txt variant="bodyStrong">{t("discover_empty_title")}</Txt>
          <Txt variant="small" color={theme.textSecondary} style={styles.center}>
            {t("discover_empty_body")}
          </Txt>
        </View>
      ) : (
        <View style={[styles.list, { borderTopColor: theme.text }]}>
          {results.map((discovery, index) => (
            <DiscoveryCard
              key={discovery.id}
              index={index}
              discovery={discovery}
              onPress={() => router.push({ pathname: "/d/[id]", params: { id: discovery.id } })}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: "center" },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 2,
    minHeight: 52,
  },
  searchInput: { flex: 1, fontFamily: Fonts.headingSemi, fontSize: 18, paddingVertical: 10 },
  empty: { alignItems: "center", gap: Spacing.two, paddingVertical: Spacing.five },
  list: { borderTopWidth: 2 },
});
