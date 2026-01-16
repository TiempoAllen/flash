"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export function useFlashcards(deckId: string) {
  const [loading, setLoading] = useState(false);
  const [flashcards, setFlashcards] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Fetch flashcards for a deck
  const fetchFlashcards = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("flashcards")
      .select("*")
      .eq("deck_id", deckId)
      .order("created_at", { ascending: true });

    if (error) setError(error.message);
    else setFlashcards(data || []);
    setLoading(false);
  };

  // ✅ Create multiple flashcards with user_id automatically added
  const createMultipleFlashcards = async (
    flashcards: { question: string; answer: string }[]
  ) => {
    if (!deckId) return;
    setLoading(true);
    setError(null);

    try {
      // Get the current logged-in user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("User not authenticated");

      // Filter out empty question-answer pairs
      const validCards = flashcards.filter(
        (card) => card.question.trim() && card.answer.trim()
      );

      if (validCards.length === 0) {
        setLoading(false);
        throw new Error("Please add at least one flashcard.");
      }

      // Insert flashcards with deck_id and user_id
      const { data, error } = await supabase.from("flashcards").insert(
        validCards.map((c) => ({
          ...c,
          deck_id: deckId,
          user_id: user.id, // ✅ Add user_id here
        }))
      );

      if (error) throw error;

      // Optionally refresh local state
      setFlashcards((prev) => [...prev, ...(data || [])]);
      return data;
    } catch (err: any) {
      setError(err.message || "Failed to create flashcards");
    } finally {
      setLoading(false);
    }
  };

  // Delete a flashcard
  const deleteFlashcard = async (id: string) => {
    setLoading(true);
    const { error } = await supabase.from("flashcards").delete().eq("id", id);
    if (error) setError(error.message);
    else setFlashcards((prev) => prev.filter((f) => f.id !== id));
    setLoading(false);
  };

  return {
    flashcards,
    loading,
    error,
    fetchFlashcards,
    createMultipleFlashcards,
    deleteFlashcard,
  };
}
