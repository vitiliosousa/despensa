import type { Metadata } from "next";
import { Compras } from "./compras";

export const metadata: Metadata = {
  title: "Compras — Despensa",
};

export default function Page() {
  return <Compras />;
}
