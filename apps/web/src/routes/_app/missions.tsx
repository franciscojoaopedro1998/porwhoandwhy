import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { MissionCard } from "#/components/app/MissionCard";
import { PageHeader } from "#/components/app/primitives";
import { Skeleton } from "#/components/ui/skeleton";
import { useAppliedMissions } from "#/features/applied";
import { useMissions } from "#/features/queries";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/missions")({ component: Missions });

function Missions() {
  const { data: missions, isLoading } = useMissions();
  const { applied, apply } = useAppliedMissions();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={m.nav_missions()}
        title={m.missions_title()}
        description={m.missions_subtitle()}
      />

      <p className="flex items-start gap-3 rounded-xl border bg-muted/60 p-4 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-ink" />
        {m.mission_payment_note()}
      </p>

      <div className="grid gap-5 md:grid-cols-2">
        {isLoading
          ? Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={`m-${i}`} className="h-[480px] rounded-xl" />
            ))
          : missions?.map((mission) => (
              <MissionCard
                key={mission.id}
                mission={mission}
                applied={applied.includes(mission.id)}
                onApply={apply}
              />
            ))}
      </div>
    </div>
  );
}
