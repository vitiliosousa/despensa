import type { Metadata } from "next";
import { Despensa } from "./despensa";

export const metadata: Metadata = {
  title: "Despensa — o que há em casa",
};

export default function Page() {
  return <Despensa />;
}
