import { useResolvedScheme } from "@/lib/theme-preference";

/** Esquema activo: a preferência do utilizador (sistema, claro ou escuro). */
export function useColorScheme() {
  return useResolvedScheme();
}
