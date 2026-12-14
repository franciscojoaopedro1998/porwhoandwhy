import { missionPayout } from "@pww/shared";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, MapPin, Users } from "lucide-react";
import { CategoryTag, Ref } from "#/components/app/primitives";
import type { OrgMission } from "#/features/org-missions";
import { formatAOA, formatDate } from "#/lib/format";
import { audienceLabel } from "#/lib/mission-labels";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";

/** Ordem de trabalho: o valor mostrado é o que cada vaga recebe, já sem a taxa. */
export function MissionTile({
  mission,
  taken,
  accepted,
}: {
  mission: OrgMission;
  taken: number;
  accepted: boolean;
}) {
  const { perSlot } = missionPayout(mission.budget, mission.slots);
  const shownSlots = Math.min(mission.slots, 24);
  return (
    <Link
      to="/missions/$id"
      params={{ id: mission.id }}
      className="flex h-full flex-col gap-4 rounded-xl border bg-card p-5 transition-colors hover:border-teal"
    >
      <div className="flex items-start justify-between gap-3">
        <Ref value={mission.ref} />
        {accepted ? (
          <span className="rounded-full bg-teal px-2.5 py-1 text-xs font-medium text-obsidian">
            {m.mission_applied()}
          </span>
        ) : (
          <span className="rounded-full border px-2.5 py-1 text-xs">
            {audienceLabel(mission.audience)}
          </span>
        )}
      </div>
      <div>
        <p className="font-heading text-lg font-bold">{mission.title}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {m.mission_by({ org: mission.organization })}
        </p>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{mission.objective}</p>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <CategoryTag category={mission.category} />
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3.5" /> {mission.fieldwork ? mission.region : m.mission_remote()}
        </span>
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="size-3.5" /> {formatDate(`${mission.endsOn}T12:00:00Z`)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Users className="size-3.5" />{" "}
          {m.om_slots_line({ taken: Math.min(taken, mission.slots), total: mission.slots })}
        </span>
      </div>
      <div className="flex flex-wrap gap-1" aria-hidden>
        {Array.from({ length: shownSlots }, (_, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: casas de vaga sem identidade própria
            key={i}
            className={cn(
              "h-4 w-2 rounded-[2px] border border-foreground",
              i < taken && "bg-foreground",
            )}
          />
        ))}
      </div>
      <div className="mt-auto flex items-end justify-between border-t pt-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            {m.mission_per_slot()}
          </p>
          <p className="font-heading text-2xl font-extrabold">{formatAOA(perSlot)}</p>
        </div>
        <ArrowRight className="size-5" />
      </div>
    </Link>
  );
}
