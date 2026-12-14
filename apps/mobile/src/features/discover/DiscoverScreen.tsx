import type { DiscoveryCategory } from "@pww/shared";
import { useRouter } from "expo-router";
import { Search } from "lucide-react-native";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { categoryLabel } from "@/lib/labels";
import { Card, Chip, EmptyState, Input, Screen, ScreenHeader, Txt } from "@/ui";

import { DiscoveryCard } from "./components/DiscoveryCard";
import { DEMO_DISCOVERIES } from "./data";

export function DiscoverScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
  const [query, setQuery] = useState("");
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
      <ScreenHeader
        kicker={t("discover_kicker")}
        title={t("discover_title")}
        subtitle={t("discover_subtitle")}
      />

      <View style={styles.searchWrap}>
        <Search size={17} color={theme.muted} style={styles.searchIcon} />
        <Input
          value={query}
          onChangeText={setQuery}
          placeholder={t("discover_search")}
          returnKeyType="search"
          autoCorrect={false}
          style={styles.searchInput}
          accessibilityLabel={t("common_search")}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        <Chip
          label={t("common_all")}
          active={category === "all"}
          onPress={() => setCategory("all")}
        />
        {categories.map((item) => (
          <Chip
            key={item}
            label={categoryLabel(t, item)}
            active={category === item}
            onPress={() => setCategory(item)}
          />
        ))}
      </ScrollView>

      <Txt variant="caption" color={theme.muted}>
        {t(results.length === 1 ? "results_one" : "results_many", { n: results.length })}
      </Txt>

      {results.length === 0 ? (
        <Card>
          <EmptyState
            icon={Search}
            title={t("discover_empty_title")}
            body={t("discover_empty_body")}
          />
        </Card>
      ) : (
        <View style={styles.list}>
          {results.map((discovery) => (
            <DiscoveryCard
              key={discovery.id}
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
  searchWrap: { justifyContent: "center" },
  searchIcon: { position: "absolute", left: 14, zIndex: 1 },
  searchInput: { paddingLeft: 40, borderRadius: Radius.pill },
  chips: { gap: Spacing.two, paddingRight: Spacing.three },
  list: { gap: Spacing.two },
});
