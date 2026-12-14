import { Eye, EyeOff } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, type TextInputProps, View } from "react-native";

import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Input } from "@/ui";

/**
 * Campo de palavra-passe com botão de ver/ocultar (alvo de 48 px, alcançável com o polegar).
 * O `Input` mantém-se por baixo para herdar o estilo do kit.
 */
export function PasswordInput(props: TextInputProps) {
  const theme = useTheme();
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.wrap}>
      <Input {...props} secureTextEntry={!visible} style={styles.input} />
      <Pressable
        onPress={() => setVisible((value) => !value)}
        accessibilityRole="button"
        accessibilityLabel={t(visible ? "auth_hide_password" : "auth_show_password")}
        hitSlop={8}
        style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
      >
        {visible ? <EyeOff size={18} color={theme.muted} /> : <Eye size={18} color={theme.muted} />}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { justifyContent: "center" },
  input: { paddingRight: 48, minHeight: 52 },
  toggle: {
    position: "absolute",
    right: 4,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.6 },
});
