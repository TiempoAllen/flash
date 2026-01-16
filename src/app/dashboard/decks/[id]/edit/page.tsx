"use client";
import { useDeck } from "@/hooks/useDeck";
import { useFlashcards } from "@/hooks/useFlashcards";
import { ArrowLeft, PlusCircle, Save } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CreateArea from "@/components/CreateArea";
import { useState } from "react";
import { Button } from "@/components/ui/button";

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

  const handleSave = async () => {
    try {
      await createMultipleFlashcards(flashcards);
      alert("Flashcards saved successfully!");
      setFlashcards([{ question: "", answer: "" }]); // reset form
    } catch (error) {
      alert("Failed to save flashcards.");
    }
  };

  if (loading) return <p className="p-4 text-zinc-400">Loading deck...</p>;
  if (!deck) return <p className="p-4 text-zinc-400">Deck not found.</p>;

  return (
    <div className="h-full w-full p-10">
      <div className="flex items-start gap-4">
        <ArrowLeft
          size={36}
          onClick={() => router.back()}
          className="text-zinc-400 cursor-pointer hover:text-white"
        />
        <div className="flex flex-col items-start">
          <h1 className="text-2xl font-bold mb-2">{deck.title}</h1>
          <p className="text-md text-zinc-400">{deck.description}</p>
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
          <div className="flex flex-col gap-4 w-full">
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

            <div className="flex items-center gap-4 mt-4">
              <PlusCircle
                className="cursor-pointer text-zinc-400 hover:text-white"
                onClick={addArea}
              />
              <Button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 bg-white text-black hover:bg-gray-200"
              >
                <Save size={18} />
                {saving ? "Saving..." : "Save All"}
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="about">
          Learn more about this deck here.
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EditCards;
