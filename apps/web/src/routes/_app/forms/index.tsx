import { estimatedMinutes } from "@pww/shared";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, KeyRound, Plus, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { EmptyState, PageHeader, Ref } from "#/components/app/primitives";
import { Button } from "#/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { usePaidForms } from "#/features/paid-forms";
import { formStatusLabel, responseStatusLabel } from "#/lib/form-labels";
import { formatAOA, formatRelative } from "#/lib/format";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/forms/")({ component: FormsHome });

/** Formulários pagos (ADR 0013): responder, criar e acompanhar, com as mesmas regras da app. */
function FormsHome() {
  const { forms, responses, progress, spotsLeft, responsesOf, myResponseTo } = usePaidForms();
  const available = forms.filter(
    (f) => f.owner === "other" && f.status === "published" && !myResponseTo(f.id),
  );
  const mine = forms.filter((f) => f.owner === "me");
  const answered = responses.filter((r) => r.mine);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={m.forms_kicker()}
        title={m.forms_title()}
        description={m.ff_rule()}
        actions={
          <>
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/results">
                <KeyRound /> {m.res_have_code()}
              </Link>
            </Button>
            <Button asChild className="rounded-full">
              <Link to="/forms/$id/edit" params={{ id: "new" }}>
                <Plus /> {m.forms_new()}
              </Link>
            </Button>
          </>
        }
      />

      <Link
        to="/forms/$id/edit"
        params={{ id: "new" }}
        className="group relative overflow-hidden rounded-2xl bg-obsidian p-6 text-white sm:p-8"
      >
        <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-teal" />
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">
          {m.forms_new_question()}
        </p>
        <p className="mt-2 font-heading text-2xl font-extrabold sm:text-3xl">
          {m.forms_new()}
          <span className="text-teal">?</span>
        </p>
        <p className="mt-1 text-sm text-white/70">{m.forms_new_hint()}</p>
        <ArrowRight className="absolute top-1/2 right-6 size-6 -translate-y-1/2 transition-transform group-hover:translate-x-1" />
      </Link>

      <Tabs defaultValue="available">
        <TabsList>
          <TabsTrigger value="available">
            {m.forms_tab_available()} · {available.length}
          </TabsTrigger>
          <TabsTrigger value="mine">
            {m.forms_tab_mine()} · {mine.length}
          </TabsTrigger>
          <TabsTrigger value="answered">
            {m.forms_tab_answered()} · {answered.length}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="available" className="mt-6">
          {available.length === 0 ? (
            <EmptyState title={m.forms_empty_available()} body={m.ff_rule()} />
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {available.map((form, i) => (
                <motion.li
                  key={form.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Link
                    to="/forms/$id"
                    params={{ id: form.id }}
                    className="flex h-full flex-col gap-4 rounded-xl border bg-card p-5 transition-colors hover:border-teal"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <Ref value={form.code} />
                      <span className="rounded-full bg-teal/12 px-2.5 py-1 font-mono text-xs text-teal-ink">
                        {m.forms_reward({ v: formatAOA(form.reward) })}
                      </span>
                    </div>
                    <div>
                      <p className="font-heading text-lg font-bold">{form.title}</p>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {form.description}
                      </p>
                    </div>
                    <p className="mt-auto flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>{m.forms_by({ name: form.ownerName })}</span>
                      <span>{m.forms_questions({ n: form.questions.length })}</span>
                      <span>{m.forms_minutes({ n: estimatedMinutes(form.questions) })}</span>
                      <span>{m.forms_spots({ n: spotsLeft(form) })}</span>
                    </p>
                    {progress[form.id] && (
                      <span className="w-fit rounded-full border border-dashed px-2.5 py-1 text-xs">
                        {m.forms_continue_fill()}
                      </span>
                    )}
                  </Link>
                </motion.li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="mine" className="mt-6">
          {mine.length === 0 ? (
            <EmptyState
              title={m.forms_empty_mine()}
              body={m.forms_new_hint()}
              action={
                <Button asChild className="rounded-full">
                  <Link to="/forms/$id/edit" params={{ id: "new" }}>
                    <Plus /> {m.forms_new()}
                  </Link>
                </Button>
              }
            />
          ) : (
            <ul className="flex flex-col gap-3">
              {mine.map((form) => {
                const list = responsesOf(form.id);
                const pending = list.filter((r) => r.status === "pending").length;
                return (
                  <li key={form.id}>
                    <Link
                      to={form.status === "draft" ? "/forms/$id/edit" : "/forms/$id/manage"}
                      params={{ id: form.id }}
                      className="flex flex-col gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-teal sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{form.title || "—"}</p>
                        <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <Ref value={form.code} className="text-[11px]" /> ·{" "}
                          {m.forms_questions({ n: form.questions.length })}
                          {form.status !== "draft" &&
                            ` · ${m.forms_responses_count({ n: list.length, max: form.respondents })}`}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "inline-flex w-fit items-center rounded-full px-2.5 py-1 text-xs",
                          pending > 0
                            ? "bg-foreground text-background"
                            : form.status === "published"
                              ? "bg-teal/12 text-teal-ink"
                              : "bg-muted text-muted-foreground",
                        )}
                      >
                        {pending > 0
                          ? m.forms_pending_review({ n: pending })
                          : formStatusLabel(form.status)}
                      </span>
                      <ChevronRight className="hidden size-4 text-muted-foreground sm:block" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="answered" className="mt-6">
          {answered.length === 0 ? (
            <EmptyState title={m.forms_empty_answered()} body={m.ff_rule()} />
          ) : (
            <ul className="flex flex-col gap-3">
              {answered.map((r) => {
                const form = forms.find((f) => f.id === r.formId);
                return (
                  <li
                    key={r.id}
                    className="flex flex-col gap-2 rounded-xl border bg-card p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{form?.title ?? r.formId}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatRelative(r.submittedAt)}
                      </p>
                    </div>
                    <span className="font-mono text-sm">{form ? formatAOA(form.reward) : ""}</span>
                    <span
                      className={cn(
                        "inline-flex w-fit rounded-full px-2.5 py-1 text-xs",
                        r.status === "approved"
                          ? "bg-teal/12 text-teal-ink"
                          : r.status === "rejected"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-muted text-muted-foreground",
                      )}
                    >
                      {responseStatusLabel(r.status)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </TabsContent>
      </Tabs>

      <p className="flex items-start gap-3 rounded-xl border bg-muted/60 p-4 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-ink" />
        {m.pub_rule_1()}
      </p>
    </div>
  );
}
