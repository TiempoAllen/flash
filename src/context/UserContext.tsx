"use client";

import { createContext, useContext } from "react";

type UserContextType = {
  userEmail: string | null;
  fullName: string | null;
};

const UserContext = createContext<UserContextType>({
  userEmail: null,
  fullName: null,
});

export const UserProvider = ({
  userEmail,
  fullName,
  children,
}: {
  userEmail: string | null;
  fullName: string | null;
  children: React.ReactNode;
}) => {
  return (
    <UserContext.Provider value={{ userEmail, fullName }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
