"use client";

import { AppSidebar } from "@/components/app-sidebar";
import {
  StudySessionProvider,
  useStudySession,
} from "@/components/study-session-context";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { supabase } from "@/lib/supabaseClient";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { id: deckId } = useParams();

  const [deckTitle, setDeckTitle] = useState<string | null>(null);

  /* Load deck title */
  useEffect(() => {
    const loadDeck = async () => {
      const { data } = await supabase
        .from("decks")
        .select("title")
        .eq("id", deckId)
        .single();

      setDeckTitle(data?.title ?? null);
    };

    loadDeck();
  }, [deckId]);
  return (
    <StudySessionProvider>
      <SidebarProvider>
        <StudyShell deckTitle={deckTitle}>{children}</StudyShell>
      </SidebarProvider>
    </StudySessionProvider>
  );
}

/* Inner shell that lives inside the providers so it can react to session state.
   Once the whole deck is mastered we hide the sidebar (and its trigger) — the
   progress circles have nothing left to track on the completion screen. */
function StudyShell({
  deckTitle,
  children,
}: {
  deckTitle: string | null;
  children: React.ReactNode;
}) {
  const { finished } = useStudySession();

  return (
    <>
      {!finished && <AppSidebar deckTitle={deckTitle} />}
      <main className="relative flex flex-col flex-1 w-full h-screen overflow-hidden">
        {!finished && (
          <div className="absolute top-4 left-4 z-10">
            <SidebarTrigger />
          </div>
        )}
        {children}
      </main>
    </>
  );
}
