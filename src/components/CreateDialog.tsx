"use client";

import React, { useState } from "react";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

interface CreateDialogProps {
  onDeckCreated: () => void;
}

const CreateDialog: React.FC<CreateDialogProps> = ({ onDeckCreated }) => {
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (!user) {
      setErrorMessage("User not authenticated.");
      setLoading(false);
      return;
    }

    const { error } = await supabase.from("decks").insert([
      {
        title: title.trim(),
        description: description.trim() || null,
        user_id: user.id,
      },
    ]);

    if (error) {
      console.error(error);
      setErrorMessage("Failed to create deck. Please try again.");
    } else {
      onDeckCreated();
      setTitle("");
      setDescription("");
      router.refresh();
      const dialog = document.querySelector(
        '[data-state="open"]'
      ) as HTMLElement;
      if (dialog) dialog.click();
    }

    setLoading(false);
  };
  return (
    <DialogContent className="border border-zinc-800 p-8">
      <DialogHeader>
        <DialogTitle className="text-2xl">Create a new deck</DialogTitle>
        <DialogDescription>
          Decks help you organize your flashcards into different categories.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
        <Input
          type="text"
          placeholder="Deck Name"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border border-zinc-800"
        />
        <Textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded border border-zinc-800 mb-4"
        />

        {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}

        <Button
          type="submit"
          disabled={loading}
          className="bg-white text-black hover:bg-gray-200"
        >
          {loading ? "Creating..." : "Create Deck"}
        </Button>
      </form>
    </DialogContent>
  );
};

export default CreateDialog;
