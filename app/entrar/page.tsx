import type { Metadata } from "next";
import { Entrar } from "./entrar";

export const metadata: Metadata = {
  title: "Entrar — Despensa",
};

export default function Page() {
  return <Entrar />;
}
