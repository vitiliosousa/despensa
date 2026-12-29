"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import {
  Camera01Icon,
  Cancel01Icon,
  Delete02Icon,
  Image01Icon,
  Invoice01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { reciboDeExemplo, type LinhaRecibo } from "../dados";
import { useDespensa } from "../estado";
import { campo, corCategoria, Icone, iconeCategoria, ler, numero } from "../ui";

const passosLeitura = ["Foto recebida", "A ler o talão", "A organizar os produtos"];
const dia = new Intl.DateTimeFormat("pt-PT", { dateStyle: "medium", timeZone: "UTC" });

type Linha = LinhaRecibo & { texto: string };

export function Recibos() {
  const { recibos, guardarRecibo, apagarRecibo } = useDespensa();
  // null: à espera de foto; 0 a 2: a ler; 3: a rever.
  const [passo, setPasso] = useState<number | null>(null);
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (passo === null || passo >= passosLeitura.length) return;
    const t = setTimeout(() => setPasso(passo + 1), 800);
    return () => clearTimeout(t);
  }, [passo]);

  function escolher(e: ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.length) return;
    e.target.value = "";
    setLinhas(reciboDeExemplo.linhas.map((l) => ({ ...l, texto: String(l.quantidade).replace(".", ",") })));
    setErro("");
    setPasso(0);
  }

  function guardar() {
    if (linhas.some((l) => !(ler(l.texto) > 0))) return setErro("Escreva a quantidade de cada produto em números.");
    guardarRecibo(
      reciboDeExemplo.loja,
      reciboDeExemplo.total,
      linhas.map(({ texto, ...l }) => ({ ...l, quantidade: ler(texto) })),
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

      <div className="grid items-start gap-x-6 lg:grid-cols-2">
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
            <span className="text-sm font-semibold">{reciboDeExemplo.total}</span>
          </div>
          <p className="mt-1 text-sm text-ambar">Recibo de exemplo: estes produtos não vieram da sua foto.</p>
          <ul className="mt-3 flex flex-col gap-2">
            {linhas.map((l) => (
              <li key={l.nome} className="flex items-center gap-2 rounded-3xl bg-white p-2">
                <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${corCategoria[l.categoria]}`}>
                  <Icone icon={iconeCategoria[l.categoria]} size={24} />
                </span>
                <span className="min-w-0 flex-1 font-semibold leading-snug">{l.nome}</span>
                <input aria-label={`Quantidade de ${l.nome}`} inputMode="decimal" value={l.texto} onChange={(e) => { setErro(""); setLinhas(linhas.map((x) => (x.nome === l.nome ? { ...x, texto: e.target.value } : x))); }} className={`${campo} w-16! shrink-0 px-3 text-center`} />
                <span className="w-6 shrink-0 text-sm text-cinza">{l.unidade}</span>
                <button type="button" onClick={() => setLinhas(linhas.filter((x) => x.nome !== l.nome))} aria-label={`Ignorar ${l.nome}`} className="grid size-11 shrink-0 place-items-center rounded-full text-cinza">
                  <Icone icon={Cancel01Icon} size={18} />
                </button>
              </li>
            ))}
          </ul>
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
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-menta text-verde">
                    <Icone icon={Invoice01Icon} size={24} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug">{r.loja}</span>
                    <span className="block text-sm text-cinza">
                      {dia.format(Date.parse(r.data))}, {r.produtos} {r.produtos === 1 ? "produto" : "produtos"}
                    </span>
                  </span>
                  {r.total && <span className="shrink-0 text-sm font-bold">{r.total}</span>}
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
    </div>
  );
}
