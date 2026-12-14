import type { FormStatus, ResponseStatus } from "#/features/paid-forms";
import { m } from "#/paraglide/messages";

export const formStatusLabel = (status: FormStatus) =>
  ({
    draft: m.forms_status_draft,
    published: m.forms_status_published,
    closed: m.forms_status_closed,
  })[status]();

export const responseStatusLabel = (status: ResponseStatus) =>
  ({
    pending: m.resp_status_pending,
    approved: m.resp_status_approved,
    rejected: m.resp_status_rejected,
  })[status]();
