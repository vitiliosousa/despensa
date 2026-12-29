"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight01Icon,
  Camera01Icon,
  ChefHatIcon,
  PlusSignIcon,
  ShoppingBasket01Icon,
  ShoppingCart01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HOJE } from "./dados";
import { useDespensa } from "./estado";
import { Icone, IconeProduto, numero } from "./ui";

export function Hoje() {
  const { produtos, lista, refeicoes, juntar } = useDespensa();
  const jantar = refeicoes.find((r) => r.data === HOJE && r.momento === "jantar");
  const emFalta = produtos.filter((p) => p.quantidade <= p.minimo);
  const acabaram = produtos.filter((p) => p.quantidade === 0).length;
  const porComprar = lista.filter((i) => !i.comprado);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-32 sm:px-6">
      <header className="flex items-center gap-3 py-4">
        <span className="grid size-12 place-items-center rounded-2xl bg-verde text-white">
          <Icone icon={ShoppingBasket01Icon} size={26} />
        </span>
        <div>
          <p className="text-sm text-cinza">Terça-feira, 29 de dezembro</p>
          <h1 className="font-titulo text-xl font-bold">A minha despensa</h1>
        </div>
      </header>

      <section aria-labelledby="resumo" className="relative min-h-52 overflow-hidden rounded-[28px] bg-verde p-6 text-white">
        <div className="relative z-10 max-w-[62%] sm:max-w-[55%]">
          <h2 id="resumo" className="font-titulo text-[2rem] font-bold leading-[1.05] sm:text-5xl">
            {produtos.length} produtos em casa
          </h2>
          <p className="mt-3 text-sm text-white/90">
            {acabaram > 0 ? `${acabaram} já ${acabaram === 1 ? "acabou" : "acabaram"}. ` : ""}
            {emFalta.length - acabaram > 0 ? `${emFalta.length - acabaram} quase no fim.` : "O resto está em dia."}
          </p>
          <Link href="/recibos" className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-verde">
            <Icone icon={Camera01Icon} size={20} />
            Ler recibo
          </Link>
        </div>
        <div className="absolute -bottom-10 -right-14 size-52 overflow-hidden rounded-full border-8 border-white/15 sm:-right-8 sm:size-72">
          <Image src="/fotos/cesto.jpg" alt="Cesto com legumes e fruta" fill sizes="288px" loading="eager" className="object-cover" />
        </div>
      </section>

      <Link href="/menus" aria-labelledby="jantar" className="mt-4 flex items-center gap-4 rounded-[28px] bg-[#fdf0d5] p-5">
        <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-white text-ambar">
          <Icone icon={ChefHatIcon} size={36} />
        </span>
        <span id="jantar" className="min-w-0 flex-1">
          <span className="block text-sm text-ambar">{jantar?.cozinhada ? "Jantar de hoje, já cozinhado" : "Jantar de hoje"}</span>
          <span className="block font-titulo text-xl font-bold leading-tight">{jantar?.nome ?? "Ainda por planear"}</span>
        </span>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-tinta text-white">
          <Icone icon={ArrowRight01Icon} />
        </span>
      </Link>

      <section aria-labelledby="atencao" className="mt-6">
        <h2 id="atencao" className="font-titulo text-xl font-bold">Precisa de atenção</h2>
        {emFalta.length === 0 ? (
          <p className="mt-3 rounded-3xl bg-white p-5 text-cinza">Está tudo em dia.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">
            {emFalta.map((p) => {
              const naLista = lista.some((i) => i.produtoId === p.id);
              return (
                <li key={p.id} className="flex items-center gap-3 rounded-3xl bg-white p-2">
                  <div className="size-14 shrink-0 overflow-hidden rounded-2xl">
                    <IconeProduto produto={p} size={28} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold leading-snug">{p.nome}</h3>
                    <p className={`text-sm font-medium ${p.quantidade === 0 ? "text-tomate" : "text-ambar"}`}>
                      {p.quantidade === 0 ? "Acabou" : `Só ${numero.format(p.quantidade)} ${p.unidade}`}
                    </p>
                  </div>
                  <button type="button" onClick={() => juntar(p)} aria-pressed={naLista} aria-label={naLista ? `${p.nome} já está na lista` : `Juntar ${p.nome} à lista`} className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${naLista ? "bg-menta text-verde" : "bg-tinta text-white"}`}>
                    <Icone icon={naLista ? Tick02Icon : PlusSignIcon} size={16} />
                    {naLista ? "Na lista" : "Lista"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Link href="/compras" className="mt-4 flex items-center gap-4 rounded-[28px] bg-white p-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-menta text-verde">
          <Icone icon={ShoppingCart01Icon} size={28} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-titulo text-lg font-bold">Lista de compras</span>
          <span className="block truncate text-sm text-cinza">
            {porComprar.length === 0 ? "Nada por comprar" : porComprar.map((i) => i.nome).join(", ")}
          </span>
        </span>
        <Icone icon={ArrowRight01Icon} />
      </Link>
    </div>
  );
}
