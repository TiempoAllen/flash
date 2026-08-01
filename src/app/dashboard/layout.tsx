"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Sidebar from "@/components/sidebar";
import { UserProvider } from "@/context/UserContext";
import { Toaster } from "sonner";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [fullName, setFullName] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        router.push("/login");
        return;
      }
      setUserEmail(data.user.email ?? null);
      // Google accounts expose the name as `full_name` (and `name`);
      // email/password sign-ups store it as `full_name` too.
      const meta = data.user.user_metadata ?? {};
      setFullName(meta.full_name ?? meta.name ?? null);
    };
    fetchUser();
  }, [router]);

  if (userEmail === null) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <UserProvider userEmail={userEmail} fullName={fullName}>
      <div className="flex">
        <Sidebar userEmail={userEmail} fullName={fullName} />
        <div className="flex flex-col justify-center items-center h-screen w-full">
          {children}
          <Toaster richColors position="top-right" />
        </div>
      </div>
    </UserProvider>
  );
}
