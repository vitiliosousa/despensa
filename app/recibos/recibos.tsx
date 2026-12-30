"use client";

import { useEffect, useLayoutEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import {
  ArrowRight01Icon,
  Camera01Icon,
  Cancel01Icon,
  Delete02Icon,
  Image01Icon,
  Invoice01Icon,
  PlusSignIcon,
  Tick02Icon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import { categorias, reciboDeExemplo, type CategoriaId, type LinhaRecibo, type Recibo } from "../dados";
import { useDespensa } from "../estado";
import { Folha } from "../folha";
import { campo, corCategoria, Icone, iconeCategoria, ler, meticais, numero, passos } from "../ui";

const passosLeitura = ["Foto recebida", "A ler o talão", "A organizar os produtos"];
const dia = new Intl.DateTimeFormat("pt-PT", { dateStyle: "medium", timeZone: "UTC" });

type Linha = LinhaRecibo & { chave: string; texto: string; textoPreco: string; nova?: boolean };

export function Recibos() {
  const { recibos: despesas, guardarRecibo, apagarRecibo } = useDespensa();
  const recibos = despesas.filter((r) => !r.manual);
  // null: à espera de foto; 0 a 2: a ler; 3: a rever.
  const [passo, setPasso] = useState<number | null>(null);
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [erro, setErro] = useState("");
  const [aberto, setAberto] = useState<Recibo | null>(null);

  // O Next esconde o ecrã em vez de o desmontar: fechar a folha para não voltar aberta.
  useLayoutEffect(() => () => setAberto(null), []);

  function alterar(chave: string, campos: Partial<Linha>) {
    setErro("");
    setLinhas((atuais) => atuais.map((x) => (x.chave === chave ? { ...x, ...campos } : x)));
  }

  useEffect(() => {
    if (passo === null || passo >= passosLeitura.length) return;
    const t = setTimeout(() => setPasso(passo + 1), 800);
    return () => clearTimeout(t);
  }, [passo]);

  function escolher(e: ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.length) return;
    e.target.value = "";
    setLinhas(reciboDeExemplo.linhas.map((l) => ({ ...l, chave: l.nome, texto: String(l.quantidade).replace(".", ","), textoPreco: String(l.preco) })));
    setErro("");
    setPasso(0);
  }

  function guardar() {
    if (linhas.some((l) => !l.nome.trim())) return setErro("Escreva o nome de cada produto.");
    if (linhas.some((l) => !(ler(l.texto) > 0))) return setErro("Escreva a quantidade de cada produto em números.");
    guardarRecibo(
      reciboDeExemplo.loja,
      linhas.map((l) => ({ nome: l.nome.trim(), categoria: l.categoria, unidade: l.unidade, quantidade: ler(l.texto), preco: ler(l.textoPreco) || 0 })),
    );
    setPasso(null);
  }

  const aRever = passo === passosLeitura.length;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-32 sm:px-6 lg:max-w-6xl lg:px-10 lg:pb-12 lg:pt-2">
      <header className="py-4">
        <h1 className="font-titulo text-[2rem] font-bold leading-tight">Recibos</h1>
        <p className="text-sm text-cinza">Leia o talão para atualizar a despensa de uma vez.</p>
      </header>

      <Link href="/gastos" className="mb-4 flex items-center gap-3 rounded-3xl bg-white p-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-menta text-verde">
          <Icone icon={Wallet01Icon} size={24} />
        </span>
        <span className="min-w-0 flex-1 font-semibold">Ver os gastos do mês</span>
        <Icone icon={ArrowRight01Icon} />
      </Link>

      <div className="grid grid-cols-1 items-start gap-x-6 lg:grid-cols-2">
      <div>
      {passo === null && (
        <section aria-labelledby="ler" className="rounded-[28px] bg-verde p-6 text-center text-white">
          <span className="mx-auto grid size-20 place-items-center rounded-3xl bg-white/15">
            <Icone icon={Invoice01Icon} size={40} />
          </span>
          <h2 id="ler" className="mt-4 font-titulo text-2xl font-bold">Ler um recibo</h2>
          <p className="mx-auto mt-1 max-w-xs text-sm text-white/90">Coloque o talão numa superfície plana, com boa luz e inteiro na foto.</p>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <label className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-white font-semibold text-verde focus-within:outline-2 focus-within:outline-white">
              <Icone icon={Camera01Icon} size={20} />
              Tirar foto
              <input type="file" accept="image/*" capture="environment" onChange={escolher} className="sr-only" />
            </label>
            <label className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-white/60 font-semibold focus-within:outline-2 focus-within:outline-white">
              <Icone icon={Image01Icon} size={20} />
              Da galeria
              <input type="file" accept="image/*" onChange={escolher} className="sr-only" />
            </label>
          </div>
          <p className="mt-4 text-xs text-white/90">Demonstração: a foto não é lida nem enviada. Aparece sempre o mesmo recibo de exemplo.</p>
        </section>
      )}

      {passo !== null && !aRever && (
        <section aria-label="A ler o recibo" className="rounded-[28px] bg-white p-6">
          <ol className="grid gap-4" aria-live="polite">
            {passosLeitura.map((nome, n) => (
              <li key={nome} aria-current={n === passo ? "step" : undefined} className={`flex items-center gap-3 font-semibold ${n > passo ? "text-cinza" : ""}`}>
                <span className={`grid size-9 place-items-center rounded-full ${n < passo ? "bg-verde text-white" : n === passo ? "bg-menta text-verde motion-safe:animate-pulse" : "bg-fundo"}`}>
                  {n < passo ? <Icone icon={Tick02Icon} size={18} /> : n + 1}
                </span>
                {nome}
              </li>
            ))}
          </ol>
        </section>
      )}

      {aRever && (
        <section aria-labelledby="rever">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="rever" className="font-titulo text-xl font-bold">Confirme os produtos</h2>
            <span className="text-sm font-semibold tabular-nums">{meticais(linhas.reduce((soma, l) => soma + (ler(l.textoPreco) || 0), 0))}</span>
          </div>
          <p className="mt-1 text-sm text-ambar">Recibo de exemplo: estes produtos não vieram da sua foto.</p>
          <ul className="mt-3 flex flex-col gap-2">
            {linhas.map((l) => (
              <li key={l.chave} className="rounded-3xl bg-white p-2">
                <div className="flex items-center gap-2">
                  <span className={`hidden size-12 shrink-0 place-items-center rounded-2xl sm:grid ${corCategoria[l.categoria]}`}>
                    <Icone icon={iconeCategoria[l.categoria]} size={24} />
                  </span>
                  <input aria-label="Nome do produto" size={1} placeholder="Nome do produto" value={l.nome} onChange={(e) => alterar(l.chave, { nome: e.target.value })} className="h-11 min-w-0 flex-1 rounded-xl border border-transparent bg-transparent px-2 font-semibold hover:border-linha focus:border-linha" />
                  <input aria-label={`Quantidade de ${l.nome || "produto novo"}`} inputMode="decimal" value={l.texto} onChange={(e) => alterar(l.chave, { texto: e.target.value })} className={`${campo} w-16! shrink-0 px-2 text-center`} />
                  <span className="w-6 shrink-0 text-sm text-cinza">{l.unidade}</span>
                  <button type="button" onClick={() => setLinhas(linhas.filter((x) => x.chave !== l.chave))} aria-label={`Ignorar ${l.nome || "produto novo"}`} className="grid size-11 shrink-0 place-items-center rounded-full text-cinza">
                    <Icone icon={Cancel01Icon} size={18} />
                  </button>
                </div>
                {l.nova && (
                  <div className="mt-2 grid grid-cols-[minmax(0,1fr)_5rem_6rem] gap-2">
                    <select aria-label="Categoria" value={l.categoria} onChange={(e) => alterar(l.chave, { categoria: e.target.value as CategoriaId })} className={campo}>
                      {categorias.map((c) => (
                        <option key={c.id} value={c.id}>{c.nome}</option>
                      ))}
                    </select>
                    <select aria-label="Unidade" value={l.unidade} onChange={(e) => alterar(l.chave, { unidade: e.target.value })} className={`${campo} px-3`}>
                      {Object.keys(passos).map((u) => (
                        <option key={u}>{u}</option>
                      ))}
                    </select>
                    <input aria-label="Preço em meticais" placeholder="MT" inputMode="decimal" value={l.textoPreco} onChange={(e) => alterar(l.chave, { textoPreco: e.target.value })} className={`${campo} px-3`} />
                  </div>
                )}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setLinhas([...linhas, { chave: crypto.randomUUID(), nome: "", categoria: "mercearia", quantidade: 1, unidade: "un", texto: "1", preco: 0, textoPreco: "", nova: true }])} className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-menta text-sm font-semibold text-verde">
            <Icone icon={PlusSignIcon} size={18} />
            Acrescentar produto em falta
          </button>
          <p aria-live="polite" className="mt-1 text-sm text-tomate">{erro}</p>
          <button type="button" onClick={guardar} disabled={linhas.length === 0} className="mt-2 h-12 w-full rounded-full bg-verde text-base font-semibold text-white disabled:opacity-40">
            Guardar na despensa ({numero.format(linhas.length)})
          </button>
          <button type="button" onClick={() => setPasso(null)} className="mt-2 h-12 w-full rounded-full text-sm font-semibold text-cinza">
            Cancelar
          </button>
        </section>
      )}

      </div>

      <section aria-labelledby="historico" className="mt-6 lg:mt-0">
        <h2 id="historico" className="font-titulo text-xl font-bold">Histórico</h2>
        {recibos.length === 0 ? (
          <p className="mt-3 rounded-3xl bg-white p-6 text-center text-cinza">Os recibos que guardar aparecem aqui.</p>
        ) : (
          <>
            <ul className="mt-3 flex flex-col gap-2">
              {recibos.map((r) => (
                <li key={r.id} className="flex items-center gap-3 rounded-3xl bg-white p-2">
                  <button type="button" onClick={() => setAberto(r)} disabled={!r.linhas} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl text-left">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-menta text-verde">
                      <Icone icon={Invoice01Icon} size={24} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug">{r.loja}</span>
                      <span className="block text-sm text-cinza">
                        {dia.format(Date.parse(r.data))}, {r.produtos} {r.produtos === 1 ? "produto" : "produtos"}
                      </span>
                      {r.linhas && <span className="block text-sm font-semibold text-verde">Ver produtos</span>}
                    </span>
                    <span className="shrink-0 text-sm font-bold">{meticais(r.total)}</span>
                  </button>
                  <button type="button" onClick={() => apagarRecibo(r)} aria-label={`Apagar ${r.loja} do histórico`} className="grid size-11 shrink-0 place-items-center rounded-full text-cinza">
                    <Icone icon={Delete02Icon} size={18} />
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-cinza">Apagar um recibo do histórico não altera a despensa.</p>
          </>
        )}
      </section>
      </div>

      {aberto?.linhas && (
        <Folha titulo={aberto.loja} aoFechar={() => setAberto(null)}>
          <p className="mt-1 text-sm text-cinza">{dia.format(Date.parse(aberto.data))}, {meticais(aberto.total)}</p>
          <ul className="mt-3">
            {aberto.linhas.map((l, n) => (
              <li key={n} className="flex justify-between gap-3 border-t border-linha py-3 first:border-t-0">
                <span className="font-semibold">{l.nome}</span>
                <span className="ml-auto shrink-0 text-cinza tabular-nums">{numero.format(l.quantidade)} {l.unidade}</span>
                <span className="w-20 shrink-0 text-right font-semibold tabular-nums">{meticais(l.preco)}</span>
              </li>
            ))}
          </ul>
        </Folha>
      )}
    </div>
  );
}
