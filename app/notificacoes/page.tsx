import type { Metadata } from "next";
import { Notificacoes } from "./notificacoes";

export const metadata: Metadata = {
  title: "Notificações — Despensa",
};

export default function Page() {
  return <Notificacoes />;
}
