import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { ChevronLeft, Settings } from "lucide-react";
import CircleProgress from "./circle-progress";
import { useStudySession } from "./study-session-context";
import React from "react";

type AppSidebarProps = {
  deckTitle: string | null;
};

export function AppSidebar({ deckTitle }: AppSidebarProps) {
  const { progress } = useStudySession();
  const { roundCards, currentIndex, ratings } = progress;

  return (
    <Sidebar className="p-3">
      <SidebarHeader className="flex flex-row justify-between items-center">
        <ChevronLeft className="w-6 h-6 text-foreground cursor-pointer" />
        <h2 className="px-2 text-sm font-semibold text-foreground">
          {deckTitle}
        </h2>
        <Settings className="w-6 h-6 text-foreground cursor-pointer" />
      </SidebarHeader>

      <SidebarContent className="mt-6">
        <ul className="flex flex-col items-center justify-center gap-8">
          {roundCards.map((roundCard, index) => (
            <CircleProgress
              key={roundCard.id}
              rating={ratings[roundCard.id] ?? null}
              isCurrent={index === currentIndex}
            />
          ))}
        </ul>
      </SidebarContent>
    </Sidebar>
  );
}
