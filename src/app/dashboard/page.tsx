"use client";

import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useUser } from "@/context/UserContext";

export default function DashboardPage() {
  const router = useRouter();
  const { userEmail } = useUser();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="flex flex-col justify-center items-center h-screen w-full">
      <h1 className="text-2xl">Welcome, {userEmail}</h1>
      <Button onClick={handleLogout}>Logout</Button>
    </div>
  );
}
