import { supabase } from "@/lib/supabaseClient";
import Deck from "@/model/deck";

export const deckService = {
  async getAllDecks(userId: string): Promise<Deck[]> {
    const { data, error } = await supabase
      .from("decks")
      .select("*")
      .eq("user_id", userId)
      .order("id", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getDeckById(id: string): Promise<Deck | null> {
    const { data, error } = await supabase
      .from("decks")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return data;
  },

  async createDeck(userId: string, title: string, description: string) {
    const { data, error } = await supabase
      .from("decks")
      .insert([{ user_id: userId, title, description }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};
