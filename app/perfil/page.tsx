import type { Metadata } from "next";
import { Definicoes } from "./perfil";

export const metadata: Metadata = {
  title: "Perfil e definições — Despensa",
};

export default function Page() {
  return <Definicoes />;
}
