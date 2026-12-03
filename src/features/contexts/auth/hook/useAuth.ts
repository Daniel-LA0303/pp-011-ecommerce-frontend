import { useContext } from "react";
import { AuthContext } from "../AuthContext";

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth should be used i aut context');
  return ctx;
}