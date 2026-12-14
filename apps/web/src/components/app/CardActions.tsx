import { Download, FileDown, Loader2, Share2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import type { Member } from "#/features/types";
import { type CardTexts, cardPdf, downloadBlob, renderCardPng, shareCard } from "#/lib/card-export";
import { roleLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";

/** Exportar o cartão (PNG, PDF) e partilhá-lo com o link do perfil público. */
export function CardActions({ member, profileSlug }: { member: Member; profileSlug: string }) {
  const [busy, setBusy] = useState<"png" | "pdf" | "share" | null>(null);
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const verifyUrl = `${origin}/verify/${member.ref}`;
  const profileUrl = `${origin}/u/${profileSlug}`;
  const filename = `cartao-${member.ref.toLowerCase()}`;
  const texts: CardTexts = {
    network: m.card_network(),
    active: m.card_active(),
    role: `${roleLabel(member.role)} · Angola`,
    refLabel: m.card_ref(),
    verified: m.card_verified(),
    since: m.card_since({ year: String(new Date(member.since).getFullYear()) }),
    scan: m.card_scan(),
  };

  const run = async (kind: "png" | "pdf" | "share") => {
    setBusy(kind);
    try {
      const png = await renderCardPng(member, verifyUrl, texts);
      if (kind === "png") {
        downloadBlob(png, `${filename}.png`);
        toast.success(m.card_exported({ format: "PNG" }));
      } else if (kind === "pdf") {
        downloadBlob(await cardPdf(png, member.fullName), `${filename}.pdf`);
        toast.success(m.card_exported({ format: "PDF" }));
      } else {
        const text = m.card_share_text({
          name: member.fullName,
          role: roleLabel(member.role),
          ref: member.ref,
        });
        const result = await shareCard(png, `${filename}.png`, text, profileUrl);
        if (result === "copied") toast.success(m.card_share_copied());
        else if (result !== "cancelled") toast.success(m.card_shared());
      }
    } catch {
      toast.error(m.error_title());
    } finally {
      setBusy(null);
    }
  };

  const icon = (kind: "png" | "pdf" | "share", Icon: typeof Download) =>
    busy === kind ? <Loader2 className="animate-spin" /> : <Icon />;

  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button className="rounded-full" disabled={busy !== null} onClick={() => run("share")}>
        {icon("share", Share2)} {m.card_share()}
      </Button>
      <Button
        variant="outline"
        className="rounded-full"
        disabled={busy !== null}
        onClick={() => run("png")}
      >
        {icon("png", Download)} PNG
      </Button>
      <Button
        variant="outline"
        className="rounded-full"
        disabled={busy !== null}
        onClick={() => run("pdf")}
      >
        {icon("pdf", FileDown)} PDF
      </Button>
    </div>
  );
}
