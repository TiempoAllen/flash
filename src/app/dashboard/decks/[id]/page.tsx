"use client";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDeck } from "@/hooks/useDeck";
import { useFlashcards } from "@/hooks/useFlashcards";
import {
  Calendar,
  Ellipsis,
  Layers,
  Library,
  Pencil,
  Play,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useEffect, useState } from "react";

// Confidence levels (1–5) → colour + label, matching the study page's rating scale.
const RATING_META: Record<number, { color: string; label: string }> = {
  1: { color: "bg-red-500", label: "Just started" },
  2: { color: "bg-orange-500", label: "Learning" },
  3: { color: "bg-yellow-400", label: "Familiar" },
  4: { color: "bg-blue-500", label: "Confident" },
  5: { color: "bg-green-500", label: "Mastered" },
};

const DeckPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const { deck, loading: deckLoading } = useDeck(id as string);
  const {
    flashcards,
    loading: flashcardsLoading,
    fetchFlashcards,
    updateFlashcard,
    deleteFlashcard,
  } = useFlashcards(id as string);
  const [editing, setEditing] = useState<{
    cardId: string | null;
    field: "question" | "answer" | null;
  }>({ cardId: null, field: null });
  const [draftValue, setDraftValue] = useState("");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [query, setQuery] = useState("");

  const startEditing = (
    cardId: string,
    field: "question" | "answer",
    value: string,
  ) => {
    setEditing({ cardId, field });
    setDraftValue(value);
  };

  const stopEditing = async (cardId: string) => {
    if (!editing.field) return;

    await updateFlashcard(cardId, {
      [editing.field]: draftValue,
    });

    setLastSavedAt(new Date());

    setEditing({ cardId: null, field: null });
  };

  const handleDelete = async (cardId: string) => {
    const confirmed = confirm(
      "Are you sure you want to delete this flashcard?",
    );
    if (!confirmed) return;

    await deleteFlashcard(cardId);

    toast.success("Card deleted");
  };

  useEffect(() => {
    if (id) {
      fetchFlashcards();
    }
  }, [id]);

  if (deckLoading || flashcardsLoading) return <DeckPageSkeleton />;
  if (!deck)
    return (
      <div className="h-full w-full flex items-center justify-center">
        <p className="text-zinc-400">Deck not found.</p>
      </div>
    );

  // Deck mastery: average of each card's (confidence − 1) / 4, as a percentage.
  const masteryPct =
    flashcards.length === 0
      ? 0
      : Math.round(
          (flashcards.reduce((sum, c) => {
            const conf = c.confidence ?? 0;
            return sum + (conf >= 1 ? (Math.min(conf, 5) - 1) / 4 : 0);
          }, 0) /
            flashcards.length) *
            100,
        );
  const masteredCount = flashcards.filter((c) => c.confidence === 5).length;

  const q = query.trim().toLowerCase();
  const filteredCards = q
    ? flashcards.filter(
        (c) =>
          (c.question ?? "").toLowerCase().includes(q) ||
          (c.answer ?? "").toLowerCase().includes(q),
      )
    : flashcards;

  const createdLabel = deck.created_at
    ? new Date(deck.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div className="h-full w-full overflow-y-auto">
      <div className="max-w-6xl mx-auto px-6 py-10 md:px-10">
        {/* Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-zinc-800 bg-[#2e2e2e]">
              <Library size={40} className="text-white" />
            </div>
            <div className="flex flex-col items-start">
              <div className="flex gap-3 items-center">
                <h1 className="text-4xl font-bold">{deck.title}</h1>
                <Pencil
                  size={18}
                  className="text-[#b4b4b4] cursor-pointer hover:text-white transition-colors"
                />
                <Ellipsis className="text-[#b4b4b4] cursor-pointer hover:text-white transition-colors" />
              </div>
              <div className="flex gap-3 items-center group mt-1">
                <p className="text-lg text-zinc-400">
                  {deck.description || "No description yet"}
                </p>
                <Pencil
                  className="text-[#b4b4b4] opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:cursor-pointer hover:text-white"
                  size={16}
                />
              </div>

              {/* Meta chips */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-[#2e2e2e] px-3 py-1 text-sm text-zinc-300">
                  <Layers size={14} className="text-zinc-400" />
                  {flashcards.length} card{flashcards.length === 1 ? "" : "s"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-[#2e2e2e] px-3 py-1 text-sm text-zinc-300">
                  <Sparkles size={14} className="text-zinc-400" />
                  {masteredCount} mastered
                </span>
                {createdLabel && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-[#2e2e2e] px-3 py-1 text-sm text-zinc-300">
                    <Calendar size={14} className="text-zinc-400" />
                    {createdLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:justify-end">
            {lastSavedAt && (
              <span className="text-sm text-zinc-400 select-none mr-2">
                Saved at{" "}
                {lastSavedAt.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </span>
            )}

            <Button
              className="!px-8 text-xl bg-white text-black hover:bg-gray-200 rounded-3xl flex items-center gap-2"
              onClick={() => router.push(`/dashboard/decks/${id}/edit`)}
            >
              <span>Add</span>
              <Plus />
            </Button>
            <Button
              disabled={flashcards.length === 0}
              title={
                flashcards.length === 0
                  ? "Add cards before studying"
                  : "Start studying"
              }
              className="!px-8 text-xl bg-[#2e2e2e] text-white hover:bg-gray-700 rounded-3xl flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#2e2e2e]"
              onClick={() => router.push(`/study/${id}`)}
            >
              <span>Study</span>
              <Play />
            </Button>
          </div>
        </div>

        {/* Mastery bar */}
        {flashcards.length > 0 && (
          <div className="mt-8 rounded-xl border border-zinc-800 bg-[#2e2e2e] p-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-zinc-300">Deck mastery</span>
              <span className="font-semibold text-white">{masteryPct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-700/60">
              <div
                className="h-full rounded-full bg-green-500 transition-all duration-700"
                style={{ width: `${masteryPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Tabs */}
        <Tabs defaultValue="cards" className="w-full mt-8">
          <TabsList className="bg-transparent border-b border-zinc-800 w-full rounded-none justify-start">
            <TabsTrigger value="cards" className="text-xl w-fit">
              Cards
            </TabsTrigger>
            <TabsTrigger value="about" className="text-xl w-fit">
              About
            </TabsTrigger>
          </TabsList>

          <TabsContent value="cards" className="w-full mt-6">
            {flashcards.length > 0 ? (
              <>
                {/* Toolbar */}
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative w-full sm:max-w-xs">
                    <Search
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                    />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search cards..."
                      className="w-full rounded-full border border-zinc-800 bg-[#2e2e2e] py-2 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none transition-colors"
                    />
                  </div>
                  <p className="text-sm text-zinc-500">
                    Double-click a field to edit
                  </p>
                </div>

                {filteredCards.length === 0 ? (
                  <div className="flex flex-col items-center gap-1 py-16 text-center">
                    <p className="text-lg text-zinc-300">No matching cards</p>
                    <p className="text-sm text-zinc-500">
                      Try a different search term.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {filteredCards.map((card) => {
                      const number = flashcards.indexOf(card) + 1;
                      const meta = card.confidence
                        ? RATING_META[card.confidence]
                        : null;
                      return (
                        <div
                          key={card.id}
                          className="group rounded-xl border border-zinc-800 bg-[#2e2e2e] p-4 transition-colors hover:border-zinc-600"
                        >
                          <div className="mb-3 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <span className="flex h-7 min-w-7 items-center justify-center rounded-md bg-black/30 px-2 text-sm font-semibold text-zinc-300">
                                {number}
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
                                <span
                                  className={`h-2.5 w-2.5 rounded-full ${
                                    meta ? meta.color : "bg-zinc-600"
                                  }`}
                                  title={
                                    meta
                                      ? `Confidence ${card.confidence}/5`
                                      : "Not studied yet"
                                  }
                                />
                                {meta ? meta.label : "Not studied"}
                              </span>
                            </div>
                            <button
                              onClick={() => handleDelete(card.id)}
                              aria-label="Delete card"
                              className="rounded-md p-1 text-zinc-500 opacity-0 transition-all duration-200 hover:bg-white/5 hover:text-white group-hover:opacity-100"
                            >
                              <X size={18} />
                            </button>
                          </div>

                          <div className="grid gap-3 md:grid-cols-2">
                            <CardField
                              label="Question"
                              value={card.question}
                              isEditing={
                                editing.cardId === card.id &&
                                editing.field === "question"
                              }
                              draftValue={draftValue}
                              onStart={() =>
                                startEditing(card.id, "question", card.question)
                              }
                              onChange={setDraftValue}
                              onBlur={() => stopEditing(card.id)}
                            />
                            <CardField
                              label="Answer"
                              value={card.answer}
                              isEditing={
                                editing.cardId === card.id &&
                                editing.field === "answer"
                              }
                              draftValue={draftValue}
                              onStart={() =>
                                startEditing(card.id, "answer", card.answer)
                              }
                              onChange={setDraftValue}
                              onBlur={() => stopEditing(card.id)}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-zinc-800 py-20 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-800 bg-[#2e2e2e]">
                  <Layers size={28} className="text-zinc-400" />
                </div>
                <h1 className="text-3xl font-semibold">Nothing here yet</h1>
                <p className="text-lg text-zinc-400">
                  Add your first cards to start studying.
                </p>
                <Button
                  className="mt-2 bg-white text-black text-lg hover:bg-gray-200 rounded-3xl"
                  onClick={() => router.push(`/dashboard/decks/${id}/edit`)}
                >
                  Add Cards
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="about" className="mt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoRow label="Title" value={deck.title} />
              <InfoRow
                label="Description"
                value={deck.description || "—"}
              />
              <InfoRow label="Total cards" value={`${flashcards.length}`} />
              <InfoRow
                label="Mastered"
                value={`${masteredCount} of ${flashcards.length}`}
              />
              <InfoRow label="Deck mastery" value={`${masteryPct}%`} />
              {createdLabel && (
                <InfoRow label="Created" value={createdLabel} />
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

type CardFieldProps = {
  label: string;
  value: string;
  isEditing: boolean;
  draftValue: string;
  onStart: () => void;
  onChange: (value: string) => void;
  onBlur: () => void;
};

function CardField({
  label,
  value,
  isEditing,
  draftValue,
  onStart,
  onChange,
  onBlur,
}: CardFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
        {label}
      </span>
      <textarea
        value={isEditing ? draftValue : value}
        readOnly={!isEditing}
        onDoubleClick={onStart}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={label}
        className={`min-h-[80px] w-full resize-none rounded-lg border bg-[#242424] p-3 text-sm text-white transition-all duration-200 focus:outline-none ${
          isEditing
            ? "border-white"
            : "cursor-pointer border-zinc-700 hover:border-zinc-500"
        }`}
      />
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-[#2e2e2e] p-4">
      <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
        {label}
      </p>
      <p className="mt-1 text-base text-white break-words">{value}</p>
    </div>
  );
}

function DeckPageSkeleton() {
  return (
    <div className="h-full w-full overflow-y-auto">
      <div className="max-w-6xl mx-auto px-6 py-10 md:px-10">
        <div className="flex items-start gap-4">
          <div className="h-20 w-20 shrink-0 animate-pulse rounded-2xl bg-[#2e2e2e]" />
          <div className="flex w-full flex-col gap-3">
            <div className="h-9 w-64 animate-pulse rounded-md bg-[#2e2e2e]" />
            <div className="h-5 w-96 max-w-full animate-pulse rounded-md bg-[#2e2e2e]" />
            <div className="mt-2 h-7 w-52 animate-pulse rounded-full bg-[#2e2e2e]" />
          </div>
        </div>
        <div className="mt-8 h-16 w-full animate-pulse rounded-xl bg-[#2e2e2e]" />
        <div className="mt-8 flex flex-col gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 w-full animate-pulse rounded-xl bg-[#2e2e2e]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default DeckPage;
