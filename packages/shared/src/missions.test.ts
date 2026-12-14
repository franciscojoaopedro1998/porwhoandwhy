import { describe, expect, test } from "bun:test";
import {
  addDays,
  assignmentProgress,
  canAcceptMission,
  canAssignmentTransition,
  MissionDraft,
  missionBudgetFor,
  missionDays,
  missionIssues,
  missionPayout,
} from "./missions";

const base = MissionDraft.parse({
  id: "m1",
  title: "Preços em mercados de Luanda",
  objective: "Recolher preços de oito produtos em três mercados durante uma semana.",
  region: "Luanda",
  slots: 10,
  budget: 200_000,
  startsOn: "2026-12-20",
  endsOn: "2026-12-27",
  deliverables: [{ id: "d1", type: "photo", title: "Foto do posto" }],
});

describe("missões das empresas", () => {
  test("200 000 Kz para 10 pessoas: taxa 30 000, cada uma recebe 17 000", () => {
    expect(missionPayout(200_000, 10)).toEqual({
      total: 200_000,
      fee: 30_000,
      forPeople: 170_000,
      perSlot: 17_000,
      leftover: 0,
    });
  });

  test("orçamento a partir do valor por pessoa é o menor que chega", () => {
    for (const [slots, each] of [
      [10, 17_000],
      [3, 2_500],
      [7, 10_001],
    ] as const) {
      const total = missionBudgetFor(slots, each);
      expect(missionPayout(total, slots).perSlot).toBeGreaterThanOrEqual(each);
      expect(missionPayout(total - 1, slots).perSlot).toBeLessThan(each);
    }
  });

  test("prazo: dias contados com início e fim", () => {
    expect(missionDays("2026-12-20", "2026-12-27")).toBe(8);
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });

  test("o que falta para publicar", () => {
    expect(missionIssues(base, "2026-12-14")).toEqual([]);
    expect(missionIssues({ ...base, startsOn: "2026-12-01" }, "2026-12-14")).toContain(
      "start_past",
    );
    expect(missionIssues({ ...base, endsOn: "2026-12-19" }, "2026-12-14")).toContain(
      "end_before_start",
    );
    expect(missionIssues({ ...base, budget: 20_000 }, "2026-12-14")).toContain("per_slot_min");
    expect(
      missionIssues({ ...base, audience: "organizations", slots: 20 }, "2026-12-14"),
    ).toContain("per_slot_min");
    expect(missionIssues({ ...base, deliverables: [] }, "2026-12-14")).toContain("deliverables");
    expect(
      missionIssues(
        { ...base, objective: "Envia dinheiro para garantir a tua vaga, por favor." },
        "2026-12-14",
      ),
    ).toContain("forbidden");
  });

  test("quem pode aceitar", () => {
    const open = {
      status: "published",
      audience: "organizations",
      endsOn: "2026-12-27",
      slots: 2,
      taken: 0,
      today: "2026-12-14",
    } as const;
    expect(canAcceptMission({ ...open, accountType: "organization" })).toBe("ok");
    expect(canAcceptMission({ ...open, accountType: "person" })).toBe("audience");
    expect(canAcceptMission({ ...open, accountType: "organization", taken: 2 })).toBe("full");
    expect(canAcceptMission({ ...open, accountType: "organization", today: "2026-12-28" })).toBe(
      "expired",
    );
  });

  test("correspondência: progresso e transições", () => {
    expect(assignmentProgress(base.deliverables, {})).toBe(0);
    expect(assignmentProgress(base.deliverables, { d1: ["foto.jpg"] })).toBe(1);
    expect(canAssignmentTransition("in_progress", "submitted")).toBe(true);
    expect(canAssignmentTransition("in_progress", "approved")).toBe(false);
    expect(canAssignmentTransition("changes_requested", "submitted")).toBe(true);
  });
});
