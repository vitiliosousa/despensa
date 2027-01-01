"use client";

import type { TipoAviso } from "../dados";
import { useDespensa } from "../estado";

const tipos: { id: TipoAviso; nome: string; texto: string }[] = [
  { id: "acabar", nome: "Produtos a acabar", texto: "Quando algo acaba ou está quase no fim." },
  { id: "validade", nome: "Validade", texto: "Antes de um produto passar do prazo." },
  { id: "refeicoes", nome: "Refeições", texto: "Quando falta algo para hoje ou amanhã." },
  { id: "orcamento", nome: "Orçamento", texto: "A partir de 80% do valor do mês." },
  { id: "familia", nome: "A família", texto: "O que os outros fazem na casa." },
];

/** Interruptores de cada tipo de notificação. */
export function OQueAvisar() {
  const { preferencias, definirPreferencias } = useDespensa();

  return (
    <ul className="mt-3 rounded-[28px] bg-white px-4">
      {tipos.map((t) => (
        <li key={t.id} className="border-t border-linha first:border-t-0">
          <label className="flex cursor-pointer items-center gap-3 py-3">
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{t.nome}</span>
              <span className="block text-sm text-cinza">{t.texto}</span>
            </span>
            <input type="checkbox" role="switch" checked={preferencias.avisos[t.id]} onChange={(e) => definirPreferencias({ ...preferencias, avisos: { ...preferencias.avisos, [t.id]: e.target.checked } })} className="size-6 shrink-0 accent-verde" />
          </label>
        </li>
      ))}
    </ul>
  );
}
