import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useColorScheme as useSystemScheme } from "react-native";

import { storage } from "@/lib/storage";

/** Preferência de tema: segue o sistema, ou fixa claro ou escuro. Guardada no dispositivo. */
export type ThemePreference = "system" | "light" | "dark";
export const THEME_PREFERENCES = ["system", "light", "dark"] as const;

const KEY = "pww.mobile.theme.v1";

type Value = {
  preference: ThemePreference;
  scheme: "light" | "dark";
  setPreference: (value: ThemePreference) => void;
};

const ThemePreferenceContext = createContext<Value | null>(null);

export function ThemePreferenceProvider({ children }: { children: ReactNode }) {
  const system = useSystemScheme();
  const [preference, setState] = useState<ThemePreference>("system");

  useEffect(() => {
    void storage.get(KEY).then((raw) => {
      if (raw === "light" || raw === "dark" || raw === "system") setState(raw);
    });
  }, []);

  const setPreference = useCallback((value: ThemePreference) => {
    setState(value);
    void storage.set(KEY, value);
  }, []);

  const scheme: "light" | "dark" =
    preference === "system" ? (system === "dark" ? "dark" : "light") : preference;

  const value = useMemo(
    () => ({ preference, scheme, setPreference }),
    [preference, scheme, setPreference],
  );

  return (
    <ThemePreferenceContext.Provider value={value}>{children}</ThemePreferenceContext.Provider>
  );
}

export function useThemePreference() {
  const value = useContext(ThemePreferenceContext);
  if (!value)
    throw new Error("useThemePreference deve ser usado dentro de ThemePreferenceProvider");
  return value;
}

/** Esquema activo; fora do provider cai para o do sistema. */
export function useResolvedScheme(): "light" | "dark" {
  const value = useContext(ThemePreferenceContext);
  const system = useSystemScheme();
  return value?.scheme ?? (system === "dark" ? "dark" : "light");
}
