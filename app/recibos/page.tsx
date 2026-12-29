import type { Metadata } from "next";
import { Recibos } from "./recibos";

export const metadata: Metadata = {
  title: "Recibos — Despensa",
};

export default function Page() {
  return <Recibos />;
}
