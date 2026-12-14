import type { DiscoveryCategory, DiscoveryStatus, EvidenceKind, MemberRole } from "@pww/shared";

import type { MessageKey, Translate } from "@/i18n";

const STATUS_KEYS: Record<DiscoveryStatus, MessageKey> = {
  draft: "status_draft",
  registered: "status_registered",
  evidence_provided: "status_evidence_provided",
  under_review: "status_under_review",
  verified: "status_verified",
  buyer_confirmed: "status_buyer_confirmed",
  needs_update: "status_needs_update",
  rejected: "status_rejected",
};

const CATEGORY_KEYS: Record<DiscoveryCategory, MessageKey> = {
  market_research: "category_market_research",
  business_opportunities: "category_business_opportunities",
  qualified_leads: "category_qualified_leads",
  suppliers_producers: "category_suppliers_producers",
  mapping_inventory: "category_mapping_inventory",
  resources_discovery: "category_resources_discovery",
  social_research: "category_social_research",
  field_intelligence: "category_field_intelligence",
  investment_opportunities: "category_investment_opportunities",
  problems_needs: "category_problems_needs",
  tourism_hospitality: "category_tourism_hospitality",
  innovation_technology: "category_innovation_technology",
};

const ROLE_KEYS: Record<MemberRole, MessageKey> = {
  member: "role_member",
  explorer: "role_explorer",
  field_researcher: "role_field_researcher",
  organization: "role_organization",
  partner: "role_partner",
  operations: "role_operations",
};

const EVIDENCE_KEYS: Record<EvidenceKind, MessageKey> = {
  photo: "evidence_photo",
  video: "evidence_video",
  document: "evidence_document",
  audio: "evidence_audio",
  note: "evidence_note",
  link: "evidence_link",
};

export const statusLabel = (t: Translate, status: DiscoveryStatus) => t(STATUS_KEYS[status]);
export const categoryLabel = (t: Translate, category: DiscoveryCategory) =>
  t(CATEGORY_KEYS[category]);
export const roleLabel = (t: Translate, role: MemberRole) => t(ROLE_KEYS[role]);
export const evidenceLabel = (t: Translate, kind: EvidenceKind) => t(EVIDENCE_KEYS[kind]);
