import {
  answerErrors,
  assignmentProgress,
  type FormAnswer,
  missionDays,
  missionPayout,
  todayInLuanda,
} from "@pww/shared";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Send, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { EmptyState, Ref } from "#/components/app/primitives";
import { AnswerField, AnswerView } from "#/components/forms/AnswerField";
import { Numbered, Section } from "#/components/missions/parts";
import { Button } from "#/components/ui/button";
import { Textarea } from "#/components/ui/textarea";
import {
  saveAssignmentAnswers,
  transitionAssignment,
  useOrgMissions,
} from "#/features/org-missions";
import { formatAOA, formatDate, formatRelative } from "#/lib/format";
import { assignmentStatusLabel, assignmentTone } from "#/lib/mission-labels";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/missions/a/$id")({ component: AssignmentPage });

/**
 * Correspondência (ADR 0014): o dossiê de uma vaga. Quem aceitou preenche e envia as entregas;
 * a empresa revê, aprova (liberta o pagamento) ou pede alterações com nota.
 */
function AssignmentPage() {
  const { id } = Route.useParams();
  const { getAssignment, getMission } = useOrgMissions();
  const assignment = getAssignment(id);
  const mission = assignment ? getMission(assignment.missionId) : undefined;
  const [answers, setAnswers] = useState<Record<string, FormAnswer>>(assignment?.answers ?? {});
  const [showErrors, setShowErrors] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [note, setNote] = useState("");
  const dirty = useRef(false);
  const loadedFor = useRef<string | null>(assignment ? assignment.id : null);

  // O armazenamento do browser só existe depois da hidratação: carrega as respostas uma vez.
  useEffect(() => {
    if (!assignment || loadedFor.current === assignment.id) return;
    loadedFor.current = assignment.id;
    setAnswers(assignment.answers);
  }, [assignment]);

  useEffect(() => {
    if (!dirty.current) return;
    const timer = setTimeout(() => saveAssignmentAnswers(id, answers), 400);
    return () => clearTimeout(timer);
  }, [id, answers]);

  if (!assignment || !mission) return <EmptyState title={m.mission_empty()} body="" />;

  const owner = mission.owner === "me" && !assignment.mine;
  const editable =
    assignment.mine &&
    (assignment.status === "in_progress" || assignment.status === "changes_requested");
  const { perSlot } = missionPayout(mission.budget, mission.slots);
  const missing = Object.keys(answerErrors(mission.deliverables, answers)).length;
  const progress = Math.round(assignmentProgress(mission.deliverables, answers) * 100);
  const left = missionDays(todayInLuanda(), mission.endsOn) - 1;
  const due = formatDate(`${mission.endsOn}T12:00:00Z`);

  const submit = () => {
    setShowErrors(true);
    if (missing > 0) return;
    saveAssignmentAnswers(assignment.id, answers);
    dirty.current = false;
    transitionAssignment(assignment.id, "submitted");
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
        <Link to="/missions/$id" params={{ id: mission.id }}>
          <ArrowLeft /> {mission.title}
        </Link>
      </Button>

      <header className="flex items-center gap-4">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-foreground font-heading text-2xl font-extrabold">
          {assignment.slot}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
            <Ref value={m.as_kicker({ ref: mission.ref })} className="text-teal-ink" />
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            {m.as_title({ n: assignment.slot })}
          </h1>
          <p className="text-sm text-muted-foreground">
            {owner ? assignment.assignee : mission.organization}
          </p>
        </div>
        <span
          className={cn(
            "-rotate-3 rounded-md px-3 py-1.5 text-xs font-semibold uppercase tracking-wide",
            assignmentTone(assignment.status),
          )}
        >
          {assignmentStatusLabel(assignment.status)}
        </span>
      </header>

      <div className="flex flex-col gap-2">
        <p className="flex flex-wrap gap-x-3 text-sm">
          <span>{m.as_due({ date: due })}</span>
          <span className={left < 0 ? "text-destructive" : "text-muted-foreground"}>
            {left >= 0 ? m.as_days_left({ n: left }) : m.as_overdue()}
          </span>
          <span className="font-mono">{formatAOA(perSlot)}</span>
        </p>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-teal transition-[width]"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {m.tr_progress({ p: progress })}
          {editable && ` · ${m.as_saved()}`}
        </p>
      </div>

      {assignment.status === "changes_requested" && assignment.note && (
        <div className="rounded-xl border border-amber-500/50 bg-amber-500/8 p-4">
          <p className="text-sm font-semibold">{m.as_changes()}</p>
          <p className="mt-1">{assignment.note}</p>
        </div>
      )}
      {assignment.status === "submitted" && assignment.mine && (
        <p className="rounded-lg border-l-2 border-teal bg-teal/6 px-4 py-2 text-sm">
          {m.as_sent()}
        </p>
      )}

      {assignment.mine && mission.requirements.length > 0 && (
        <Section index={1} title={m.as_requirements()}>
          <Numbered items={mission.requirements} />
        </Section>
      )}

      <Section
        index={assignment.mine && mission.requirements.length > 0 ? 2 : 1}
        title={m.as_answers()}
      >
        <ol className="flex flex-col divide-y">
          {mission.deliverables.map((q, index) => {
            const error = showErrors && answerErrors([q], answers)[q.id];
            return (
              <li key={q.id} className="flex flex-col gap-3 py-5">
                <p className="flex gap-3 font-medium">
                  <span className="mt-0.5 font-mono text-xs text-teal-ink">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>
                    {q.title}
                    {q.required && <span className="text-teal"> *</span>}
                  </span>
                </p>
                <div className="pl-8">
                  {editable ? (
                    <AnswerField
                      question={q}
                      value={answers[q.id]}
                      onChange={(value) => {
                        dirty.current = true;
                        setAnswers((prev) => ({ ...prev, [q.id]: value }));
                      }}
                    />
                  ) : (
                    <AnswerView question={q} value={answers[q.id]} />
                  )}
                  {error && (
                    <p role="alert" className="mt-2 text-sm font-medium text-destructive">
                      {m.ff_required()}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section index={3} title={m.as_history()}>
        <ol className="flex flex-col gap-3">
          {[...assignment.history].reverse().map((event) => (
            <li key={`${event.status}-${event.at}`} className="flex items-start gap-3">
              <span
                className={cn(
                  "mt-1.5 size-2.5 shrink-0 rounded-full",
                  event.status === "approved" ? "bg-teal" : "bg-foreground",
                )}
              />
              <div className="flex-1">
                <p className="text-sm font-medium">
                  {event.note === "auto" ? m.as_auto() : assignmentStatusLabel(event.status)}
                </p>
                {event.note && event.note !== "auto" && (
                  <p className="text-sm text-muted-foreground">{event.note}</p>
                )}
                {event.status === "approved" && (
                  <p className="text-xs text-muted-foreground">
                    {m.as_paid({ v: formatAOA(perSlot) })}
                  </p>
                )}
              </div>
              <span className="text-xs text-muted-foreground">{formatRelative(event.at)}</span>
            </li>
          ))}
        </ol>
      </Section>

      {editable && (
        <div className="sticky bottom-20 z-10 flex flex-col gap-2 rounded-2xl border bg-background/95 p-3 shadow-lg backdrop-blur lg:bottom-4">
          {showErrors && missing > 0 && (
            <p role="alert" className="px-2 text-sm font-medium text-destructive">
              {m.as_incomplete({ n: missing })}
            </p>
          )}
          <Button
            className="h-11 rounded-full bg-teal text-obsidian hover:bg-teal/90"
            onClick={submit}
          >
            <Send /> {m.as_submit()}
          </Button>
        </div>
      )}

      {owner && assignment.status === "submitted" && (
        <div className="sticky bottom-20 z-10 flex flex-col gap-3 rounded-2xl border bg-background/95 p-3 shadow-lg backdrop-blur lg:bottom-4">
          {requesting && (
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={m.as_note_ph()}
              aria-label={m.as_note_ph()}
              maxLength={1000}
              rows={3}
              autoFocus
            />
          )}
          <div className="flex gap-2">
            {requesting ? (
              <>
                <Button
                  variant="outline"
                  className="flex-1 rounded-full"
                  onClick={() => setRequesting(false)}
                >
                  {m.fc_cancel()}
                </Button>
                <Button
                  className="flex-1 rounded-full"
                  disabled={note.trim().length < 5}
                  onClick={() => {
                    transitionAssignment(assignment.id, "changes_requested", note.trim());
                    setRequesting(false);
                    setNote("");
                  }}
                >
                  <Undo2 /> {m.as_send_note()}
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  className="flex-1 rounded-full"
                  onClick={() => setRequesting(true)}
                >
                  {m.as_request()}
                </Button>
                <Button
                  className="flex-1 rounded-full bg-teal text-obsidian hover:bg-teal/90"
                  onClick={() => transitionAssignment(assignment.id, "approved")}
                >
                  <Check /> {m.as_approve({ v: formatAOA(perSlot) })}
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
