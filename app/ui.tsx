"use client";

import type { ReactNode } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Apple01Icon,
  DashboardSquare01Icon,
  MilkBottleIcon,
  PackageIcon,
  ShampooIcon,
  SteakIcon,
} from "@hugeicons/core-free-icons";
import { categorias, type CategoriaId, type Produto } from "./dados";

export const iconeCategoria: Record<CategoriaId, IconSvgElement> = {
  mercearia: PackageIcon,
  frescos: Apple01Icon,
  talho: SteakIcon,
  laticinios: MilkBottleIcon,
  higiene: ShampooIcon,
};

export const corCategoria: Record<CategoriaId, string> = {
  mercearia: "bg-[#fdf0d5] text-[#8a5300]",
  frescos: "bg-[#e2f3df] text-[#12692f]",
  talho: "bg-[#fde4e1] text-[#a8291f]",
  laticinios: "bg-[#dff0fb] text-[#0b5c86]",
  higiene: "bg-[#ede7fb] text-[#56399c]",
};

export const numero = new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 2 });

/** 1240 → "1 240 MT"; só mostra cêntimos quando existem. */
export function meticais(valor: number) {
  return `${new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 2, useGrouping: "always" }).format(valor)} MT`;
}

export const passos: Record<string, number> = { un: 1, latas: 1, kg: 0.25, g: 100, L: 1, ml: 100 };

export const campo = "h-12 w-full min-w-0 rounded-2xl border border-linha bg-fundo px-4 text-base text-tinta";

/** Aceita vírgula ou ponto. Devolve NaN se não for um número positivo ou zero. */
export function ler(texto: string) {
  const limpo = texto.trim().replace(",", ".");
  const valor = limpo === "" ? NaN : Number(limpo);
  return valor >= 0 && Number.isFinite(valor) ? valor : NaN;
}

export function Icone({ icon, size = 22 }: { icon: IconSvgElement; size?: number }) {
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={1.8} aria-hidden="true" />;
}

export function IconeProduto({ produto, size }: { produto: Produto; size: number }) {
  return (
    <div className={`grid size-full place-items-center ${corCategoria[produto.categoria]}`}>
      <Icone icon={produto.icone ?? iconeCategoria[produto.categoria]} size={size} />
    </div>
  );
}

export function FiltroCategorias({
  valor,
  aoMudar,
  children,
}: {
  valor: CategoriaId | null;
  aoMudar: (categoria: CategoriaId | null) => void;
  /** Filtros extra, mostrados no início da mesma fila. */
  children?: ReactNode;
}) {
  return (
    <div role="group" aria-label="Filtrar produtos" className="sem-barra -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-1 lg:flex-wrap">
      {children}
      {[{ id: null, nome: "Tudo" }, ...categorias].map((c) => {
        const ativa = valor === c.id;
        return (
          <button key={c.nome} type="button" aria-pressed={ativa} onClick={() => aoMudar(c.id)} className={`flex h-11 shrink-0 items-center gap-2 rounded-full border-2 pl-1 pr-4 text-sm font-semibold ${ativa ? "border-verde bg-white text-verde" : "border-transparent bg-white"}`}>
            <span className={`grid size-8 place-items-center rounded-full ${c.id ? corCategoria[c.id] : "bg-menta text-verde"}`}>
              <Icone icon={c.id ? iconeCategoria[c.id] : DashboardSquare01Icon} size={18} />
            </span>
            {c.nome}
          </button>
        );
      })}
    </div>
  );
}
