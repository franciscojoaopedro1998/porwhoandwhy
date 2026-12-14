/** Secção numerada e lista numerada no estilo de dossiê (missões e correspondências). */
export function Section({
  index,
  title,
  children,
}: {
  index: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-center gap-3 border-t-2 border-foreground pt-3 font-heading text-lg font-bold">
        <span className="font-mono text-xs text-teal-ink">{String(index).padStart(2, "0")}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Numbered({ items }: { items: string[] }) {
  return (
    <ol className="flex flex-col divide-y">
      {items.map((item, i) => (
        <li key={item} className="flex gap-3 py-2.5 text-sm">
          <span className="font-mono text-xs text-muted-foreground">
            {String(i + 1).padStart(2, "0")}
          </span>
          {item}
        </li>
      ))}
    </ol>
  );
}
