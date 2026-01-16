"use client";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDeck } from "@/hooks/useDeck";
import { useFlashcards } from "@/hooks/useFlashcards";
import { Ellipsis, Library, Pencil, Play, Plus } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

const DeckPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const { deck, loading: deckLoading } = useDeck(id as string);
  const {
    flashcards,
    loading: flashcardsLoading,
    fetchFlashcards,
  } = useFlashcards(id as string);

  useEffect(() => {
    if (id) {
      fetchFlashcards();
    }
  }, [id]);

  if (deckLoading || flashcardsLoading)
    return <p className="p-4 text-zinc-400">Loading deck...</p>;
  if (!deck) return <p className="p-4 text-zinc-400">Deck not found.</p>;

  return (
    <div className="h-full w-full p-10">
      <div className="flex items-center justify-between">
        <div className="flex items-start gap-4">
          <Library size={72} />
          <div className="flex flex-col items-start">
            <div className="flex gap-4 items-center">
              <h1 className="text-4xl font-bold mb-2">{deck.title}</h1>
              <Pencil className="text-[#b4b4b4] cursor-pointer" />
              <Ellipsis className="text-[#b4b4b4] cursor-pointer" />
            </div>
            <div className="flex gap-4 items-center group">
              <p className="text-lg text-zinc-400">{deck.description}</p>
              <Pencil
                className="text-[#b4b4b4] opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:cursor-pointer"
                size={16}
              />
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center gap-2">
          <Button
            className="!px-8 text-xl bg-white text-black hover:bg-gray-200 rounded-3xl flex items-center gap-2"
            onClick={() => router.push(`/dashboard/decks/${id}/edit`)}
          >
            <span>Add</span>
            <Plus className="" />
          </Button>
          <Button
            className="!px-8 text-xl bg-[#2e2e2e] text-white hover:bg-gray-700 rounded-3xl flex items-center gap-2"
            onClick={() => router.push(`/study/${id}`)}
          >
            <span>Study</span>
            <Play className="" />
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="cards" className="w-full mt-8">
        <TabsList className="bg-transparent border-b border-zinc-800 w-full rounded-none">
          <TabsTrigger value="cards" className="text-xl w-fit">
            Cards
          </TabsTrigger>
          <TabsTrigger value="about" className="text-xl w-fit">
            About
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cards" className="w-full mt-8">
          {flashcards.length > 0 ? (
            <div className="flex flex-col gap-6">
              {flashcards.map((card, index) => (
                <div
                  key={card.id}
                  className="flex items-center justify-between gap-2 px-2 w-full group"
                >
                  <h1 className="text-3xl text-zinc-400">{index + 1}</h1>
                  <div className="flex gap-4 w-full ml-4">
                    <textarea
                      value={card.question}
                      readOnly
                      className="w-full bg-[#2e2e2e] border border-zinc-500 rounded-md p-4 resize-none focus:outline-none transition-all duration-200"
                      placeholder="Question"
                    ></textarea>
                    <textarea
                      value={card.answer}
                      readOnly
                      className="w-full bg-[#2e2e2e] border border-zinc-500 rounded-md p-4 resize-none focus:outline-none transition-all duration-200"
                      placeholder="Answer"
                    ></textarea>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <h1 className="text-4xl">Nothing here yet</h1>
              <p className="text-xl">Add your cards here.</p>
              <Button
                className="mt-4 bg-white text-black text-lg hover:bg-gray-200 rounded-3xl"
                onClick={() => router.push(`/dashboard/decks/${id}/edit`)}
              >
                Add Cards
              </Button>
            </div>
          )}
        </TabsContent>
        <TabsContent value="about">
          Learn more about this deck here.
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DeckPage;
