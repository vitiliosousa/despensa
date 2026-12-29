"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Icone } from "./ui";

/** Painel que sobe de baixo no telemóvel e fica ao centro no computador. */
export function Folha({ titulo, aoFechar, children }: { titulo: string; aoFechar: () => void; children: ReactNode }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const id = useId();

  useLayoutEffect(() => {
    if (!dialogo.current?.open) dialogo.current?.showModal();
  }, []);

  return (
    <dialog ref={dialogo} onClose={aoFechar} aria-labelledby={id} className="mx-auto mb-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-[28px] bg-white p-5 text-tinta backdrop:bg-tinta/50 sm:my-auto sm:max-w-md sm:rounded-[28px]">
      <div className="flex items-center justify-between gap-3">
        <h2 id={id} className="font-titulo text-2xl font-bold">
          {titulo}
        </h2>
        <button type="button" onClick={aoFechar} aria-label="Fechar" className="grid size-11 shrink-0 place-items-center rounded-full bg-fundo">
          <Icone icon={Cancel01Icon} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
