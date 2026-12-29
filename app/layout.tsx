import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { Barra } from "./barra";
import { EstadoDespensa } from "./estado";
import "./globals.css";

const titulo = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const texto = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hoje — Despensa",
  description: "O que há em casa, o que está a acabar e o que comprar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt" className={`${titulo.variable} ${texto.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <EstadoDespensa>
          <main className="flex-1 lg:pl-60">{children}</main>
          <Barra />
        </EstadoDespensa>
      </body>
    </html>
  );
}