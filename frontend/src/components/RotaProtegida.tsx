import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { sessao } from "../services/api.ts";

export function RotaProtegida({ children }: { children: ReactNode }) {
  return sessao.token() ? children : <Navigate to="/login" replace />;
}
