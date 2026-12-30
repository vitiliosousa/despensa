"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Barra } from "./barra";

/** Os ecrãs de entrada não têm navegação: ainda não se está dentro da app. */
const semNavegacao = ["/entrar", "/comecar"];

export function Conteudo({ children }: { children: ReactNode }) {
  const solto = semNavegacao.includes(usePathname());
  return (
    <>
      <main className={solto ? "flex-1" : "flex-1 lg:pl-60"}>{children}</main>
      {!solto && <Barra />}
    </>
  );
}
