import { useMemo, useRef } from "react";
import {
  Button,
  Card,
  Icon,
} from "../../design-system/components/Button.jsx";
import { Counter, Progress } from "../../design-system/components/Motion.jsx";
import { today } from "../../lib/format.js";

/**
 * Pure cooperative House Harmony calculator (ethical gamification — zero
 * shaming leaderboards, zero punitive streaks).
 */
export function computeHarmony(flat, nowDate = today()) {
  const expenses = flat?.expenses || [];
  const chores = flat?.chores || [];
  const payments = flat?.payments || [];
  const balances = Object.values(flat?.balances || {});

  const overdueChores = chores.filter((c) => !c.done && c.due < nowDate).length;
  const chorePct = chores.length
    ? Math.round((100 * (chores.length - overdueChores)) / chores.length)
    : 100;

  const disputedCount =
    flat?.report?.disputed ?? expenses.filter((e) => e.disputed).length;
  const clarityPct = expenses.length
    ? Math.round((100 * (expenses.length - disputedCount)) / expenses.length)
    : 100;

  const pendingCount =
    flat?.report?.pending ??
    payments.filter((p) => p.status === "pending").length;
  const settledPct = payments.length
    ? Math.round((100 * (payments.length - pendingCount)) / payments.length)
    : 100;

  const score = Math.round((chorePct + clarityPct + settledPct) / 3);
  const allSettled =
    expenses.length > 0 && balances.length > 0 && balances.every((b) => b === 0);
  const uniquePayers = new Set(expenses.map((e) => e.payer)).size;
  const hasRecurring = expenses.some((e) => Boolean(e.next));

  const milestones = [
    {
      id: "first-bill",
      label: "First bill logged",
      icon: "receipt_long",
      earned: expenses.length > 0,
    },
    {
      id: "zero-disputes",
      label: "Zero disputes",
      icon: "verified",
      earned: expenses.length > 0 && disputedCount === 0,
    },
    {
      id: "all-settled",
      label: "All settled",
      icon: "done_all",
      earned: allSettled,
    },
    {
      id: "team-players",
      label: "Team players",
      icon: "diversity_3",
      earned: uniquePayers >= 3,
    },
    {
      id: "chore-crew",
      label: "Chore crew",
      icon: "task_alt",
      earned: chores.length > 0 && chorePct >= 75,
    },
    {
      id: "organized",
      label: "Monthly routine",
      icon: "event_repeat",
      earned: hasRecurring,
    },
  ];

  return {
    score,
    chorePct,
    clarityPct,
    settledPct,
    allSettled,
    earnedCount: milestones.filter((m) => m.earned).length,
    milestones,
  };
}

export function Harmony({ flat, calm = false }) {
  const firedRef = useRef(false);
  const info = useMemo(() => computeHarmony(flat), [flat]);

  async function celebrate() {
    if (calm || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const mod = await import("canvas-confetti");
    (mod.default || mod)({
      particleCount: 48,
      spread: 62,
      origin: { y: 0.65 },
      colors: ["#255cba", "#5b8def", "#538a5d", "#ffce71", "#f9a671"],
    });
    firedRef.current = true;
  }

  return (
    <Card>
      <div className="line">
        <div>
          <h2>House harmony</h2>
          <small>
            Shared progress · no rankings or streaks
            {flat?.more ? " (current page)" : ""}
          </small>
        </div>
        <strong className="harmony-score num"><Counter value={info.score} format={(value) => value + "%"} calm={calm} /></strong>
      </div>
      <Progress
        label="House harmony score"
        value={info.score}
      />
      <div className="harmony-stats">
        <div>
          <small>Chores on track</small>
          <b className="num">{info.chorePct}%</b>
        </div>
        <div>
          <small>Bills undisputed</small>
          <b className="num">{info.clarityPct}%</b>
        </div>
        <div>
          <small>Payments cleared</small>
          <b className="num">{info.settledPct}%</b>
        </div>
      </div>
      <m3e-divider />
      <div className="line">
        <h3>Milestones</h3>
        <small className="num">
          {info.earnedCount} / {info.milestones.length} unlocked
        </small>
      </div>
      <div className="milestone-grid">
        {info.milestones.map((m) => (
          <div
            key={m.id}
            className={"milestone-item" + (m.earned ? " is-earned" : "")}
          >
            <Icon name={m.earned ? "check_circle" : "radio_button_unchecked"} />
            <span>{m.label}</span>
          </div>
        ))}
      </div>
      {info.allSettled && !calm && (
        <Button variant="tonal" icon="celebration" onClick={celebrate}>
          Celebrate zero balance
        </Button>
      )}
      {!info.allSettled && (
        <small>Earned together as everyone pitches in</small>
      )}
    </Card>
  );
}
