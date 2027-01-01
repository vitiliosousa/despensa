"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import {
  MinusSignIcon,
  PackageSearchIcon,
  PlusSignIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { aExpirar } from "../avisos";
import { categorias, type CategoriaId, type Produto } from "../dados";
import { useDespensa } from "../estado";
import { FiltroCategorias, Icone, IconeProduto, numero } from "../ui";
import { FolhaProduto } from "./folha";

type Estado = "todos" | "acabar" | "expirar" | "esgotados";

const dia = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "short", timeZone: "UTC" });

/** Quanto mais baixo, mais acima aparece dentro da categoria. */
function urgencia(p: Produto, dias: number) {
  if (p.quantidade === 0) return 0;
  if (p.quantidade <= p.minimo) return 1;
  return aExpirar(p, dias) ? 2 : 3;
}

const etiquetas = [
  { texto: "Acabou", cor: "bg-[#fde4e1] text-tomate" },
  { texto: "Quase no fim", cor: "bg-[#fdf0d5] text-ambar" },
  { texto: "A expirar", cor: "bg-[#fdf0d5] text-ambar" },
];

const filtrosCom = (dias: number): { id: Estado; nome: string; inclui: (p: Produto) => boolean; vazio: string }[] => [
  { id: "todos", nome: "Todos", inclui: () => true, vazio: "A despensa está vazia. Toque em “Adicionar” para começar." },
  { id: "acabar", nome: "A acabar", inclui: (p) => p.quantidade > 0 && p.quantidade <= p.minimo, vazio: "Nada está quase no fim." },
  { id: "expirar", nome: "A expirar", inclui: (p) => aExpirar(p, dias), vazio: `Nada expira nos próximos ${dias === 1 ? "1 dia" : `${dias} dias`}. Junte a validade ao editar um produto.` },
  { id: "esgotados", nome: "Esgotados", inclui: (p) => p.quantidade === 0, vazio: "Nada esgotado." },
];

export function Despensa() {
  const { produtos, gastar, preferencias } = useDespensa();
  const dias = preferencias.diasValidade;
  const filtros = filtrosCom(dias);
  // Ordem fixada ao primeiro toque em "−", para a linha não fugir debaixo do dedo.
  const [fixa, setFixa] = useState<Record<string, number>>({});
  const [categoria, setCategoria] = useState<CategoriaId | null>(null);
  const [estado, setEstado] = useState<Estado>("todos");
  const [procura, setProcura] = useState("");
  // null: fechada; "novo": formulário vazio; caso contrário, o id do produto aberto.
  const [aberto, setAberto] = useState<string | null>(null);

  const [desceu, setDesceu] = useState(false);

  useEffect(() => {
    const aoRolar = () => setDesceu(window.scrollY > 60);
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  // O Next esconde o ecrã em vez de o desmontar: fechar a folha para não voltar aberta.
  useLayoutEffect(
    () => () => {
      setAberto(null);
      setFixa({});
    },
    [],
  );

  function descontar(produto: Produto) {
    setFixa((atual) => (Object.keys(atual).length ? atual : Object.fromEntries(produtos.map((p) => [p.id, urgencia(p, dias)]))));
    gastar(produto);
  }

  const termo = procura.trim().toLocaleLowerCase("pt");
  const filtro = filtros.find((f) => f.id === estado)!;
  const naCategoria = produtos.filter((p) => !categoria || p.categoria === categoria);
  const visiveis = naCategoria.filter((p) => filtro.inclui(p) && p.nome.toLocaleLowerCase("pt").includes(termo));

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-48 sm:px-6 lg:max-w-6xl lg:px-10 lg:pb-28 lg:pt-2">
      <header className="py-4">
        <div>
          <h1 className="font-titulo text-[2rem] font-bold leading-tight">Despensa</h1>
          <p className="text-sm text-cinza">{produtos.length} produtos em casa</p>
        </div>
      </header>

      <label className="flex h-14 items-center gap-3 rounded-full bg-white px-5 text-cinza focus-within:outline-2 focus-within:outline-verde">
        <Icone icon={Search01Icon} />
        <span className="sr-only">Procurar produto</span>
        <input type="search" value={procura} onChange={(e) => setProcura(e.target.value)} placeholder="Procurar produto" className="w-full bg-transparent text-base text-tinta outline-none placeholder:text-cinza" />
      </label>

      <div className="mt-4">
        <FiltroCategorias valor={categoria} aoMudar={setCategoria}>
          {/* Só aparecem os estados que têm produtos; tocar de novo retira o filtro. */}
          {filtros.slice(1).map((f) => {
            const quantos = naCategoria.filter(f.inclui).length;
            const ativo = estado === f.id;
            if (quantos === 0 && !ativo) return null;
            return (
              <button key={f.id} type="button" aria-pressed={ativo} onClick={() => setEstado(ativo ? "todos" : f.id)} className={`h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${ativo ? "bg-tinta text-white" : "bg-[#fdf0d5] text-ambar"}`}>
                {f.nome} <span className="tabular-nums">{quantos}</span>
              </button>
            );
          })}
        </FiltroCategorias>
      </div>

      {visiveis.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center text-cinza">
          <Icone icon={PackageSearchIcon} size={40} />
          <p>{termo ? `Nenhum produto com “${procura.trim()}”.` : filtro.vazio}</p>
        </div>
      ) : (
        categorias.map((c) => {
          const doGrupo = visiveis
            .filter((p) => p.categoria === c.id)
            .sort((a, b) => (fixa[a.id] ?? urgencia(a, dias)) - (fixa[b.id] ?? urgencia(b, dias)));
          if (doGrupo.length === 0) return null;
          return (
            <section key={c.id} aria-labelledby={`grupo-${c.id}`} className="mt-6">
              <h2 id={`grupo-${c.id}`} className="font-titulo text-lg font-bold">
                {c.nome}
              </h2>
              <ul className="mt-2 grid grid-cols-1 rounded-3xl bg-white px-3 md:grid-cols-2 md:gap-x-6 xl:grid-cols-3">
                {doGrupo.map((p) => {
                  const etiqueta = etiquetas[urgencia(p, dias)];
                  return (
                    <li key={p.id} className="flex items-center gap-2 border-t border-linha py-2 first:border-t-0 md:[&:nth-child(-n+2)]:border-t-0 xl:[&:nth-child(-n+3)]:border-t-0">
                      <button type="button" onClick={() => setAberto(p.id)} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl text-left">
                        <span className="size-12 shrink-0 overflow-hidden rounded-xl">
                          <IconeProduto produto={p} size={24} />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-semibold leading-snug">{p.nome}</span>
                          <span className="flex flex-wrap items-center gap-x-2 text-sm tabular-nums text-cinza">
                            {p.quantidade > 0 && `${numero.format(p.quantidade)} ${p.unidade}`}
                            {p.validade && p.quantidade > 0 && `, validade ${dia.format(Date.parse(p.validade))}`}
                            {etiqueta && <span className={`rounded-full px-2 text-xs font-semibold leading-5 ${etiqueta.cor}`}>{etiqueta.texto}</span>}
                          </span>
                        </span>
                      </button>
                      <button type="button" onClick={() => descontar(p)} disabled={p.quantidade === 0} aria-label={`Gastar ${p.nome}`} className="grid size-11 shrink-0 place-items-center rounded-full bg-fundo disabled:opacity-35">
                        <Icone icon={MinusSignIcon} size={18} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}

      {/* Flutua acima da barra, ao alcance do polegar. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-28 z-10 mx-auto flex max-w-3xl justify-end px-4 sm:px-6 lg:bottom-8 lg:left-60 lg:max-w-6xl lg:px-10">
        <button type="button" onClick={() => setAberto("novo")} aria-label="Adicionar produto" className={`pointer-events-auto inline-flex h-14 items-center justify-center gap-2 rounded-full bg-verde font-semibold text-white shadow-lg shadow-tinta/25 ${desceu ? "w-14 lg:w-auto lg:px-6" : "px-6"}`}>
          <Icone icon={PlusSignIcon} />
          <span className={desceu ? "hidden lg:inline" : ""}>Adicionar</span>
        </button>
      </div>

      {aberto && <FolhaProduto key={aberto} produto={produtos.find((p) => p.id === aberto)} aoFechar={() => setAberto(null)} />}
    </div>
  );
}
