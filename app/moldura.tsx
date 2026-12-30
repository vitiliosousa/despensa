import Image from "next/image";
import type { ReactNode } from "react";
import logo from "./icon.svg";

/** Base dos ecrãs de entrada: logo, título e uma coluna estreita ao centro. */
export function Moldura({ titulo, texto, children }: { titulo: string; texto: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-10">
      <Image src={logo} alt="Despensa" width={64} height={64} loading="eager" />
      <h1 className="mt-5 font-titulo text-[2rem] font-bold leading-tight">{titulo}</h1>
      <p className="mt-1 text-cinza">{texto}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}
