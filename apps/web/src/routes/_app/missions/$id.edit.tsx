import { createFileRoute } from "@tanstack/react-router";
import { MissionWizard } from "#/components/missions/MissionWizard";

export const Route = createFileRoute("/_app/missions/$id/edit")({ component: EditMission });

function EditMission() {
  const { id } = Route.useParams();
  return <MissionWizard key={id} id={id} />;
}
