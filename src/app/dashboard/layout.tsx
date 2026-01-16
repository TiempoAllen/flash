"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Sidebar from "@/components/sidebar";
import { UserProvider } from "@/context/UserContext";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) router.push("/login");
      else setUserEmail(data.user.email ?? null);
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
    <UserProvider userEmail={userEmail}>
      <div className="flex">
        <Sidebar userEmail={userEmail} />
        <div className="flex flex-col justify-center items-center h-screen w-full">
          {children}
        </div>
      </div>
    </UserProvider>
  );
}
