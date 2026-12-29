"use client";

import { useState, type FormEvent } from "react";
import { Delete02Icon, ShoppingCart01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { categorias, type CategoriaId, type Produto } from "../dados";
import { useDespensa } from "../estado";
import { Folha } from "../folha";
import { campo, Icone, ler, numero, passos } from "../ui";

export function FolhaProduto({ produto, aoFechar }: { produto?: Produto; aoFechar: () => void }) {
  const { lista, guardar, apagar, juntar, gastar } = useDespensa();
  const [erro, setErro] = useState("");
  const [gasto, setGasto] = useState("");
  const [erroGasto, setErroGasto] = useState("");

  function submeter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const texto = (nome: string) => String(dados.get(nome) ?? "").trim();
    const nome = texto("nome");
    const quantidade = ler(texto("quantidade"));
    const minimo = ler(texto("minimo"));
    if (!nome) return setErro("Escreva o nome do produto.");
    if (Number.isNaN(quantidade)) return setErro("Escreva a quantidade em números, por exemplo 2 ou 0,5.");
    if (Number.isNaN(minimo)) return setErro("Escreva em números a partir de quando avisar, por exemplo 1.");
    const unidade = texto("unidade");
    guardar({
      ...produto,
      id: produto?.id ?? crypto.randomUUID(),
      nome,
      categoria: texto("categoria") as CategoriaId,
      quantidade,
      unidade,
      minimo,
      passo: produto?.unidade === unidade ? produto.passo : passos[unidade],
      validade: texto("validade") || undefined,
    });
    aoFechar();
  }

  function descontar(valor: number) {
    if (!produto) return;
    gastar(produto, valor);
    aoFechar();
  }

  function descontarEscrito() {
    const valor = ler(gasto);
    if (!produto) return;
    if (!(valor > 0) || valor > produto.quantidade) {
      return setErroGasto(`Escreva um número até ${numero.format(produto.quantidade)}.`);
    }
    descontar(valor);
  }

  const naLista = produto ? lista.some((i) => i.produtoId === produto.id) : false;

  return (
    <Folha titulo={produto ? produto.nome : "Novo produto"} aoFechar={aoFechar}>
      {produto && produto.quantidade > 0 && (
        <div className="mt-4 rounded-3xl bg-menta p-4">
          <p className="text-sm font-semibold text-verde">
            Quanto gastou? Há {numero.format(produto.quantidade)} {produto.unidade}.
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[produto.passo, produto.passo * 2]
              .filter((v) => v < produto.quantidade)
              .map((v) => (
                <button key={v} type="button" onClick={() => descontar(v)} className="h-12 rounded-full bg-white text-sm font-semibold">
                  {numero.format(v)} {v === 1 && produto.unidade === "latas" ? "lata" : produto.unidade}
                </button>
              ))}
            <button type="button" onClick={() => descontar(produto.quantidade)} className="h-12 rounded-full bg-verde text-sm font-semibold text-white">
              Tudo
            </button>
          </div>
          <div className="mt-2 flex gap-2">
            <input aria-label={`Outra quantidade em ${produto.unidade}`} placeholder="Outra quantidade" inputMode="decimal" value={gasto} onChange={(e) => { setGasto(e.target.value); setErroGasto(""); }} className={`${campo} bg-white`} />
            <button type="button" onClick={descontarEscrito} className="h-12 shrink-0 rounded-full bg-tinta px-5 text-sm font-semibold text-white">
              Gastar
            </button>
          </div>
          <p aria-live="polite" className="mt-1 text-sm text-tomate">{erroGasto}</p>
        </div>
      )}

      <details open={!produto} className="group">
        <summary className={produto ? "mt-3 flex h-12 cursor-pointer list-none items-center justify-center rounded-full border-2 border-linha text-sm font-semibold group-open:border-verde group-open:text-verde" : "hidden"}>
          Editar produto
        </summary>

      <form onSubmit={submeter} onChange={() => setErro("")} noValidate className="mt-4 grid grid-cols-2 gap-3 text-sm font-medium">
        <label className="col-span-2 grid gap-1">
          Nome
          <input name="nome" defaultValue={produto?.nome} className={campo} />
        </label>
        <label className="col-span-2 grid gap-1">
          Categoria
          <select name="categoria" defaultValue={produto?.categoria ?? "mercearia"} className={campo}>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1">
          Quantidade
          <input name="quantidade" inputMode="decimal" defaultValue={produto ? String(produto.quantidade).replace(".", ",") : "1"} className={campo} />
        </label>
        <label className="grid gap-1">
          Unidade
          <select name="unidade" defaultValue={produto?.unidade ?? "un"} className={campo}>
            {Object.keys(passos).map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1">
          Avisar quando chegar a
          <input name="minimo" inputMode="decimal" defaultValue={produto ? String(produto.minimo).replace(".", ",") : "1"} className={campo} />
        </label>
        <label className="grid gap-1">
          Validade (opcional)
          <input name="validade" type="date" defaultValue={produto?.validade} className={campo} />
        </label>
        <p aria-live="polite" className="col-span-2 text-tomate">{erro}</p>
        <button type="submit" className="col-span-2 h-12 rounded-full bg-verde text-base font-semibold text-white">
          {produto ? "Guardar" : "Adicionar à despensa"}
        </button>
      </form>
      </details>

      {produto && (
        <div className="mt-3 flex gap-3">
          <button type="button" aria-pressed={naLista} onClick={() => { juntar(produto); aoFechar(); }} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-fundo text-sm font-semibold">
            <Icone icon={naLista ? Tick02Icon : ShoppingCart01Icon} size={18} />
            {naLista ? "Na lista" : "Juntar à lista"}
          </button>
          <button type="button" onClick={() => { apagar(produto); aoFechar(); }} className="flex h-12 items-center gap-2 rounded-full px-4 text-sm font-semibold text-tomate">
            <Icone icon={Delete02Icon} size={18} />
            Apagar
          </button>
        </div>
      )}
    </Folha>
  );
}
