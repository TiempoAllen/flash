"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useFlashcards } from "@/hooks/useFlashcards";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";

export default function StudyPage() {
  const { id: deckId } = useParams();
  const router = useRouter();
  const { flashcards, fetchFlashcards } = useFlashcards(deckId as string);

  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionCards, setSessionCards] = useState<any[]>([]);
  const [finished, setFinished] = useState(false);

  // Fetch only due cards
  useEffect(() => {
    const load = async () => {
      const today = new Date().toISOString().split("T")[0];

      const { data } = await supabase
        .from("flashcards")
        .select("*")
        .eq("deck_id", deckId)
        .lte("due_date", today)
        .order("due_date", { ascending: true });

      setSessionCards(data || []);
    };

    load();
  }, [deckId]);

  // No cards due
  if (sessionCards.length === 0)
    return (
      <div className="h-full flex flex-col justify-center items-center">
        <h1 className="text-4xl mb-4">🎉 You're all caught up!</h1>
        <p className="text-lg text-zinc-400 mb-6">
          No cards are due for review today.
        </p>
        <Button onClick={() => router.push(`/dashboard/decks/${deckId}`)}>
          Back to Deck
        </Button>
      </div>
    );

  const card = sessionCards[currentCardIndex];

  function handleFlip() {
    setIsFlipped(!isFlipped);
  }

  // SRS update
  function calculateSRS(
    card: { ease_factor: any; interval_days: any; repetitions: any },
    rating: number
  ) {
    let { ease_factor, interval_days, repetitions } = card;

    if (rating < 3) {
      repetitions = 0;
      interval_days = 1;
    } else {
      repetitions += 1;

      if (repetitions === 1) interval_days = 1;
      else if (repetitions === 2) interval_days = 6;
      else interval_days = Math.round(interval_days * ease_factor);
    }

    ease_factor =
      ease_factor + (0.1 - (5 - rating) * (0.08 + (5 - rating) * 0.02));

    if (ease_factor < 1.3) ease_factor = 1.3;

    const due_date = new Date();
    due_date.setDate(due_date.getDate() + interval_days);

    return {
      ease_factor,
      interval_days,
      repetitions,
      due_date: due_date.toISOString().split("T")[0],
    };
  }

  async function handleRating(rating: number) {
    const updated = calculateSRS(card, rating);

    // Save update to Supabase
    await supabase.from("flashcards").update(updated).eq("id", card.id);

    // Move to next card
    if (currentCardIndex + 1 < sessionCards.length) {
      setCurrentCardIndex(currentCardIndex + 1);
      setIsFlipped(false);
    } else {
      setFinished(true);
    }
  }

  if (finished)
    return (
      <div className="h-full flex flex-col justify-center items-center">
        <h1 className="text-4xl mb-4">🎉 Session Completed!</h1>
        <p className="text-lg text-zinc-400 mb-6">
          You've reviewed all due cards.
        </p>
        <Button onClick={() => router.push(`/dashboard/decks/${deckId}`)}>
          Back to Deck
        </Button>
      </div>
    );

  return (
    <div className="h-full flex flex-col items-center justify-center p-6">
      <p className="text-zinc-400 mb-2">
        Card {currentCardIndex + 1} of {sessionCards.length}
      </p>

      {/* Flashcard */}
      <button
        type="button"
        onClick={handleFlip}
        aria-label={isFlipped ? "Show question" : "Show answer"}
        className="w-[600px] h-[300px] bg-[#2e2e2e] rounded-2xl shadow-md flex items-center justify-center text-3xl cursor-pointer p-10 transition-all hover:bg-[#3a3a3a]"
      >
        {isFlipped ? card.answer : card.question}
      </button>

      {isFlipped && (
        <div className="mt-6 text-center">
          <p className="text-xl mb-4">How well do you know this?</p>

          <div className="flex gap-4">
            {[1, 2, 3, 4, 5].map((rating) => (
              <Button
                key={rating}
                variant="secondary"
                onClick={() => handleRating(rating)}
              >
                {rating}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
