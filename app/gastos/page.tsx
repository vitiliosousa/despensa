import type { Metadata } from "next";
import { Gastos } from "./gastos";

export const metadata: Metadata = {
  title: "Gastos — Despensa",
};

export default function Page() {
  return <Gastos />;
}
