"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { X } from "lucide-react";
import { useStudySession } from "@/components/study-session-context";

// Confidence scale (1–5): colour + what it means.
const RATINGS = [
  { value: 1, label: "No idea", color: "bg-red-500" },
  { value: 2, label: "Barely", color: "bg-orange-500" },
  { value: 3, label: "Getting there", color: "bg-yellow-400" },
  { value: 4, label: "Confident", color: "bg-blue-500" },
  { value: 5, label: "Nailed it", color: "bg-green-500" },
] as const;

const RATING_COLORS: Record<number, string> = {
  1: "bg-red-500",
  2: "bg-orange-500",
  3: "bg-yellow-400",
  4: "bg-blue-500",
  5: "bg-green-500",
};

export default function StudyPage() {
  const { id: deckId } = useParams();
  const router = useRouter();

  const [allCards, setAllCards] = useState<any[]>([]);
  const [roundCards, setRoundCards] = useState<any[]>([]);
  const [pendingCards, setPendingCards] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [round, setRound] = useState(1);
  const [finished, setFinished] = useState(false);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [showRoundComplete, setShowRoundComplete] = useState(false);
  // Ratings given to each card in the current round (card id -> rating).
  const [roundRatings, setRoundRatings] = useState<Record<number, number>>({});

  const { setProgress, setFinished: setSidebarFinished } = useStudySession();

  // Keep the sidebar's progress circles in sync with the current round.
  useEffect(() => {
    setProgress({ roundCards, currentIndex, ratings: roundRatings });
  }, [roundCards, currentIndex, roundRatings, setProgress]);

  // Let the layout know when the deck is fully mastered so it can hide the sidebar.
  useEffect(() => {
    setSidebarFinished(finished);
  }, [finished, setSidebarFinished]);

  /* Load cards — Brainscape-style Confidence-Based Repetition.
     No date scheduling: we pull every card and surface the weakest (lowest
     confidence) first. Cards already at confidence 5 are considered mastered
     and sit out until the whole deck is done. */
  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("flashcards")
        .select("*")
        .eq("deck_id", deckId)
        .order("confidence", { ascending: true, nullsFirst: true });

      const cards = data || [];
      const pending = cards.filter((c) => (c.confidence ?? 0) < 5);

      setAllCards(cards);
      setPendingCards(pending);
      setRoundCards(pending.slice(0, 5));
      if (cards.length > 0 && pending.length === 0) setFinished(true);
    };

    load();
  }, [deckId]);

  const card = roundCards[currentIndex];
  const remainingInRound = roundCards.length - currentIndex;

  function handleFlip() {
    setIsFlipped(!isFlipped);
  }

  async function handleRating(rating: number) {
    setSelectedRating(rating);
    setRoundRatings((prev) => ({ ...prev, [card.id]: rating }));

    // Persist the confidence so mastery accumulates across sessions.
    const confidence = rating;
    await supabase
      .from("flashcards")
      .update({ confidence, last_reviewed: new Date().toISOString() })
      .eq("id", card.id);

    // Reflect the new confidence locally (for mastery % and next-round ordering).
    setAllCards((prev) =>
      prev.map((c) => (c.id === card.id ? { ...c, confidence } : c)),
    );

    // A 5 retires the card for the whole session; anything lower keeps it in
    // the pool (with its updated confidence) so it resurfaces in a later round.
    let updatedPending: any[];
    if (rating === 5) {
      updatedPending = pendingCards.filter((c) => c.id !== card.id);
    } else {
      updatedPending = pendingCards.map((c) =>
        c.id === card.id ? { ...c, confidence } : c,
      );
    }
    setPendingCards(updatedPending);

    // Move inside the same round
    if (currentIndex + 1 < roundCards.length) {
      setCurrentIndex(currentIndex + 1);
      resetCardState();
      return;
    }

    // End of round reached
    setShowRoundComplete(true);

    setTimeout(() => {
      setShowRoundComplete(false);

      if (updatedPending.length === 0) {
        setFinished(true);
        return;
      }

      // Next round: weakest cards first, so low-confidence material comes back
      // sooner and more often — the heart of Confidence-Based Repetition.
      const nextRound = [...updatedPending]
        .sort((a, b) => (a.confidence ?? 0) - (b.confidence ?? 0))
        .slice(0, 5);

      setRound((r) => r + 1);
      setRoundCards(nextRound);
      setCurrentIndex(0);
      setRoundRatings({});
      resetCardState();
    }, 1200);
  }

  // Deck mastery: average of each card's (confidence − 1) / 4, as a percentage.
  const masteryPct =
    allCards.length === 0
      ? 0
      : Math.round(
          (allCards.reduce((sum, c) => {
            const conf = c.confidence ?? 0;
            return sum + (conf >= 1 ? (Math.min(conf, 5) - 1) / 4 : 0);
          }, 0) /
            allCards.length) *
            100,
        );

  function resetCardState() {
    setIsFlipped(false);
    setSelectedRating(null);
  }

  const [resetting, setResetting] = useState(false);

  /* Reset mastery: zero every card's confidence in the deck and start over.
     Wipes the Confidence-Based Repetition history so the whole deck is due again. */
  async function handleResetMastery() {
    setResetting(true);

    await supabase
      .from("flashcards")
      .update({ confidence: 0, last_reviewed: null })
      .eq("deck_id", deckId);

    // Rebuild the session from scratch with everything back at zero.
    const reset = allCards.map((c) => ({ ...c, confidence: 0 }));
    setAllCards(reset);
    setPendingCards(reset);
    setRoundCards(reset.slice(0, 5));
    setCurrentIndex(0);
    setRound(1);
    setRoundRatings({});
    resetCardState();
    setFinished(false);
    setShowRoundComplete(false);
    setResetting(false);
  }

  // Keyboard shortcuts: Space/Enter flips; 1–5 rate once the answer is shown.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finished || !card || showRoundComplete) return;
      if (!isFlipped) {
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          setIsFlipped(true);
        }
      } else {
        if (["1", "2", "3", "4", "5"].includes(e.key)) {
          e.preventDefault();
          handleRating(Number(e.key));
        } else if (e.code === "Space") {
          e.preventDefault();
          setIsFlipped(false);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFlipped, finished, showRoundComplete, card, currentIndex, roundCards, pendingCards]);

  if (finished)
    return (
      <div className="h-full w-full flex flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="text-6xl">🎉</div>
        <h1 className="text-3xl font-bold">Session complete!</h1>
        <p className="text-zinc-400">
          Every card reached full confidence. Deck mastery:{" "}
          <span className="font-semibold text-white">{masteryPct}%</span>
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleResetMastery}
            disabled={resetting}
            className="rounded-3xl bg-white px-6 py-2 font-medium text-black transition-colors hover:bg-gray-200 disabled:opacity-60"
          >
            {resetting ? "Resetting..." : "Reset mastery"}
          </button>
          <button
            onClick={() => router.push(`/dashboard/decks/${deckId}`)}
            className="rounded-3xl px-6 py-2 font-medium text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
          >
            Back to Deck
          </button>
          <button
            onClick={() => router.push("/dashboard")}
            className="rounded-3xl px-6 py-2 font-medium text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
          >
            Dashboard
          </button>
        </div>
      </div>
    );

  if (!card) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center gap-3 text-zinc-400">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-white" />
        <p>Loading next card...</p>
      </div>
    );
  }

  const stripColor = selectedRating ? RATING_COLORS[selectedRating] : "bg-zinc-600";

  return (
    <div className="h-full w-full overflow-y-auto">
      <div className="relative flex min-h-full flex-col items-center justify-center gap-6 p-6">
        {/* Exit */}
        <button
          onClick={() => router.push(`/dashboard/decks/${deckId}`)}
          aria-label="Exit session"
          title="Exit session"
          className="absolute top-4 right-4 rounded-lg p-2 text-zinc-400 transition-colors hover:bg-white/5 hover:text-white"
        >
          <X size={22} />
        </button>

        {/* Progress header */}
        <div className="w-full max-w-2xl">
          <div className="mb-1.5 flex items-center justify-between text-sm text-zinc-400">
            <span>
              Round {round} · {remainingInRound}/{roundCards.length} left
            </span>
            <span>Mastery {masteryPct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#2e2e2e]">
            <div
              className="h-full rounded-full bg-green-500 transition-all duration-500"
              style={{ width: `${masteryPct}%` }}
            />
          </div>
        </div>

        {/* Flashcard (click / Space to flip) */}
        <div className="w-full max-w-2xl">
          <div
            onClick={handleFlip}
            className="cursor-pointer [perspective:1400px]"
          >
            <div
              className={`relative h-[360px] w-full transition-transform duration-500 [transform-style:preserve-3d] sm:h-[420px] ${
                isFlipped ? "[transform:rotateY(180deg)]" : ""
              }`}
            >
              {/* Front — question */}
              <CardFace
                label="Question"
                content={card.question}
                stripColor={stripColor}
              />
              {/* Back — answer */}
              <CardFace
                label="Answer"
                content={card.answer}
                stripColor={stripColor}
                back
              />
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-zinc-500">
            {isFlipped
              ? "Press 1–5 to rate · Space to flip back"
              : "Click the card or press Space to reveal the answer"}
          </p>
        </div>

        {/* Controls */}
        {isFlipped ? (
          <div className="w-full max-w-2xl">
            <p className="mb-3 text-center text-sm text-zinc-400">
              How well did you know it?
            </p>
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {RATINGS.map((r) => (
                <button
                  key={r.value}
                  onClick={() => handleRating(r.value)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border bg-[#2e2e2e] py-3 transition-all hover:-translate-y-0.5 ${
                    selectedRating === r.value
                      ? "border-white"
                      : "border-zinc-800 hover:border-zinc-600"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white ${r.color}`}
                  >
                    {r.value}
                  </span>
                  <span className="text-[11px] leading-none text-zinc-400">
                    {r.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button
            onClick={handleFlip}
            className="rounded-3xl bg-white px-10 py-4 text-lg font-semibold text-black transition-colors hover:bg-gray-200"
          >
            Reveal answer
          </button>
        )}

        {/* Round-complete toast */}
        {showRoundComplete && (
          <div className="absolute bottom-8 rounded-xl bg-green-600 px-6 py-3 text-lg font-medium text-white shadow-lg animate-pulse">
            ✅ Round {round} completed!
          </div>
        )}
      </div>
    </div>
  );
}

function CardFace({
  label,
  content,
  stripColor,
  back = false,
}: {
  label: string;
  content: string;
  stripColor: string;
  back?: boolean;
}) {
  return (
    <div
      className={`absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#2e2e2e] p-8 shadow-lg [backface-visibility:hidden] ${
        back ? "[transform:rotateY(180deg)]" : ""
      }`}
    >
      <div
        className={`absolute left-0 top-0 h-1.5 w-full transition-colors ${stripColor}`}
      />
      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
        {label}
      </span>
      <div className="flex flex-1 items-center justify-center text-center">
        <p className="text-2xl font-medium text-white sm:text-3xl">{content}</p>
      </div>
    </div>
  );
}
