import { createFileRoute } from "@tanstack/react-router";
import { MissionWizard } from "#/components/missions/MissionWizard";

export const Route = createFileRoute("/_app/missions/new")({ component: () => <MissionWizard /> });
