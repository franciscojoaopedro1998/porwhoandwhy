import { FileDown, ImageDown } from "lucide-react-native";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  type HostInstance,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Txt } from "@/ui";

import { exportCardPdf, exportCardPng } from "../card-export";
import type { Member } from "../data";
import { IdentityCard } from "./IdentityCard";

/**
 * Botões "Guardar PNG" e "Guardar PDF" do cartão. A captura é feita a uma cópia fora do ecrã,
 * em modo de exportação (sem carimbo "Activo", com nota "não é documento oficial").
 */
export function CardExport({ member }: { member: Member }) {
  const theme = useTheme();
  const { t } = useI18n();
  const ref = useRef<HostInstance>(null);
  const [busy, setBusy] = useState<"png" | "pdf" | null>(null);

  const run = async (format: "png" | "pdf") => {
    if (busy) return;
    setBusy(format);
    try {
      if (format === "png") await exportCardPng(ref, t("card_export_title"));
      else await exportCardPdf(ref, t("card_export_title"), t("card_export_pdf_footer"));
    } catch {
      Alert.alert(t("card_export_title"), t("card_export_failed"));
    } finally {
      setBusy(null);
    }
  };

  return (
    <View>
      <View style={styles.row}>
        {(["png", "pdf"] as const).map((format) => {
          const Icon = format === "png" ? ImageDown : FileDown;
          return (
            <Pressable
              key={format}
              onPress={() => void run(format)}
              disabled={busy !== null}
              accessibilityRole="button"
              accessibilityState={{ busy: busy === format, disabled: busy !== null }}
              style={({ pressed }) => [
                styles.button,
                { borderColor: theme.text, opacity: busy && busy !== format ? 0.5 : 1 },
                pressed && styles.pressed,
              ]}
            >
              {busy === format ? (
                <ActivityIndicator size="small" color={theme.text} />
              ) : (
                <Icon size={18} color={theme.text} strokeWidth={1.8} />
              )}
              <Txt variant="smallStrong">
                {t(format === "png" ? "card_export_png" : "card_export_pdf")}
              </Txt>
            </Pressable>
          );
        })}
      </View>

      {/* Cópia para captura: fora do ecrã e invisível para leitores de ecrã. */}
      <View
        style={styles.offscreen}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <View ref={ref} collapsable={false} style={styles.capture}>
          <IdentityCard member={member} exportMode />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: Spacing.two },
  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
    minHeight: 48,
    borderWidth: 1.5,
    borderRadius: 10,
  },
  pressed: { opacity: 0.6 },
  offscreen: { position: "absolute", left: -10000, top: 0 },
  capture: { width: 360, backgroundColor: "transparent" },
});
