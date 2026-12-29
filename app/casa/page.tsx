import type { Metadata } from "next";
import { Casa } from "./casa";

export const metadata: Metadata = {
  title: "A minha casa — Despensa",
};

export default function Page() {
  return <Casa />;
}
