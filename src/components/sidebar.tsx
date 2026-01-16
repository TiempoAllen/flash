import { CopyIcon, Library, Plus, Settings } from "lucide-react";
import Image from "next/image";
import { Avatar } from "./ui/avatar";
import { AvatarImage } from "@radix-ui/react-avatar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog, DialogTrigger } from "./ui/dialog";
import CreateDialog from "./CreateDialog";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface Deck {
  id: number;
  title: string;
  description: string;
  user_id: string;
}

const Sidebar: React.FC<{ userEmail: string | null }> = ({ userEmail }) => {
  const pathName = usePathname();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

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

  return (
    <div className="h-screen w-84 sticky p-4 border-r border-zinc-800 flex flex-col justify-between box-border">
      <div className="flex flex-col">
        <div className="flex justify-center items-center gap-2 mt-2 mb-8">
          <Image src="/flash.svg" alt="Flash Logo" width="32" height="32" />
          <h1 className="text-3xl font-bold leading-tracking tracking-tighter">
            Flash
          </h1>
        </div>

        <div className="w-full">
          <div className={"px-3 py-2 flex items-center justify-between w-full"}>
            <span className="flex items-center justify-start gap-2">
              <CopyIcon />
              <h2 className={"text-[#b4b4b4] text-lg font-normal"}>Decks</h2>
            </span>
            <Dialog>
              <DialogTrigger>
                <Plus className="cursor-pointer text-zinc-400 hover:text-white" />
              </DialogTrigger>
              <CreateDialog onDeckCreated={fetchDecks} />
            </Dialog>
          </div>
        </div>
        <div className="flex flex-col gap-2 mt-2 px-3">
          {loading ? (
            <p className="text-sm text-zinc-500">Loading decks...</p>
          ) : decks.length === 0 ? (
            <p className="text-sm text-zinc-500">No decks yet</p>
          ) : (
            decks.map((deck) => (
              <Link
                key={deck.id}
                href={`/dashboard/decks/${deck.id}`}
                className={`hover:bg-primary/90 px-3 py-2 rounded-lg group flex items-center justify-between w-full ${
                  pathName === `/dashboard/decks/${deck.id}`
                    ? "bg-primary/90"
                    : "bg-transparent"
                }`}
              >
                <span className="flex items-center justify-start gap-2">
                  <Library />
                  <h2
                    className={
                      "text-white text-lg font-normal group-hover:text-white"
                    }
                  >
                    {deck.title}
                  </h2>
                </span>
              </Link>
            ))
          )}
        </div>
      </div>

      <div className="flex items-center justify-between w-full bg-[#2e2e2e] py-2 px-4 rounded-lg">
        <div className="flex items-center justify-center gap-3">
          <Avatar className="rounded-full bg-gray-100 p-1">
            <AvatarImage
              src="/globe.svg"
              className="rounded-full object-cover"
            />
          </Avatar>

          <div className="flex flex-col items-start justify-center">
            <p className="text-sm text-zinc-400">User Name</p>
            <p className="text-xs text-zinc-500">{userEmail}</p>
          </div>
        </div>
        <Settings height={20} />
      </div>
    </div>
  );
};

export default Sidebar;
