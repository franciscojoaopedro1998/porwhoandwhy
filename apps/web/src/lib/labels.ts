import type { DiscoveryCategory, DiscoveryStatus, MemberRole } from "@pww/shared";
import { m } from "#/paraglide/messages";

/** Slugs da BD → rótulos traduzidos. A BD nunca guarda texto de interface. */
export const categoryLabel = (c: DiscoveryCategory): string =>
  ({
    market_research: m.cat_market_research,
    business_opportunities: m.cat_business_opportunities,
    qualified_leads: m.cat_qualified_leads,
    suppliers_producers: m.cat_suppliers_producers,
    mapping_inventory: m.cat_mapping_inventory,
    resources_discovery: m.cat_resources_discovery,
    social_research: m.cat_social_research,
    field_intelligence: m.cat_field_intelligence,
    investment_opportunities: m.cat_investment_opportunities,
    problems_needs: m.cat_problems_needs,
    tourism_hospitality: m.cat_tourism_hospitality,
    innovation_technology: m.cat_innovation_technology,
  })[c]();

export const statusLabel = (s: DiscoveryStatus): string =>
  ({
    draft: m.status_draft,
    registered: m.status_registered,
    evidence_provided: m.status_evidence_provided,
    under_review: m.status_under_review,
    verified: m.status_verified,
    buyer_confirmed: m.status_buyer_confirmed,
    needs_update: m.status_needs_update,
    rejected: m.status_rejected,
  })[s]();

export const roleLabel = (r: MemberRole): string =>
  ({
    member: m.role_member,
    explorer: m.role_explorer,
    field_researcher: m.role_field_researcher,
    organization: m.role_organization,
    partner: m.role_partner,
    operations: m.role_operations,
  })[r]();

export const groupRoleLabel = (r: "lead" | "researcher" | "reviewer"): string =>
  ({
    lead: m.group_role_lead,
    researcher: m.group_role_researcher,
    reviewer: m.group_role_reviewer,
  })[r]();

export const teamRoleLabel = (r: string): string =>
  (
    ({
      admin: m.team_role_admin,
      researcher: m.team_role_researcher,
      reviewer: m.team_role_reviewer,
      finance: m.team_role_finance,
    }) as Record<string, () => string>
  )[r]?.() ?? r;
