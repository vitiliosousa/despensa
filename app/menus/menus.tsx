"use client";

import { Fragment, useLayoutEffect, useState } from "react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Coffee02Icon,
  Moon02Icon,
  PlusSignIcon,
  Sun03Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HOJE, somarDias, type Momento, type Refeicao } from "../dados";
import { useDespensa } from "../estado";
import { corCategoria, Icone, numero } from "../ui";
import { FolhaRefeicao } from "./folha-refeicao";

export const momentos = [
  { id: "pequeno-almoco", nome: "Pequeno-almoço", icone: Coffee02Icon, cor: "bg-[#fdf0d5] text-[#8a5300]" },
  { id: "almoco", nome: "Almoço", icone: Sun03Icon, cor: "bg-[#e2f3df] text-[#12692f]" },
  { id: "jantar", nome: "Jantar", icone: Moon02Icon, cor: "bg-[#ede7fb] text-[#56399c]" },
] as const;

const formato = (opcoes: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-PT", { timeZone: "UTC", ...opcoes });
const curto = formato({ weekday: "short" });
const longo = formato({ weekday: "long", day: "numeric", month: "long" });
const intervalo = formato({ day: "numeric", month: "short" });

// A semana começa à segunda-feira.
const SEGUNDA = somarDias(HOJE, -((new Date(HOJE).getUTCDay() + 6) % 7));

export function Menus() {
  const { produtos, refeicoes, cozinhar } = useDespensa();
  const [dia, setDia] = useState(HOJE);
  const [aberta, setAberta] = useState<{ data: string; momento: Momento; refeicao?: Refeicao } | null>(null);

  // O Next esconde o ecrã em vez de o desmontar: fechar a folha para não voltar aberta.
  useLayoutEffect(() => () => setAberta(null), []);

  const semanas = Math.floor((Date.parse(dia) - Date.parse(SEGUNDA)) / (7 * 86_400_000));
  const inicio = somarDias(SEGUNDA, semanas * 7);
  const semana = Array.from({ length: 7 }, (_, i) => somarDias(inicio, i));

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-32 sm:px-6 lg:max-w-6xl lg:px-10 lg:pb-12 lg:pt-2">
      <header className="py-4">
        <h1 className="font-titulo text-[2rem] font-bold leading-tight">Menus</h1>
        <p className="text-sm text-cinza">Ao marcar “Cozinhei”, os ingredientes saem da despensa.</p>
      </header>

      <div className="rounded-[28px] bg-white p-3 lg:max-w-2xl xl:max-w-none">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => setDia(somarDias(dia, -7))} aria-label="Semana anterior" className="grid size-11 place-items-center rounded-full bg-fundo">
            <Icone icon={ArrowLeft01Icon} />
          </button>
          <p className="font-titulo font-bold" aria-live="polite">
            {intervalo.format(Date.parse(semana[0]))} a {intervalo.format(Date.parse(semana[6]))}
          </p>
          <button type="button" onClick={() => setDia(somarDias(dia, 7))} aria-label="Semana seguinte" className="grid size-11 place-items-center rounded-full bg-fundo">
            <Icone icon={ArrowRight01Icon} />
          </button>
        </div>
        <div role="group" aria-label="Escolher o dia" className="mt-3 grid grid-cols-7 gap-1 xl:hidden">
          {semana.map((d) => {
            const ativo = d === dia;
            const temRefeicoes = refeicoes.some((r) => r.data === d);
            return (
              <button key={d} type="button" aria-pressed={ativo} aria-label={`${longo.format(Date.parse(d))}${temRefeicoes ? ", com refeições" : ""}`} onClick={() => setDia(d)} className={`flex flex-col items-center gap-1 rounded-2xl py-2 ${ativo ? "bg-verde text-white" : d === HOJE ? "bg-menta text-verde" : ""}`}>
                <span className="text-xs">{curto.format(Date.parse(d)).replace(".", "").slice(0, 3)}</span>
                <span className="font-titulo text-lg font-bold">{Number(d.slice(8))}</span>
                <span className={`size-1.5 rounded-full ${temRefeicoes ? (ativo ? "bg-white" : "bg-verde") : "bg-transparent"}`} />
              </button>
            );
          })}
        </div>
      </div>

      <h2 className="mt-6 font-titulo text-xl font-bold first-letter:uppercase xl:hidden">{longo.format(Date.parse(dia))}</h2>

      <div className="grid items-start gap-x-4 lg:grid-cols-3 xl:hidden">
      {momentos.map((m) => {
        const doMomento = refeicoes.filter((r) => r.data === dia && r.momento === m.id);
        return (
          <section key={m.id} aria-label={m.nome} className="mt-3">
            {doMomento.map((r) => (
              <article key={r.id} className="mb-2 rounded-[28px] bg-white p-3">
                <button type="button" onClick={() => setAberta({ data: dia, momento: m.id, refeicao: r })} className="flex w-full items-center gap-3 rounded-2xl text-left">
                  <span className={`grid size-14 shrink-0 place-items-center rounded-2xl ${m.cor}`}>
                    <Icone icon={m.icone} size={28} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm text-cinza">{m.nome}</span>
                    <span className="block font-titulo text-lg font-bold leading-tight">{r.nome}</span>
                  </span>
                </button>
                {r.ingredientes.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {r.ingredientes.map((i) => {
                      const p = produtos.find((x) => x.id === i.produtoId);
                      if (!p) return null;
                      const curtoDemais = !r.cozinhada && p.quantidade < i.quantidade;
                      return (
                        <li key={i.produtoId} className={`rounded-full px-3 py-1.5 text-sm font-medium ${curtoDemais ? "bg-[#fde4e1] text-tomate" : corCategoria[p.categoria]}`}>
                          {p.nome}, {numero.format(i.quantidade)} {p.unidade}
                          {curtoDemais && " (falta)"}
                        </li>
                      );
                    })}
                  </ul>
                )}
                {r.cozinhada ? (
                  <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-verde">
                    <Icone icon={Tick02Icon} size={18} />
                    Cozinhado
                  </p>
                ) : (
                  r.data <= HOJE && (
                    <button type="button" onClick={() => cozinhar(r)} className="mt-3 h-11 w-full rounded-full bg-tinta text-sm font-semibold text-white">
                      Cozinhei
                    </button>
                  )
                )}
              </article>
            ))}
            {doMomento.length === 0 && (
              <button type="button" onClick={() => setAberta({ data: dia, momento: m.id })} className="flex w-full items-center gap-3 rounded-[28px] border-2 border-dashed border-linha p-3 text-left">
                <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${m.cor}`}>
                  <Icone icon={m.icone} size={24} />
                </span>
                <span className="flex-1 font-semibold">{m.nome}</span>
                <span className="grid size-11 place-items-center rounded-full bg-white text-verde">
                  <Icone icon={PlusSignIcon} />
                </span>
              </button>
            )}
          </section>
        );
      })}
      </div>

      {/* Em ecrãs largos vê-se a semana toda de uma vez. */}
      <div className="mt-4 hidden grid-cols-[2.5rem_repeat(7,minmax(0,1fr))] gap-2 xl:grid">
        <span />
        {semana.map((d) => (
          <h2 key={d} className={`rounded-2xl py-2 text-center text-sm font-bold ${d === HOJE ? "bg-verde text-white" : ""}`}>
            {curto.format(Date.parse(d)).replace(".", "").slice(0, 3)} {Number(d.slice(8))}
          </h2>
        ))}
        {momentos.map((m) => (
          <Fragment key={m.id}>
            <span title={m.nome} className={`grid size-10 place-items-center self-start rounded-xl ${m.cor}`}>
              <Icone icon={m.icone} size={20} />
              <span className="sr-only">{m.nome}</span>
            </span>
            {semana.map((d) => {
              const daCelula = refeicoes.filter((r) => r.data === d && r.momento === m.id);
              const onde = `${m.nome}, ${longo.format(Date.parse(d))}`;
              return (
                <div key={d} className="flex min-h-28 flex-col gap-2">
                  {daCelula.map((r) => (
                    <div key={r.id} className="flex flex-1 flex-col rounded-2xl bg-white p-2">
                      <button type="button" onClick={() => setAberta({ data: d, momento: m.id, refeicao: r })} className="flex-1 rounded-xl text-left">
                        <span className="block text-sm font-semibold leading-snug">{r.nome}</span>
                        {!r.cozinhada && r.ingredientes.some((i) => (produtos.find((p) => p.id === i.produtoId)?.quantidade ?? 0) < i.quantidade) && (
                          <span className="mt-1 block text-xs font-semibold text-tomate">Falta algo</span>
                        )}
                      </button>
                      {r.cozinhada ? (
                        <span className="mt-2 flex items-center gap-1 text-xs font-semibold text-verde">
                          <Icone icon={Tick02Icon} size={14} />
                          Cozinhado
                        </span>
                      ) : (
                        d <= HOJE && (
                          <button type="button" onClick={() => cozinhar(r)} className="mt-2 h-9 rounded-full bg-tinta text-xs font-semibold text-white">
                            Cozinhei
                          </button>
                        )
                      )}
                    </div>
                  ))}
                  {daCelula.length === 0 && (
                    <button type="button" onClick={() => setAberta({ data: d, momento: m.id })} aria-label={`Planear ${onde}`} className="grid flex-1 place-items-center rounded-2xl border-2 border-dashed border-linha text-cinza hover:bg-white">
                      <Icone icon={PlusSignIcon} size={18} />
                    </button>
                  )}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>

      {aberta && <FolhaRefeicao data={aberta.data} momento={aberta.momento} refeicao={aberta.refeicao} aoFechar={() => setAberta(null)} />}
    </div>
  );
}
