// Gera src/paraglide/* com a MESMA config do plugin do Vite (para typecheck/testes sem arrancar o Vite).
import { compile } from "@inlang/paraglide-js";
import { paraglideOptions } from "../paraglide.config.ts";

await compile(paraglideOptions);
