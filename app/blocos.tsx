"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight01Icon,
  ChefHatIcon,
  MinusSignIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { HOJE, somarDias, type Prato } from "./dados";
import { useDespensa } from "./estado";
import { Orcamento, totalDoMes } from "./gastos/comum";
import { Icone, IconeProduto, meticais, numero } from "./ui";

const diaCurto = new Intl.DateTimeFormat("pt-PT", { weekday: "short", timeZone: "UTC" });
const diaLongo = new Intl.DateTimeFormat("pt-PT", { weekday: "long", timeZone: "UTC" });
const semana = Array.from({ length: 7 }, (_, i) => somarDias(HOJE, i));

/** Abate rápido: descontar o que se usou sem sair do ecrã inicial. */
export function GasteiHoje() {
  const { produtos, gastar } = useDespensa();
  const [procura, setProcura] = useState("");
  const termo = procura.trim().toLocaleLowerCase("pt");
  const emCasa = produtos.filter((p) => p.quantidade > 0);
  // Sem pesquisa, só dois produtos, e nenhum que já apareça em "Precisa de atenção".
  const visiveis = termo
    ? emCasa.filter((p) => p.nome.toLocaleLowerCase("pt").includes(termo)).slice(0, 4)
    : emCasa.filter((p) => p.quantidade > p.minimo).slice(0, 2);

  return (
    <section aria-labelledby="gastei">
      <h2 id="gastei" className="font-titulo text-xl font-bold">Gastei hoje</h2>
      <label className="mt-3 flex h-12 items-center gap-3 rounded-full bg-white px-5 text-cinza focus-within:outline-2 focus-within:outline-verde">
        <Icone icon={Search01Icon} size={20} />
        <span className="sr-only">Que produto usou?</span>
        <input type="search" value={procura} onChange={(e) => setProcura(e.target.value)} placeholder="Que produto usou?" className="w-full bg-transparent text-base text-tinta outline-none placeholder:text-cinza" />
      </label>
      {visiveis.length === 0 ? (
        <p className="mt-2 rounded-3xl bg-white p-5 text-cinza">Não há em casa nenhum produto com esse nome.</p>
      ) : (
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {visiveis.map((p) => (
            <li key={p.id} className="flex items-center gap-3 rounded-3xl bg-white p-2">
              <div className="size-12 shrink-0 overflow-hidden rounded-2xl">
                <IconeProduto produto={p} size={24} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold leading-snug">{p.nome}</h3>
                <p className="text-sm text-cinza tabular-nums">
                  {numero.format(p.quantidade)} {p.unidade}
                </p>
              </div>
              <button type="button" onClick={() => gastar(p)} aria-label={`Gastar ${p.nome}`} className="grid size-11 shrink-0 place-items-center rounded-full bg-fundo">
                <Icone icon={MinusSignIcon} size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Pratos guardados cujos ingredientes estão todos em casa. */
export function DaParaCozinhar() {
  const { produtos, pratos, refeicoes, guardarRefeicao } = useDespensa();
  const possiveis = pratos.filter(
    (prato) =>
      prato.ingredientes.length > 0 &&
      prato.ingredientes.every((i) => (produtos.find((p) => p.id === i.produtoId)?.quantidade ?? 0) >= i.quantidade),
  );
  const jantarLivre = semana.find((d) => !refeicoes.some((r) => r.data === d && r.momento === "jantar"));

  function planear(prato: Prato) {
    if (!jantarLivre) return;
    guardarRefeicao({
      id: crypto.randomUUID(),
      data: jantarLivre,
      momento: "jantar",
      nome: prato.nome,
      ingredientes: prato.ingredientes,
      cozinhada: false,
    });
  }

  const quando = !jantarLivre ? "" : jantarLivre === HOJE ? "hoje" : diaLongo.format(Date.parse(jantarLivre));

  return (
    <section aria-labelledby="cozinhar" className="rounded-[28px] bg-white p-4">
      <h2 id="cozinhar" className="font-titulo text-lg font-bold">Dá para cozinhar</h2>
      <p className="text-sm text-cinza">
        {possiveis.length === 0
          ? "Falta algum ingrediente em todos os pratos guardados."
          : jantarLivre
            ? `O próximo jantar livre é ${quando}.`
            : "Os jantares desta semana já estão planeados."}
      </p>
      <ul className="mt-2 flex flex-col gap-2">
        {possiveis.map((prato) => (
          <li key={prato.id} className="flex items-center gap-3 rounded-2xl bg-fundo p-2">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-ambar">
              <Icone icon={ChefHatIcon} size={20} />
            </span>
            <span className="min-w-0 flex-1 font-semibold leading-snug">{prato.nome}</span>
            {jantarLivre && (
              <button type="button" onClick={() => planear(prato)} aria-label={`Planear ${prato.nome} para o jantar de ${quando}`} className="h-11 shrink-0 rounded-full bg-tinta px-4 text-sm font-semibold text-white">
                Planear
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ASemana() {
  const { refeicoes } = useDespensa();
  const semJantar = semana.filter((d) => !refeicoes.some((r) => r.data === d && r.momento === "jantar")).length;

  return (
    <Link href="/menus" className="block rounded-[28px] bg-white p-4">
      <span className="flex items-center justify-between">
        <span className="font-titulo text-lg font-bold">A semana</span>
        <Icone icon={ArrowRight01Icon} />
      </span>
      <span className="block text-sm text-cinza">
        {semJantar === 0 ? "Todos os jantares planeados." : `${semJantar} ${semJantar === 1 ? "jantar" : "jantares"} por planear.`}
      </span>
      <span className="mt-3 grid grid-cols-7 gap-1">
        {semana.map((d) => {
          const planeada = refeicoes.some((r) => r.data === d);
          return (
            <span key={d} className={`flex flex-col items-center gap-1 rounded-xl py-2 ${planeada ? "bg-verde text-white" : "bg-fundo text-cinza"}`}>
              <span className="text-xs">{diaCurto.format(Date.parse(d)).replace(".", "").slice(0, 3)}</span>
              <span className="font-titulo font-bold">{Number(d.slice(8))}</span>
              <span className="sr-only">{planeada ? "com refeições" : "por planear"}</span>
            </span>
          );
        })}
      </span>
    </Link>
  );
}

export function GastosDoMes() {
  const { recibos, orcamento } = useDespensa();
  const gasto = totalDoMes(recibos, HOJE.slice(0, 7));

  return (
    <Link href="/gastos" className="block rounded-[28px] bg-white p-4">
      <span className="flex items-center justify-between">
        <span className="font-titulo text-lg font-bold">Gastos do mês</span>
        <Icone icon={ArrowRight01Icon} />
      </span>
      <span className="block font-titulo text-2xl font-bold">{meticais(gasto)}</span>
      <Orcamento gasto={gasto} orcamento={orcamento} />
    </Link>
  );
}
