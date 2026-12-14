import { CalendarClock, Check, MapPin, Users, Wifi } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Progress } from "#/components/ui/progress";
import type { Mission } from "#/features/types";
import { formatAOA, formatDate } from "#/lib/format";
import { m } from "#/paraglide/messages";
import { CategoryTag, Ref } from "./primitives";

export function MissionCard({
  mission,
  applied,
  onApply,
  compact,
}: {
  mission: Mission;
  applied: boolean;
  onApply: (id: string) => void;
  compact?: boolean;
}) {
  const fill = Math.round((mission.slots.taken / mission.slots.total) * 100);
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col rounded-xl border bg-card p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal/12 px-2.5 py-0.5 text-xs font-medium text-teal-ink">
          {mission.fieldwork ? <MapPin className="size-3" /> : <Wifi className="size-3" />}
          {mission.fieldwork ? m.mission_field() : m.mission_remote()}
        </span>
        <Ref value={mission.ref} />
      </div>
      <h3 className="mt-4 font-heading text-lg leading-snug font-bold">{mission.title}</h3>
      <p className="mt-1 text-xs text-muted-foreground">
        {m.mission_by({ org: mission.organization })}
      </p>
      {!compact && <p className="mt-3 text-sm text-muted-foreground">{mission.summary}</p>}

      <dl className="mt-5 grid grid-cols-3 gap-3 border-y py-4 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">{m.mission_budget()}</dt>
          <dd className="mt-0.5 font-medium">{formatAOA(mission.budget)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{m.mission_deadline()}</dt>
          <dd className="mt-0.5 inline-flex items-center gap-1 font-medium">
            <CalendarClock className="size-3.5" /> {formatDate(mission.deadline)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{m.mission_slots()}</dt>
          <dd className="mt-0.5 inline-flex items-center gap-1 font-medium">
            <Users className="size-3.5" />
            {m.mission_slots_value({
              taken: String(mission.slots.taken),
              total: String(mission.slots.total),
            })}
          </dd>
        </div>
      </dl>
      <Progress value={fill} className="mt-3 h-1" />

      {!compact && (
        <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{m.mission_requirements()}</p>
            <ul className="mt-2 space-y-1.5">
              {mission.requirements.map((r) => (
                <li key={r} className="flex gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-teal-ink" /> {r}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">{m.mission_evidence()}</p>
            <ul className="mt-2 space-y-1.5">
              {mission.evidence.map((e) => (
                <li key={e} className="flex gap-2">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-foreground" /> {e}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="mt-5 flex items-center justify-between gap-3 pt-1">
        <CategoryTag category={mission.category} />
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3" /> {mission.region}
        </span>
      </div>
      <Button
        className="mt-4 min-h-11 rounded-full"
        variant={applied ? "secondary" : "default"}
        disabled={applied}
        onClick={() => {
          onApply(mission.id);
          toast.success(m.mission_applied_toast());
        }}
      >
        {applied ? (
          <>
            <Check /> {m.mission_applied()}
          </>
        ) : (
          m.mission_apply()
        )}
      </Button>
    </motion.article>
  );
}
