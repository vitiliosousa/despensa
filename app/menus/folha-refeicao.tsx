"use client";

import { useState, type FormEvent } from "react";
import { Cancel01Icon, ChefHatIcon, Delete02Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import type { Momento, Prato, Refeicao } from "../dados";
import { useDespensa } from "../estado";
import { Folha } from "../folha";
import { campo, Icone, ler, numero } from "../ui";
import { momentos } from "./menus";

type Linha = { chave: string; produtoId: string; quantidade: string };

export function FolhaRefeicao({
  data,
  momento,
  refeicao,
  aoFechar,
}: {
  data: string;
  momento: Momento;
  refeicao?: Refeicao;
  aoFechar: () => void;
}) {
  const { produtos, pratos, guardarRefeicao, apagarRefeicao, apagarPrato } = useDespensa();
  const [nome, setNome] = useState(refeicao?.nome ?? "");
  const [quando, setQuando] = useState(momento);
  const [erro, setErro] = useState("");
  const [comoPrato, setComoPrato] = useState(false);
  const [linhas, setLinhas] = useState<Linha[]>(() =>
    (refeicao?.ingredientes ?? [])
      .filter((i) => produtos.some((p) => p.id === i.produtoId))
      .map((i) => ({ chave: i.produtoId, produtoId: i.produtoId, quantidade: String(i.quantidade).replace(".", ",") })),
  );

  const mudarLinha = (chave: string, novo: Partial<Linha>) => {
    setErro("");
    setLinhas((atuais) => atuais.map((l) => (l.chave === chave ? { ...l, ...novo } : l)));
  };

  function submeter(e: FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return setErro("Escreva o nome do prato.");
    const escolhidas = linhas.filter((l) => l.produtoId);
    if (escolhidas.some((l) => !(ler(l.quantidade) > 0))) {
      return setErro("Escreva a quantidade de cada ingrediente em números.");
    }
    guardarRefeicao({
      id: refeicao?.id ?? crypto.randomUUID(),
      data,
      momento: quando,
      nome: nome.trim(),
      ingredientes: escolhidas.map((l) => ({ produtoId: l.produtoId, quantidade: ler(l.quantidade) })),
      cozinhada: refeicao?.cozinhada ?? false,
    }, comoPrato);
    aoFechar();
  }

  function planear(prato: Prato) {
    guardarRefeicao({
      id: crypto.randomUUID(),
      data,
      momento: quando,
      nome: prato.nome,
      ingredientes: prato.ingredientes,
      cozinhada: false,
    });
    aoFechar();
  }

  return (
    <Folha titulo={refeicao ? "Editar refeição" : "Planear refeição"} aoFechar={aoFechar}>
      {!refeicao && pratos.length > 0 && (
        <section aria-labelledby="nossos-pratos" className="mt-4">
          <h3 id="nossos-pratos" className="text-sm font-semibold">Os nossos pratos, um toque para planear</h3>
          <ul className="mt-2 flex flex-col gap-2">
            {pratos.map((prato) => {
              const falta = prato.ingredientes
                .map((i) => ({ i, p: produtos.find((x) => x.id === i.produtoId) }))
                .filter(({ i, p }) => p && p.quantidade < i.quantidade)
                .map(({ p }) => p!.nome);
              return (
                <li key={prato.id} className="flex items-center gap-1 rounded-2xl bg-fundo pr-1">
                  <button type="button" onClick={() => planear(prato)} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl p-2 text-left">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-ambar">
                      <Icone icon={ChefHatIcon} size={20} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold">{prato.nome}</span>
                      <span className={`block text-sm ${falta.length ? "text-tomate" : "text-verde"}`}>
                        {falta.length ? `Falta: ${falta.join(", ")}` : "Há tudo em casa"}
                      </span>
                    </span>
                  </button>
                  <button type="button" onClick={() => apagarPrato(prato)} aria-label={`Apagar ${prato.nome} dos nossos pratos`} className="grid size-11 shrink-0 place-items-center rounded-full text-cinza">
                    <Icone icon={Delete02Icon} size={18} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <details open={!!refeicao || pratos.length === 0} className="group">
        <summary className={!refeicao && pratos.length > 0 ? "mt-3 flex h-12 cursor-pointer list-none items-center justify-center rounded-full border-2 border-linha text-sm font-semibold group-open:border-verde group-open:text-verde" : "hidden"}>
          Escrever outro prato
        </summary>

      <form onSubmit={submeter} noValidate className="mt-4 grid gap-3 text-sm font-medium">
        <label className="grid gap-1">
          Prato
          <input value={nome} onChange={(e) => { setNome(e.target.value); setErro(""); }} placeholder="Por exemplo, caril de frango" className={campo} />
        </label>
        <label className="grid gap-1">
          Refeição
          <select value={quando} onChange={(e) => setQuando(e.target.value as Momento)} className={campo}>
            {momentos.map((m) => (
              <option key={m.id} value={m.id}>{m.nome}</option>
            ))}
          </select>
        </label>

        <fieldset className="grid gap-2">
          <legend className="mb-1">Ingredientes da despensa</legend>
          {linhas.map((l, n) => {
            const produto = produtos.find((p) => p.id === l.produtoId);
            const unidade = produto?.unidade;
            const naoChega = produto && !refeicao?.cozinhada && ler(l.quantidade) > produto.quantidade;
            return (
              <div key={l.chave}>
              <div className="flex items-center gap-2">
                <select aria-label={`Ingrediente ${n + 1}`} value={l.produtoId} onChange={(e) => mudarLinha(l.chave, { produtoId: e.target.value })} className={`${campo} flex-1 px-3`}>
                  <option value="">Escolher</option>
                  {produtos
                    .filter((p) => p.id === l.produtoId || !linhas.some((x) => x.produtoId === p.id))
                    .map((p) => (
                      <option key={p.id} value={p.id}>{p.nome}</option>
                    ))}
                </select>
                <input aria-label={`Quantidade do ingrediente ${n + 1}`} inputMode="decimal" value={l.quantidade} onChange={(e) => mudarLinha(l.chave, { quantidade: e.target.value })} className={`${campo} w-16! shrink-0 px-3`} />
                <span className="w-8 shrink-0 text-cinza">{unidade}</span>
                <button type="button" onClick={() => setLinhas(linhas.filter((x) => x.chave !== l.chave))} aria-label={`Retirar ingrediente ${n + 1}`} className="grid size-11 shrink-0 place-items-center rounded-full text-cinza">
                  <Icone icon={Cancel01Icon} size={18} />
                </button>
              </div>
              {naoChega && <p className="mt-1 text-tomate">Só há {numero.format(produto.quantidade)} {produto.unidade} em casa.</p>}
              </div>
            );
          })}
          <button type="button" onClick={() => setLinhas([...linhas, { chave: crypto.randomUUID(), produtoId: "", quantidade: "1" }])} className="flex h-11 items-center justify-center gap-2 rounded-full bg-menta font-semibold text-verde">
            <Icone icon={PlusSignIcon} size={18} />
            Ingrediente
          </button>
        </fieldset>

        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={comoPrato} onChange={(e) => setComoPrato(e.target.checked)} className="size-5 accent-verde" />
          Guardar nos nossos pratos
        </label>

        <p aria-live="polite" className="text-tomate">{erro}</p>
        <button type="submit" className="h-12 rounded-full bg-verde text-base font-semibold text-white">
          {refeicao ? "Guardar" : "Juntar ao menu"}
        </button>
      </form>
      </details>

      {refeicao && (
        <button type="button" onClick={() => { apagarRefeicao(refeicao); aoFechar(); }} className="mx-auto mt-3 flex h-12 items-center gap-2 px-4 text-sm font-semibold text-tomate">
          <Icone icon={Delete02Icon} size={18} />
          Retirar do menu
        </button>
      )}
    </Folha>
  );
}
