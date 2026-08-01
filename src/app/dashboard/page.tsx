"use client";

import { supabase } from "@/lib/supabaseClient";
import { getDisplayName } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Layers,
  Library,
  Sparkles,
  Target,
  LogOut,
  Play,
  ArrowRight,
  Plus,
} from "lucide-react";

interface Deck {
  id: number;
  title: string;
  description: string | null;
  user_id: string;
  created_at?: string;
}

interface Flashcard {
  id: string;
  deck_id: number;
  confidence: number | null;
}

// Confidence 0–5 → colour + label, matching the study page's rating scale.
// Bucket 0 = a card that hasn't been studied yet.
const CONFIDENCE_BUCKETS = [
  { key: 0, label: "New", color: "#52525b" }, // zinc-600
  { key: 1, label: "No idea", color: "#ef4444" }, // red-500
  { key: 2, label: "Barely", color: "#f97316" }, // orange-500
  { key: 3, label: "Getting there", color: "#facc15" }, // yellow-400
  { key: 4, label: "Confident", color: "#3b82f6" }, // blue-500
  { key: 5, label: "Nailed it", color: "#22c55e" }, // green-500
] as const;

// Deck mastery: average of each card's (confidence − 1) / 4, as a percentage.
function masteryOf(cards: Flashcard[]) {
  if (cards.length === 0) return 0;
  const sum = cards.reduce((acc, c) => {
    const conf = c.confidence ?? 0;
    return acc + (conf >= 1 ? (Math.min(conf, 5) - 1) / 4 : 0);
  }, 0);
  return Math.round((sum / cards.length) * 100);
}

export default function DashboardPage() {
  const router = useRouter();
  const { userEmail, fullName } = useUser();

  const [decks, setDecks] = useState<Deck[]>([]);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const [deckRes, cardRes] = await Promise.all([
        supabase
          .from("decks")
          .select("*")
          .eq("user_id", user.id)
          .order("id", { ascending: true }),
        supabase
          .from("flashcards")
          .select("id, deck_id, confidence")
          .eq("user_id", user.id),
      ]);

      setDecks(deckRes.data || []);
      setCards(cardRes.data || []);
      setLoading(false);
    };

    load();
  }, []);

  const displayName = getDisplayName(fullName, userEmail, "there");

  const stats = useMemo(() => {
    const totalCards = cards.length;
    const mastered = cards.filter((c) => c.confidence === 5).length;
    const studied = cards.filter((c) => (c.confidence ?? 0) >= 1).length;

    // Count cards per confidence bucket (0–5).
    const distribution = CONFIDENCE_BUCKETS.map((b) => ({
      ...b,
      count: cards.filter((c) => (c.confidence ?? 0) === b.key).length,
    }));

    // Per-deck mastery + card count, richest decks first.
    const perDeck = decks
      .map((deck) => {
        const deckCards = cards.filter((c) => c.deck_id === deck.id);
        return {
          deck,
          count: deckCards.length,
          mastery: masteryOf(deckCards),
        };
      })
      .sort((a, b) => b.mastery - a.mastery);

    return {
      totalCards,
      mastered,
      studied,
      mastery: masteryOf(cards),
      distribution,
      perDeck,
    };
  }, [cards, decks]);

  if (loading) return <DashboardSkeleton />;

  const hasDecks = decks.length > 0;
  const hasCards = stats.totalCards > 0;

  return (
    <div className="h-full w-full overflow-y-auto">
      <div className="mx-auto max-w-6xl px-6 py-10 md:px-10">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-zinc-500">Welcome back</p>
            <h1 className="mt-1 text-4xl font-bold tracking-tight">
              {displayName}
            </h1>
            <p className="mt-2 text-zinc-400">
              Here&apos;s how your studying is going.
            </p>
          </div>
        </div>

        {/* Stat cards */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            icon={<Layers size={18} />}
            label="Decks"
            value={decks.length}
          />
          <StatCard
            icon={<Library size={18} />}
            label="Total cards"
            value={stats.totalCards}
          />
          <StatCard
            icon={<Sparkles size={18} />}
            label="Mastered"
            value={stats.mastered}
            hint={hasCards ? `of ${stats.totalCards}` : undefined}
          />
          <StatCard
            icon={<Target size={18} />}
            label="Overall mastery"
            value={`${stats.mastery}%`}
            accent
          />
        </div>

        {!hasCards ? (
          <EmptyState
            hasDecks={hasDecks}
            onNewDeck={() => router.push("/dashboard")}
          />
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-5">
            {/* Confidence breakdown chart */}
            <section className="lg:col-span-3 rounded-2xl border border-zinc-800 bg-[#2e2e2e] p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">
                    Confidence breakdown
                  </h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Where your cards sit on the 1–5 confidence scale.
                  </p>
                </div>
                <span className="hidden shrink-0 rounded-full bg-black/30 px-3 py-1 text-xs text-zinc-400 sm:inline">
                  {stats.studied}/{stats.totalCards} studied
                </span>
              </div>
              <ConfidenceChart distribution={stats.distribution} />
            </section>

            {/* Mastery by deck */}
            <section className="lg:col-span-2 rounded-2xl border border-zinc-800 bg-[#2e2e2e] p-6">
              <h2 className="text-lg font-semibold">Mastery by deck</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Your weakest decks are worth another round.
              </p>
              <div className="mt-5 flex flex-col gap-4">
                {stats.perDeck.map(({ deck, count, mastery }) => (
                  <Link
                    key={deck.id}
                    href={`/dashboard/decks/${deck.id}`}
                    className="group block"
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <span className="truncate text-zinc-200 group-hover:text-white">
                        {deck.title}
                      </span>
                      <span className="shrink-0 font-semibold text-white">
                        {mastery}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-700/60">
                      <div
                        className="h-full rounded-full bg-green-500 transition-all duration-700"
                        style={{ width: `${mastery}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">
                      {count} card{count === 1 ? "" : "s"}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Jump back in */}
        {hasDecks && (
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Jump back in</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {stats.perDeck.slice(0, 6).map(({ deck, count, mastery }) => (
                <div
                  key={deck.id}
                  className="group flex flex-col rounded-2xl border border-zinc-800 bg-[#2e2e2e] p-5 transition-colors hover:border-zinc-600"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-black/30">
                      <Library size={20} className="text-white" />
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/decks/${deck.id}`}
                        className="block truncate font-medium text-white hover:underline"
                      >
                        {deck.title}
                      </Link>
                      <p className="truncate text-xs text-zinc-500">
                        {count} card{count === 1 ? "" : "s"} · {mastery}%
                        mastered
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      disabled={count === 0}
                      onClick={() => router.push(`/study/${deck.id}`)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Play size={15} />
                      Study
                    </button>
                    <Link
                      href={`/dashboard/decks/${deck.id}`}
                      className="inline-flex items-center justify-center rounded-full border border-zinc-800 p-2 text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white"
                      aria-label="Open deck"
                    >
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  hint,
  accent = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#2e2e2e] p-5">
      <div className="flex items-center gap-2 text-zinc-400">
        <span className={accent ? "text-green-400" : "text-zinc-400"}>
          {icon}
        </span>
        <span className="text-xs font-medium uppercase tracking-wider">
          {label}
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span
          className={`text-3xl font-bold ${accent ? "text-green-400" : "text-white"}`}
        >
          {value}
        </span>
        {hint && <span className="text-sm text-zinc-500">{hint}</span>}
      </div>
    </div>
  );
}

// Pure-SVG bar chart — no chart library, so it stays on-theme and dependency-free.
function ConfidenceChart({
  distribution,
}: {
  distribution: { key: number; label: string; color: string; count: number }[];
}) {
  const W = 640;
  const H = 260;
  const padL = 34;
  const padR = 12;
  const padT = 16;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxCount = Math.max(...distribution.map((d) => d.count), 1);
  // "Nice" upper bound so gridlines land on round numbers.
  const step = Math.max(1, Math.ceil(maxCount / 4));
  const top = step * 4;

  const slot = plotW / distribution.length;
  const barW = Math.min(56, slot * 0.56);

  const yFor = (v: number) => padT + plotH - (v / top) * plotH;
  const ticks = [0, 1, 2, 3, 4].map((i) => i * step);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="mt-4 h-auto w-full"
      role="img"
      aria-label="Bar chart of cards by confidence level"
    >
      {/* Gridlines + y-axis labels */}
      {ticks.map((t) => (
        <g key={t}>
          <line
            x1={padL}
            x2={W - padR}
            y1={yFor(t)}
            y2={yFor(t)}
            stroke="#3f3f46"
            strokeWidth={1}
            strokeDasharray={t === 0 ? "0" : "3 4"}
          />
          <text
            x={padL - 8}
            y={yFor(t) + 4}
            textAnchor="end"
            fontSize={11}
            fill="#71717a"
          >
            {t}
          </text>
        </g>
      ))}

      {/* Bars */}
      {distribution.map((d, i) => {
        const x = padL + i * slot + (slot - barW) / 2;
        const y = yFor(d.count);
        const h = padT + plotH - y;
        return (
          <g key={d.key}>
            {d.count > 0 && (
              <rect x={x} y={y} width={barW} height={h} rx={6} fill={d.color} />
            )}
            {/* Count above the bar */}
            <text
              x={x + barW / 2}
              y={(d.count > 0 ? y : yFor(0)) - 8}
              textAnchor="middle"
              fontSize={12}
              fontWeight={600}
              fill="#e4e4e7"
            >
              {d.count}
            </text>
            {/* Category label */}
            <text
              x={x + barW / 2}
              y={H - padB + 20}
              textAnchor="middle"
              fontSize={11}
              fill="#a1a1aa"
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function EmptyState({
  hasDecks,
  onNewDeck,
}: {
  hasDecks: boolean;
  onNewDeck: () => void;
}) {
  return (
    <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-zinc-800 py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-800 bg-[#2e2e2e]">
        <Layers size={28} className="text-zinc-400" />
      </div>
      <h2 className="text-2xl font-semibold">
        {hasDecks ? "No cards to chart yet" : "Start your first deck"}
      </h2>
      <p className="max-w-sm text-zinc-400">
        {hasDecks
          ? "Add some cards and study a round — your confidence breakdown will appear here."
          : "Create a deck from the sidebar, add a few cards, and your progress graph shows up here."}
      </p>
      {!hasDecks && (
        <button
          onClick={onNewDeck}
          className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-sm font-medium text-black transition-colors hover:bg-gray-200"
        >
          <Plus size={16} />
          New deck
        </button>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="h-full w-full overflow-y-auto">
      <div className="mx-auto max-w-6xl px-6 py-10 md:px-10">
        <div className="h-10 w-64 animate-pulse rounded-md bg-[#2e2e2e]" />
        <div className="mt-3 h-5 w-80 max-w-full animate-pulse rounded-md bg-[#2e2e2e]" />
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl bg-[#2e2e2e]"
            />
          ))}
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-5">
          <div className="h-72 animate-pulse rounded-2xl bg-[#2e2e2e] lg:col-span-3" />
          <div className="h-72 animate-pulse rounded-2xl bg-[#2e2e2e] lg:col-span-2" />
        </div>
      </div>
    </div>
  );
}
