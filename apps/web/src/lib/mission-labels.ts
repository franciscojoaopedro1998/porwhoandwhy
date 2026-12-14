import type { AssignmentStatus, MissionAudience, MissionIssue } from "@pww/shared";
import type { MissionStatus } from "#/features/org-missions";
import { m } from "#/paraglide/messages";

export const audienceLabel = (audience: MissionAudience) =>
  ({ explorers: m.aud_explorers, organizations: m.aud_organizations, both: m.aud_both })[
    audience
  ]();

export const audienceHint = (audience: MissionAudience) =>
  ({
    explorers: m.aud_explorers_hint,
    organizations: m.aud_organizations_hint,
    both: m.aud_both_hint,
  })[audience]();

export const missionStatusLabel = (status: MissionStatus) =>
  ({
    draft: m.om_status_draft,
    published: m.om_status_published,
    closed: m.om_status_closed,
  })[status]();

export const assignmentStatusLabel = (status: AssignmentStatus) =>
  ({
    in_progress: m.as_status_in_progress,
    submitted: m.as_status_submitted,
    changes_requested: m.as_status_changes_requested,
    approved: m.as_status_approved,
  })[status]();

/** Classes do selo de estado de uma correspondência (cor + texto, nunca só cor). */
export const assignmentTone = (status: AssignmentStatus) =>
  ({
    in_progress: "border text-muted-foreground",
    submitted: "bg-foreground text-background",
    changes_requested: "bg-amber-500/12 text-amber-700 dark:text-amber-400",
    approved: "bg-teal text-obsidian",
  })[status];

export const issueLabel = (issue: MissionIssue, min: string) =>
  issue === "per_slot_min"
    ? m.iss_per_slot_min({ v: min })
    : {
        title: m.iss_title,
        objective: m.iss_objective,
        region: m.iss_region,
        deliverables: m.iss_deliverables,
        start_past: m.iss_start_past,
        end_before_start: m.iss_end_before_start,
        too_long: m.iss_too_long,
        forbidden: m.iss_forbidden,
      }[issue]();
