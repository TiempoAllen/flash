"use client";

import { createContext, useContext } from "react";

type UserContextType = {
  userEmail: string | null;
};

const UserContext = createContext<UserContextType>({
  userEmail: null,
});

export const UserProvider = ({
  userEmail,
  children,
}: {
  userEmail: string | null;
  children: React.ReactNode;
}) => {
  return (
    <UserContext.Provider value={{ userEmail }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
