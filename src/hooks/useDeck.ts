"use client";

import { useEffect, useState } from "react";
import Deck from "@/model/deck";
import { deckService } from "@/services/deckService";

export function useDeck(id: string | undefined) {
  const [deck, setDeck] = useState<Deck | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetch = async () => {
      try {
        setLoading(true);
        const data = await deckService.getDeckById(id);
        setDeck(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  return { deck, loading, error };
}
