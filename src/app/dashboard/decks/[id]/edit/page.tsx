"use client";
import { useDeck } from "@/hooks/useDeck";
import { useFlashcards } from "@/hooks/useFlashcards";
import { ArrowLeft, Plus, Save } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import CreateArea from "@/components/CreateArea";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const EditCards = () => {
  const { id } = useParams();
  const router = useRouter();
  const { deck, loading } = useDeck(id as string);
  const { createMultipleFlashcards, loading: saving } = useFlashcards(
    id as string
  );

  // store flashcards as an array of objects
  const [flashcards, setFlashcards] = useState([{ question: "", answer: "" }]);

  const addArea = () => {
    setFlashcards((prev) => [...prev, { question: "", answer: "" }]);
  };

  const removeArea = (index: number) => {
    setFlashcards((prev) => prev.filter((_, i) => i !== index));
  };

  const handleChange = (
    index: number,
    field: "question" | "answer",
    value: string
  ) => {
    setFlashcards((prev) => {
      const updated = [...prev];
      updated[index][field] = value;
      return updated;
    });
  };

  const validCount = flashcards.filter(
    (c) => c.question.trim() && c.answer.trim()
  ).length;

  const handleSave = async () => {
    if (validCount === 0) {
      toast.error("Add a question and answer to at least one card.");
      return;
    }

    try {
      await createMultipleFlashcards(flashcards);
      toast.success(
        `Saved ${validCount} card${validCount === 1 ? "" : "s"}.`
      );
      setFlashcards([{ question: "", answer: "" }]); // reset form
    } catch {
      toast.error("Failed to save flashcards.");
    }
  };

  if (loading)
    return (
      <div className="h-full w-full flex items-center justify-center">
        <p className="text-zinc-400">Loading deck...</p>
      </div>
    );
  if (!deck)
    return (
      <div className="h-full w-full flex items-center justify-center">
        <p className="text-zinc-400">Deck not found.</p>
      </div>
    );

  return (
    <div className="relative h-full w-full overflow-y-auto">
      <div className="max-w-4xl mx-auto px-6 pt-8 pb-32 md:px-10">
        {/* Header */}
        <div className="flex items-start gap-3">
          <button
            onClick={() => router.back()}
            aria-label="Go back"
            className="mt-1 rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft size={26} />
          </button>
          <div className="flex flex-col items-start">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Adding cards to
            </p>
            <h1 className="text-3xl font-bold">{deck.title}</h1>
            {deck.description && (
              <p className="mt-1 text-md text-zinc-400">{deck.description}</p>
            )}
          </div>
        </div>

        {/* Section heading */}
        <div className="mt-8 flex items-center justify-between border-b border-zinc-800 pb-3">
          <h2 className="text-xl font-semibold">New cards</h2>
          <span className="rounded-full border border-zinc-800 bg-[#2e2e2e] px-3 py-1 text-sm text-zinc-300">
            {validCount} of {flashcards.length} ready
          </span>
        </div>

        {/* Cards */}
        <div className="mt-6 flex flex-col gap-4">
          {flashcards.map((card, index) => (
            <CreateArea
              key={index}
              index={index}
              question={card.question}
              answer={card.answer}
              onChange={handleChange}
              onRemove={() => removeArea(index)}
            />
          ))}

          <button
            type="button"
            onClick={addArea}
            className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-700 py-4 text-zinc-400 transition-colors hover:border-zinc-500 hover:text-white"
          >
            <Plus size={18} />
            Add another card
          </button>
        </div>
      </div>

      {/* Sticky action bar */}
      <div className="sticky bottom-0 border-t border-zinc-800 bg-background">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4 md:px-10">
          <p className="text-sm text-zinc-400">
            {validCount === 0
              ? "Fill in at least one card to save"
              : `${validCount} card${validCount === 1 ? "" : "s"} ready to save`}
          </p>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={() => router.back()}
              className="text-zinc-300 hover:bg-white/5 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || validCount === 0}
              className="flex items-center gap-2 rounded-3xl bg-white px-6 text-black hover:bg-gray-200 disabled:opacity-40 disabled:hover:bg-white"
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save All"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditCards;
