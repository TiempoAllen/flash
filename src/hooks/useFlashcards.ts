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

  //Create multiple flashcards with user_id automatically added
  const createMultipleFlashcards = async (
    flashcards: { question: string; answer: string }[],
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
        (card) => card.question.trim() && card.answer.trim(),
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
          user_id: user.id,
        })),
      );

      if (error) throw error;

      // Optionally refresh local state
      setFlashcards((prev) => [...prev, ...(data || [])]);
      return data;
    } catch (err: any) {
      setError(err.message || "Failed to create flashcards");
      throw err; // let the caller show feedback / keep the form intact
    } finally {
      setLoading(false);
    }
  };

  const updateFlashcard = async (
    id: string,
    updates: { question?: string; answer?: string },
  ) => {
    setError(null);

    try {
      const { data, error } = await supabase
        .from("flashcards")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;

      // Update local state immediately
      setFlashcards((prev) =>
        prev.map((card) => (card.id === id ? data : card)),
      );

      return data;
    } catch (err: any) {
      setError(err.message || "Failed to update flashcard");
    } finally {
      setLoading(false);
    }
  };

  // Delete a flashcard
  const deleteFlashcard = async (id: string) => {
    setError(null);

    try {
      const { data, error } = await supabase
        .from("flashcards")
        .delete()
        .eq("id", id)
        .select();

      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error("Delete failed: permission denied.");
      }

      setFlashcards((prev) => prev.filter((f) => f.id !== id));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    flashcards,
    loading,
    error,
    fetchFlashcards,
    createMultipleFlashcards,
    deleteFlashcard,
    updateFlashcard,
  };
}
