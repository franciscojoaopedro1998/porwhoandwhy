import {
  LOGO_DOT_R,
  LOGO_DOT_Y,
  LOGO_LEFT_X,
  LOGO_RIGHT_X,
  palette,
  threadPath,
} from "@pww/design-tokens";
import { ArrowLeft, ArrowUpRight, ChevronRight } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";

import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import { BrandMark } from "./brand-mark";
import { IconButton, type IconComponent, Txt } from "./index";

/**
 * Linguagem "dossiê de terreno" (ADR 0012): a app é um caderno de verificação, não uma rede social.
 * Metadados em mono, réguas em vez de caixas, carimbos de estado, talões perfurados, e o fio da
 * marca (o arco teal do logo) como sinal de ligação e de escolha. Sem foto, a capa é o logo.
 */

const PRESS_SPRING = { damping: 18, stiffness: 260 } as const;

/** Espaço a reservar no fim do scroll quando há um ActionDock. */
export const DOCK_SPACE = 96;

/** Barra dos ecrãs de detalhe: voltar à esquerda, referência em mono e acção opcional à direita. */
export function DetailBar({
  onBack,
  backLabel,
  reference,
  right,
}: {
  onBack: () => void;
  backLabel: string;
  reference?: string;
  right?: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={styles.detailBar}>
      <IconButton icon={ArrowLeft} label={backLabel} onPress={onBack} />
      {reference ? (
        <Txt variant="mono" color={theme.muted} style={styles.detailRef} numberOfLines={1}>
          {reference}
        </Txt>
      ) : (
        <View style={styles.flexOne} />
      )}
      {right ?? <View style={styles.detailSlot} />}
    </View>
  );
}

/** Lista numerada 01, 02… com régua fina entre itens. */
export function Numbered({ items }: { items: readonly string[] }) {
  const theme = useTheme();
  return (
    <View>
      {items.map((item, position) => (
        <View
          key={item}
          style={[
            styles.numberedRow,
            position > 0 && {
              borderTopColor: theme.border,
              borderTopWidth: StyleSheet.hairlineWidth,
            },
          ]}
        >
          <Txt variant="mono" color={palette.teal} style={styles.numberedIndex}>
            {String(position + 1).padStart(2, "0")}
          </Txt>
          <Txt variant="body" color={theme.textSecondary} style={styles.flexOne}>
            {item}
          </Txt>
        </View>
      ))}
    </View>
  );
}

/**
 * Doca fixa no fundo do ecrã, na zona do polegar: a acção principal de um detalhe.
 * O ecrã por baixo deve reservar DOCK_SPACE no fim do scroll.
 */
export function ActionDock({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.dock,
        {
          paddingBottom: insets.bottom + Spacing.two,
          backgroundColor: theme.background,
          borderTopColor: theme.border,
        },
      ]}
    >
      {children}
    </View>
  );
}

/** Rótulo pequeno em mono, maiúsculas e espaçado: referências, categorias, contadores. */
export function Overline({
  children,
  color,
  numberOfLines,
}: {
  children: ReactNode;
  color?: string;
  numberOfLines?: number;
}) {
  const theme = useTheme();
  return (
    <Txt
      variant="mono"
      color={color ?? theme.muted}
      numberOfLines={numberOfLines}
      style={styles.overline}
    >
      {children}
    </Txt>
  );
}

/** Cabeçalho de ecrã: rótulo mono, título grande e, opcionalmente, acções à direita. */
export function Masthead({
  overline,
  title,
  subtitle,
  right,
}: {
  overline?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={styles.masthead}>
      <View style={styles.flex}>
        {overline ? <Overline>{overline}</Overline> : null}
        <Txt variant="display">{title}</Txt>
        {subtitle ? (
          <Txt variant="body" color={theme.textSecondary} style={styles.subtitle}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {right}
    </View>
  );
}

/** O fio da marca: arco teal com os dois pontos, recortado do logo. */
export function ThreadMark({
  width = 30,
  color = palette.teal,
}: {
  width?: number;
  color?: string;
}) {
  return (
    <Svg width={width} height={width * 0.54} viewBox="24 61 52 28">
      <Path d={threadPath} fill={color} />
      {[LOGO_LEFT_X, LOGO_RIGHT_X].map((cx) => (
        <Circle key={cx} cx={cx} cy={LOGO_DOT_Y} r={LOGO_DOT_R} fill={color} />
      ))}
    </Svg>
  );
}

/** Secção com régua grossa por cima, número de ordem e acção em mono. */
export function SectionRule({
  index,
  title,
  actionLabel,
  onAction,
}: {
  index?: number;
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.sectionRule, { borderTopColor: theme.text }]}>
      {index !== undefined ? (
        <Overline color={theme.accentInk}>{String(index).padStart(2, "0")}</Overline>
      ) : null}
      <Txt variant="heading" style={styles.flex}>
        {title}
      </Txt>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={12} accessibilityRole="button">
          <Overline color={theme.text}>{actionLabel} →</Overline>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Livro de registo: números grandes em fila, separados por réguas finas. */
export function Ledger({
  cells,
}: {
  cells: { value: number | string; label: string; accent?: boolean }[];
}) {
  const theme = useTheme();
  return (
    <View style={[styles.ledger, { borderTopColor: theme.text, borderBottomColor: theme.border }]}>
      {cells.map((cell, index) => (
        <View
          key={cell.label}
          style={[
            styles.ledgerCell,
            index > 0 && {
              borderLeftWidth: StyleSheet.hairlineWidth,
              borderLeftColor: theme.border,
            },
          ]}
        >
          <Txt
            style={[styles.ledgerValue, { color: cell.accent ? theme.accentInk : theme.text }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {typeof cell.value === "number" ? String(cell.value).padStart(2, "0") : cell.value}
          </Txt>
          <Overline numberOfLines={1}>{cell.label}</Overline>
        </View>
      ))}
    </View>
  );
}

/** Separadores sublinhados (filtros). Com `scroll`, deslizam na horizontal. */
export function UnderlineTabs<T extends string>({
  options,
  value,
  onChange,
  scroll = false,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  scroll?: boolean;
}) {
  const theme = useTheme();
  const items = options.map((option) => {
    const active = option.value === value;
    return (
      <Pressable
        key={option.value}
        onPress={() => onChange(option.value)}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        hitSlop={6}
        style={[styles.tab, { borderBottomColor: active ? theme.text : "transparent" }]}
      >
        <Txt variant="smallStrong" color={active ? theme.text : theme.muted}>
          {option.label}
        </Txt>
      </Pressable>
    );
  });
  return (
    <View style={[styles.tabsWrap, { borderBottomColor: theme.border }]}>
      {scroll ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabs}
        >
          {items}
        </ScrollView>
      ) : (
        <View style={styles.tabs}>{items}</View>
      )}
    </View>
  );
}

/** Carimbo de estado, como numa ficha verificada à mão. */
export function Stamp({
  label,
  tone = "light",
  tilt = 0,
  solid = false,
}: {
  label: string;
  tone?: "teal" | "light" | "ink" | "muted";
  tilt?: number;
  solid?: boolean;
}) {
  const theme = useTheme();
  const color =
    tone === "teal"
      ? solid
        ? palette.teal
        : theme.accentInk
      : tone === "ink"
        ? theme.text
        : tone === "muted"
          ? theme.muted
          : palette.white;
  const onDark = tone === "light" || (tone === "teal" && solid);
  return (
    <View
      style={[
        styles.stamp,
        {
          borderColor: tone === "teal" && solid ? palette.teal : color,
          backgroundColor: onDark ? "rgba(16,16,16,0.55)" : "transparent",
          transform: tilt ? [{ rotate: `${tilt}deg` }] : undefined,
        },
      ]}
    >
      <Txt variant="mono" color={color} style={styles.stampText}>
        {label}
      </Txt>
    </View>
  );
}

/** Talão: duas informações em mono, separadas do resto por uma linha perfurada. */
export function Stub({
  left,
  right,
  top = false,
}: {
  left: string;
  right?: string;
  top?: boolean;
}) {
  const theme = useTheme();
  return (
    <View
      style={[styles.stub, { borderColor: theme.border }, top ? styles.stubTop : styles.stubBottom]}
    >
      <Overline numberOfLines={1}>{left}</Overline>
      {right ? <Overline numberOfLines={1}>{right}</Overline> : null}
    </View>
  );
}

/** As duas perguntas da marca, ligadas pelo fio. */
export function WhoWhy({ who, why }: { who: string; why: string }) {
  const theme = useTheme();
  return (
    <View style={styles.answers}>
      <View style={[styles.fio, { backgroundColor: palette.teal }]} />
      <View style={styles.answer}>
        <Txt variant="mono" style={styles.question}>
          WHO?
        </Txt>
        <Txt variant="caption" color={theme.textSecondary} numberOfLines={2} style={styles.flex}>
          {who}
        </Txt>
      </View>
      <View style={styles.answer}>
        <Txt variant="mono" color={theme.accentInk} style={styles.question}>
          WHY?
        </Txt>
        <Txt variant="caption" color={theme.textSecondary} numberOfLines={2} style={styles.flex}>
          {why}
        </Txt>
      </View>
    </View>
  );
}

/** Capa sem fotografia: o símbolo da marca sobre obsidiana, nunca um ícone genérico. */
export function BrandCover({
  height,
  caption,
  children,
}: {
  height: number;
  caption?: string;
  children?: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.brandCover, { height, backgroundColor: theme.panel }]}>
      <BrandMark size={Math.min(78, height * 0.5)} tone="inverted" />
      {caption ? (
        <View style={styles.brandCaption}>
          <Overline color="rgba(255,255,255,0.7)" numberOfLines={1}>
            {caption}
          </Overline>
        </View>
      ) : null}
      {children}
    </View>
  );
}

/** Cartão de chamada (acção principal do ecrã): pergunta grande e o símbolo a sair do cartão. */
export function BrandCallout({
  overline,
  title,
  hint,
  onPress,
}: {
  overline: string;
  title: string;
  hint?: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.98, PRESS_SPRING);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, PRESS_SPRING);
      }}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <Animated.View
        style={[
          styles.callout,
          { backgroundColor: theme.panel, borderColor: theme.panelBorder, borderWidth: 1 },
          style,
        ]}
      >
        <View style={styles.calloutMark} pointerEvents="none">
          <BrandMark size={190} tone="inverted" />
        </View>
        <Overline color={palette.teal}>{overline}</Overline>
        <Txt variant="title" color={palette.white} style={styles.calloutTitle}>
          {title}
        </Txt>
        <View style={styles.calloutFoot}>
          {hint ? (
            <Txt variant="small" color="rgba(255,255,255,0.6)" style={styles.flex}>
              {hint}
            </Txt>
          ) : (
            <View style={styles.flex} />
          )}
          <View style={styles.calloutGo}>
            <ArrowUpRight size={22} color={palette.obsidian} strokeWidth={2.6} />
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

/** Linha de menu: régua fina, ícone de traço, seta. Perigo a vermelho e separado. */
export function DossierRow({
  icon: Icon,
  label,
  detail,
  onPress,
  danger = false,
}: {
  icon: IconComponent;
  label: string;
  detail?: string;
  onPress: () => void;
  danger?: boolean;
}) {
  const theme = useTheme();
  const color = danger ? theme.danger : theme.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: theme.border },
        pressed && styles.pressed,
      ]}
    >
      <Icon size={18} color={danger ? color : theme.textSecondary} strokeWidth={1.8} />
      <View style={styles.flex}>
        <Txt variant="bodyStrong" color={color}>
          {label}
        </Txt>
        {detail ? (
          <Txt variant="caption" color={theme.muted}>
            {detail}
          </Txt>
        ) : null}
      </View>
      {!danger ? <ChevronRight size={16} color={theme.muted} /> : null}
    </Pressable>
  );
}

/** Etiqueta rectangular em mono (competências, categorias). */
export function Tag({ label }: { label: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.tag, { borderColor: theme.border }]}>
      <Overline color={theme.textSecondary}>{label}</Overline>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  overline: { fontSize: 10, letterSpacing: 1.3, textTransform: "uppercase" },
  flexOne: { flex: 1 },
  detailBar: { flexDirection: "row", alignItems: "center", gap: Spacing.two, minHeight: 44 },
  detailRef: { flex: 1, textAlign: "center", fontSize: 11, letterSpacing: 1 },
  detailSlot: { width: 44 },
  numberedRow: { flexDirection: "row", gap: Spacing.three, paddingVertical: Spacing.three },
  numberedIndex: { fontSize: 12, marginTop: 3, width: 20 },
  dock: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  masthead: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: Spacing.three,
    marginTop: Spacing.two,
  },
  subtitle: { marginTop: Spacing.two },
  sectionRule: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: Spacing.two,
    borderTopWidth: 2,
    paddingTop: Spacing.three,
  },
  ledger: {
    flexDirection: "row",
    borderTopWidth: 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: Spacing.three,
  },
  ledgerCell: { flex: 1, gap: 2, paddingHorizontal: Spacing.two },
  ledgerValue: { fontFamily: Fonts.heading, fontSize: 30, lineHeight: 34, letterSpacing: -1 },
  tabsWrap: { borderBottomWidth: StyleSheet.hairlineWidth },
  tabs: { flexDirection: "row", gap: Spacing.four },
  tab: { minHeight: 44, justifyContent: "center", borderBottomWidth: 2 },
  stamp: {
    alignSelf: "flex-start",
    borderWidth: 1.5,
    borderRadius: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  stampText: { fontSize: 9, letterSpacing: 1.2, textTransform: "uppercase" },
  stub: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Spacing.two,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderStyle: "dashed",
  },
  stubTop: { borderTopWidth: 1 },
  stubBottom: { borderBottomWidth: 1 },
  answers: { marginTop: 6, gap: 6, paddingLeft: 10 },
  fio: { position: "absolute", left: 0, top: 4, bottom: 4, width: 2, borderRadius: 1 },
  answer: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  question: { fontSize: 10, width: 34, lineHeight: 16 },
  brandCover: {
    backgroundColor: palette.obsidian,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  brandCaption: { position: "absolute", left: 10, right: 10, bottom: 8 },
  callout: {
    backgroundColor: palette.obsidian,
    borderRadius: 10,
    padding: Spacing.four,
    minHeight: 190,
    overflow: "hidden",
    gap: Spacing.two,
  },
  calloutMark: { position: "absolute", right: -46, top: -18, opacity: 0.16 },
  calloutTitle: { maxWidth: "80%", marginTop: Spacing.one },
  calloutFoot: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: Spacing.three,
    marginTop: "auto",
  },
  calloutGo: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: palette.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    minHeight: 56,
    paddingVertical: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tag: { borderWidth: 1, borderRadius: 3, paddingHorizontal: 7, paddingVertical: 4 },
});
