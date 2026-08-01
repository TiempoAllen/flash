import { Layers, Library, LogOut, Plus, Settings } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Dialog, DialogTrigger } from "./ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import CreateDialog from "./CreateDialog";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { getDisplayName } from "@/lib/utils";

interface Deck {
  id: number;
  title: string;
  description: string;
  user_id: string;
}

const Sidebar: React.FC<{
  userEmail: string | null;
  fullName: string | null;
}> = ({ userEmail, fullName }) => {
  const pathName = usePathname();
  const router = useRouter();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const fetchDecks = async () => {
    setLoading(true);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      console.error("User not authenticated");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("decks")
      .select("*")
      .eq("user_id", user.id)
      .order("id", { ascending: true });

    if (error) {
      console.error("Error fetching decks:", error);
    } else {
      setDecks(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchDecks();
  }, []);

  const displayName = getDisplayName(fullName, userEmail, "User");
  const initial = (displayName[0] ?? "U").toUpperCase();

  return (
    <aside className="h-screen w-84 sticky top-0 p-3 border-r border-zinc-800 flex flex-col gap-4 box-border">
      {/* Brand */}
      <Link
        href="/dashboard"
        className="flex items-center justify-center gap-2 px-2 pt0 mt-2 cursor-pointer"
      >
        <Image src="/flash.svg" alt="Flash Logo" width="30" height="30" />
        <h1 className="text-2xl font-bold leading-none tracking-tighter">
          Flash
        </h1>
      </Link>

      {/* Decks */}
      <div className="flex flex-1 flex-col min-h-0">
        <div className="flex items-center justify-between px-2 py-2">
          <span className="flex items-center gap-2 text-[#b4b4b4]">
            <Layers size={18} />
            <h2 className="text-xs font-semibold uppercase tracking-wider">
              Decks
            </h2>
            {!loading && decks.length > 0 && (
              <span className="rounded-full bg-[#2e2e2e] px-1.5 text-xs font-medium text-zinc-300">
                {decks.length}
              </span>
            )}
          </span>
          <Dialog>
            <DialogTrigger
              title="New deck"
              aria-label="New deck"
              className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-white/5 hover:text-white cursor-pointer"
            >
              <Plus size={18} />
            </DialogTrigger>
            <CreateDialog onDeckCreated={fetchDecks} />
          </Dialog>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto min-h-0 px-1 pb-1">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-10 animate-pulse rounded-lg bg-[#2e2e2e]"
              />
            ))
          ) : decks.length === 0 ? (
            <div className="mt-2 flex flex-col items-center gap-3 rounded-xl border border-dashed border-zinc-800 px-4 py-8 text-center">
              <p className="text-sm text-zinc-400">No decks yet</p>
              <Dialog>
                <DialogTrigger className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-medium text-black transition-colors hover:bg-gray-200 cursor-pointer">
                  <Plus size={16} />
                  New deck
                </DialogTrigger>
                <CreateDialog onDeckCreated={fetchDecks} />
              </Dialog>
            </div>
          ) : (
            decks.map((deck) => {
              const active = pathName === `/dashboard/decks/${deck.id}`;
              return (
                <Link
                  key={deck.id}
                  href={`/dashboard/decks/${deck.id}`}
                  className={`group relative flex items-center gap-2.5 rounded-lg px-3 py-2 transition-colors ${
                    active
                      ? "bg-[#2e2e2e] text-white"
                      : "text-zinc-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-white" />
                  )}
                  <Library
                    size={20}
                    className={`shrink-0 transition-colors ${
                      active
                        ? "text-white"
                        : "text-zinc-400 group-hover:text-white"
                    }`}
                  />
                  <span className="truncate text-base font-normal">
                    {deck.title}
                  </span>
                </Link>
              );
            })
          )}
        </nav>
      </div>

      {/* User footer */}
      <div className="flex items-center justify-between gap-2 rounded-lg bg-[#2e2e2e] py-2 px-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-sm font-semibold text-black">
            {initial}
          </div>
          <div className="flex min-w-0 flex-col items-start">
            <p className="max-w-[150px] truncate text-sm text-white">
              {displayName}
            </p>
            <p className="max-w-[150px] truncate text-xs text-zinc-500">
              {userEmail}
            </p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            title="Settings"
            aria-label="Settings"
            className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <Settings size={18} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem variant="destructive" onClick={handleLogout}>
              <LogOut size={16} />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
};

export default Sidebar;
