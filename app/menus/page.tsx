import type { Metadata } from "next";
import { Menus } from "./menus";

export const metadata: Metadata = {
  title: "Menus — Despensa",
};

export default function Page() {
  return <Menus />;
}
