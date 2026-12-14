import { BRAND_NAME } from "@pww/shared";

/**
 * Wordmark tipográfico "POR WHO? & WHY?" dividido em caracteres para a animação de entrada (GSAP, `data-char`).
 * Os "?" são a assinatura teal da marca; o "&" é a ponte entre as duas perguntas.
 */
export function Wordmark({ className }: { className?: string }) {
  const lines = ["POR WHO?", "& WHY?"];
  return (
    <div className={className} role="img" aria-label={BRAND_NAME}>
      {lines.map((line) => (
        <div key={line} aria-hidden="true" className="flex">
          {line.split("").map((char, i) => (
            <span
              key={`${line}-${i}`}
              className="inline-block overflow-hidden pb-[0.06em] align-bottom"
            >
              <span
                data-char
                data-qmark={char === "?" ? "" : undefined}
                className={
                  char === "?"
                    ? "inline-block origin-bottom text-teal"
                    : char === "&"
                      ? "inline-block font-light text-muted-foreground"
                      : "inline-block"
                }
              >
                {char === " " ? " " : char}
              </span>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
