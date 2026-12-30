import type { Metadata } from "next";
import { Comecar } from "./comecar";

export const metadata: Metadata = {
  title: "Começar — Despensa",
};

export default function Page() {
  return <Comecar />;
}
