"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft01Icon, Delete02Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { categorias, HOJE, mesesAnteriores, type CategoriaId } from "../dados";
import { useDespensa } from "../estado";
import { campo, corCategoria, Icone, iconeCategoria, ler, meticais } from "../ui";
import { Orcamento, totalDoMes } from "./comum";

const MES = HOJE.slice(0, 7);
const nomeDoMes = (mes: string, formato: "short" | "long") =>
  new Intl.DateTimeFormat("pt-PT", { month: formato, timeZone: "UTC" }).format(Date.parse(`${mes}-01`)).replace(".", "");
const dia = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "short", timeZone: "UTC" });

export function Gastos() {
  const { recibos, orcamento, definirOrcamento, acrescentarDespesa, apagarRecibo } = useDespensa();
  const [erro, setErro] = useState("");
  const [erroOrcamento, setErroOrcamento] = useState("");

  const doMes = recibos.filter((r) => r.data.startsWith(MES)).sort((a, b) => b.data.localeCompare(a.data));
  const total = totalDoMes(recibos, MES);
  const anterior = mesesAnteriores[mesesAnteriores.length - 1];
  const diferenca = total - anterior.total;

  const porCategoria = categorias
    .map((c) => ({ ...c, valor: doMes.reduce((soma, r) => soma + (r.porCategoria[c.id] ?? 0), 0) }))
    .filter((c) => c.valor > 0)
    .sort((a, b) => b.valor - a.valor);

  const meses = [...mesesAnteriores, { mes: MES, total }];
  const maximo = Math.max(orcamento, ...meses.map((m) => m.total));

  function juntar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formulario = e.currentTarget;
    const dados = new FormData(formulario);
    const loja = String(dados.get("loja")).trim();
    const valor = ler(String(dados.get("valor")));
    if (!loja) return setErro("Escreva onde gastou.");
    if (!(valor > 0)) return setErro("Escreva o valor em números, por exemplo 350.");
    acrescentarDespesa({ loja, total: valor, categoria: dados.get("categoria") as CategoriaId });
    formulario.reset();
    setErro("");
  }

  function mudarOrcamento(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formulario = e.currentTarget;
    const valor = ler(String(new FormData(formulario).get("orcamento")));
    if (!(valor > 0)) return setErroOrcamento("Escreva um valor maior que zero.");
    definirOrcamento(valor);
    setErroOrcamento("");
    formulario.closest("details")?.removeAttribute("open");
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-32 sm:px-6 lg:max-w-6xl lg:px-10 lg:pb-12 lg:pt-2">
      <header className="flex items-center gap-3 py-4">
        <Link href="/recibos" aria-label="Voltar aos recibos" className="grid size-11 shrink-0 place-items-center rounded-full bg-white lg:hidden">
          <Icone icon={ArrowLeft01Icon} />
        </Link>
        <div>
          <h1 className="font-titulo text-[2rem] font-bold leading-tight">Gastos</h1>
          <p className="text-sm text-ambar">Demonstração: valores de exemplo.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <section aria-labelledby="total" className="rounded-[28px] bg-white p-5">
            <h2 id="total" className="text-sm font-semibold text-cinza">Gasto em {nomeDoMes(MES, "long")}</h2>
            <p className="font-titulo text-4xl font-bold">{meticais(total)}</p>
            <p className="text-sm text-cinza">
              {diferenca === 0
                ? `Igual a ${nomeDoMes(anterior.mes, "long")}.`
                : `${meticais(Math.abs(diferenca))} ${diferenca > 0 ? "a mais" : "a menos"} que em ${nomeDoMes(anterior.mes, "long")}.`}
            </p>
            <Orcamento gasto={total} orcamento={orcamento} />
            <details className="mt-2">
              <summary className="flex h-11 cursor-pointer list-none items-center text-sm font-semibold text-verde">Mudar o orçamento</summary>
              <form onSubmit={mudarOrcamento} noValidate className="flex gap-2">
                <input name="orcamento" aria-label="Orçamento mensal em meticais" inputMode="decimal" defaultValue={String(orcamento)} className={campo} />
                <button type="submit" className="h-12 shrink-0 rounded-full bg-verde px-5 text-sm font-semibold text-white">Guardar</button>
              </form>
              <p aria-live="polite" className="mt-1 text-sm text-tomate">{erroOrcamento}</p>
            </details>
          </section>

          <section aria-labelledby="meses" className="rounded-[28px] bg-white p-5">
            <h2 id="meses" className="font-titulo text-lg font-bold">Últimos meses</h2>
            {/* Uma só série: o mês atual em verde cheio, os anteriores num tom claro do mesmo verde. */}
            <ul className="mt-4 flex h-44 items-end justify-between gap-2 border-b border-linha">
              {meses.map((m) => {
                const atual = m.mes === MES;
                return (
                  <li key={m.mes} tabIndex={0} aria-label={`${nomeDoMes(m.mes, "long")}: ${meticais(m.total)}`} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                    <span className={`relative w-6 rounded-t ${atual ? "bg-verde" : "bg-[#9cc7a6] group-hover:bg-[#6fa980] group-focus:bg-[#6fa980]"}`} style={{ height: `${(m.total / maximo) * 80}%` }}>
                      <span aria-hidden="true" className={`absolute bottom-full mb-1 whitespace-nowrap text-xs font-semibold tabular-nums ${atual ? "right-0" : "invisible left-1/2 -translate-x-1/2 group-hover:visible group-focus:visible"}`}>
                        {meticais(m.total)}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <div aria-hidden="true" className="mt-2 flex justify-between gap-2 text-xs text-cinza">
              {meses.map((m) => (
                <span key={m.mes} className="min-w-0 flex-1 text-center">{nomeDoMes(m.mes, "short")}</span>
              ))}
            </div>
          </section>

          <section aria-labelledby="categorias" className="rounded-[28px] bg-white p-5">
            <h2 id="categorias" className="font-titulo text-lg font-bold">Por categoria</h2>
            {porCategoria.length === 0 && <p className="mt-2 text-cinza">Ainda não há gastos este mês.</p>}
            <ul className="mt-3 flex flex-col gap-3">
              {porCategoria.map((c) => (
                <li key={c.id} className="flex items-center gap-3">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${corCategoria[c.id]}`}>
                    <Icone icon={iconeCategoria[c.id]} size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex justify-between gap-2 text-sm">
                      <span className="font-semibold">{c.nome}</span>
                      <span className="tabular-nums">{meticais(c.valor)}</span>
                    </span>
                    <span className="mt-1 block h-2">
                      <span className="block h-full rounded-r bg-verde" style={{ width: `${(c.valor / porCategoria[0].valor) * 100}%` }} />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="min-w-0">
          <details>
            <summary className="flex h-12 cursor-pointer list-none items-center justify-center gap-2 rounded-full bg-verde text-sm font-semibold text-white">
              <Icone icon={PlusSignIcon} size={18} />
              Juntar despesa à mão
            </summary>
            <form onSubmit={juntar} onChange={() => setErro("")} noValidate className="mt-2 grid grid-cols-2 gap-2 rounded-[28px] bg-white p-3">
              <input name="loja" aria-label="Onde gastou" placeholder="Onde gastou? Por exemplo, mercado" className={`${campo} col-span-2`} />
              <input name="valor" aria-label="Valor em meticais" placeholder="Valor em MT" inputMode="decimal" className={campo} />
              <select name="categoria" aria-label="Categoria" defaultValue="frescos" className={`${campo} px-3`}>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>{c.nome}</option>
                ))}
              </select>
              <p aria-live="polite" className="col-span-2 px-1 text-sm text-tomate">{erro}</p>
              <button type="submit" className="col-span-2 h-12 rounded-full bg-tinta text-sm font-semibold text-white">Juntar</button>
            </form>
          </details>

          <section aria-labelledby="despesas" className="mt-4">
            <h2 id="despesas" className="font-titulo text-lg font-bold">Este mês</h2>
            {doMes.length === 0 ? (
              <p className="mt-2 rounded-3xl bg-white p-5 text-cinza">Ainda não há gastos.</p>
            ) : (
              <ul className="mt-2 rounded-3xl bg-white px-3">
                {doMes.map((d) => (
                  <li key={d.id} className="flex items-center gap-2 border-t border-linha py-2 first:border-t-0">
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug">{d.loja}</span>
                      <span className="block text-sm text-cinza">{dia.format(Date.parse(d.data))}, {d.manual ? "à mão" : "recibo"}</span>
                    </span>
                    <span className="shrink-0 text-sm font-bold tabular-nums">{meticais(d.total)}</span>
                    <button type="button" onClick={() => apagarRecibo(d)} aria-label={`Apagar ${d.loja}`} className="grid size-11 shrink-0 place-items-center rounded-full text-cinza">
                      <Icone icon={Delete02Icon} size={18} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
