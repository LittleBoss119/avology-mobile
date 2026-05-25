import { useContext } from "react";

import { AuthContext } from "./AuthProvider";

export function useSession() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useSession harus dipakai di dalam AuthProvider.");
  }

  return context;
}
