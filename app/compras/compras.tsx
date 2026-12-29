"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  Camera01Icon,
  Cancel01Icon,
  MinusSignIcon,
  PlusSignIcon,
  ShoppingBasket01Icon,
  WhatsappIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { categorias, type CategoriaId, type ItemLista } from "../dados";
import { useDespensa } from "../estado";
import { campo, corCategoria, Icone, iconeCategoria, IconeProduto, ler, numero, passos } from "../ui";

const igual = (a: string, b: string) => a.localeCompare(b, "pt", { sensitivity: "base" }) === 0;

export function Compras() {
  const { produtos, falta, lista, juntar, acrescentar, marcar, mudarItem, retirar, arrumar } = useDespensa();
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");

  const conhecido = produtos.find((p) => igual(p.nome, nome.trim()));
  const sugestoes = produtos.filter((p) => (p.quantidade <= p.minimo || falta[p.id]) && !lista.some((i) => i.produtoId === p.id));
  const porComprar = lista.filter((i) => !i.comprado);
  const comprados = lista.filter((i) => i.comprado);

  const mensagem = [
    "Lista de compras:",
    ...porComprar.map((i) => `- ${i.nome}: ${numero.format(i.quantidade)} ${i.unidade}`),
  ].join("\n");

  function submeter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const texto = nome.trim();
    const quantidade = ler(String(dados.get("quantidade")));
    if (!texto) return setErro("Escreva o que quer comprar.");
    if (!(quantidade > 0)) return setErro("Escreva a quantidade em números, por exemplo 2 ou 0,5.");
    if (lista.some((i) => igual(i.nome, texto))) return setErro(`“${texto}” já está na lista.`);
    acrescentar({
      produtoId: conhecido?.id,
      nome: conhecido?.nome ?? texto,
      categoria: conhecido?.categoria ?? (dados.get("categoria") as CategoriaId),
      quantidade,
      // Um produto que já existe mantém a sua unidade, para as contas baterem certo.
      unidade: conhecido?.unidade ?? String(dados.get("unidade")),
    });
    e.currentTarget.reset();
    setNome("");
    setErro("");
  }

  function linha(item: ItemLista) {
    const produto = produtos.find((p) => p.id === item.produtoId);
    return (
      <li key={item.id} className="rounded-3xl bg-white p-2">
        <div className="flex items-center gap-2">
          <button type="button" aria-pressed={item.comprado} onClick={() => marcar(item.id)} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl text-left">
            <span className={`grid size-8 shrink-0 place-items-center rounded-full border-2 ${item.comprado ? "border-verde bg-verde text-white" : "border-linha"}`}>
              {item.comprado && <Icone icon={Tick02Icon} size={18} />}
            </span>
            <span className="size-12 shrink-0 overflow-hidden rounded-2xl">
              {produto ? (
                <IconeProduto produto={produto} size={26} />
              ) : (
                <span className={`grid size-full place-items-center ${corCategoria[item.categoria]}`}>
                  <Icone icon={iconeCategoria[item.categoria]} size={26} />
                </span>
              )}
            </span>
            <span className="min-w-0">
              <span className={`block font-semibold leading-snug ${item.comprado ? "text-cinza line-through" : ""}`}>{item.nome}</span>
            </span>
          </button>
          <button type="button" onClick={() => retirar(item)} aria-label={`Retirar ${item.nome} da lista`} className="grid size-11 shrink-0 place-items-center rounded-full text-cinza">
            <Icone icon={Cancel01Icon} size={18} />
          </button>
        </div>
        <div className="flex items-center justify-end gap-2 pr-1">
          <button type="button" onClick={() => mudarItem(item.id, -passos[item.unidade])} disabled={item.quantidade <= passos[item.unidade]} aria-label={`Menos ${item.nome}`} className="grid size-11 place-items-center rounded-full bg-fundo disabled:opacity-35">
            <Icone icon={MinusSignIcon} size={18} />
          </button>
          <span aria-live="polite" className="min-w-16 text-center text-sm font-semibold tabular-nums">
            {numero.format(item.quantidade)} {item.unidade}
          </span>
          <button type="button" onClick={() => mudarItem(item.id, passos[item.unidade])} aria-label={`Mais ${item.nome}`} className="grid size-11 place-items-center rounded-full bg-menta text-verde">
            <Icone icon={PlusSignIcon} size={18} />
          </button>
        </div>
      </li>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-32 sm:px-6 lg:max-w-6xl lg:px-10 lg:pb-12 lg:pt-2">
      <header className="py-4">
        <h1 className="font-titulo text-[2rem] font-bold leading-tight">Compras</h1>
        <p className="text-sm text-cinza">
          {porComprar.length === 0 ? "Nada por comprar" : `${porComprar.length} por comprar`}
        </p>
      </header>

      <div className="grid grid-cols-1 items-start gap-x-6 lg:grid-cols-[2fr_3fr]">
      <div>
      <form onSubmit={submeter} onChange={() => setErro("")} noValidate className="rounded-[28px] bg-white p-3">
        <label className="block">
          <span className="sr-only">O que quer comprar?</span>
          <input name="nome" list="conhecidos" autoComplete="off" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="O que quer comprar?" className={campo} />
        </label>
        <datalist id="conhecidos">
          {produtos.map((p) => (
            <option key={p.id} value={p.nome} />
          ))}
        </datalist>
        <div className="mt-2 flex gap-2">
          <label className="w-20 shrink-0">
            <span className="sr-only">Quantidade</span>
            <input name="quantidade" inputMode="decimal" defaultValue="1" className={campo} />
          </label>
          <label className="w-24 shrink-0">
            <span className="sr-only">Unidade</span>
            <select key={conhecido?.id} name="unidade" disabled={!!conhecido} defaultValue={conhecido?.unidade ?? "un"} className={`${campo} px-3`}>
              {Object.keys(passos).map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </label>
          <button type="submit" aria-label="Juntar à lista" className="ml-auto grid size-12 shrink-0 place-items-center rounded-full bg-verde text-white">
            <Icone icon={PlusSignIcon} />
          </button>
        </div>
        {/* Só se pergunta a categoria quando o produto é novo. */}
        {nome.trim() && !conhecido && (
          <label className="mt-2 block">
            <span className="px-1 text-sm font-medium">Categoria</span>
            <select name="categoria" defaultValue="mercearia" className={campo}>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </select>
          </label>
        )}
        <p aria-live="polite" className="px-1 text-sm text-tomate">{erro}</p>
      </form>

      {sugestoes.length > 0 && (
        <section aria-labelledby="sugestoes" className="mt-4 rounded-[28px] bg-menta p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 id="sugestoes" className="font-titulo text-lg font-bold">A faltar em casa</h2>
            <button type="button" onClick={() => juntar(...sugestoes)} className="h-10 rounded-full bg-verde px-4 text-sm font-semibold text-white">
              Juntar tudo
            </button>
          </div>
          <ul className="mt-3 flex flex-col gap-2">
            {sugestoes.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => juntar(p)} aria-label={`Juntar ${p.nome} à lista`} className="flex w-full items-center gap-3 rounded-2xl bg-white p-2 pr-4 text-left">
                  <span className="size-11 shrink-0 overflow-hidden rounded-xl">
                    <IconeProduto produto={p} size={22} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug">{p.nome}</span>
                    <span className={`block text-sm ${p.quantidade === 0 ? "text-tomate" : "text-ambar"}`}>
                      {falta[p.id]
                        ? `Faltam ${numero.format(falta[p.id])} ${p.unidade} para os menus`
                        : p.quantidade === 0
                          ? "Acabou"
                          : `Só ${numero.format(p.quantidade)} ${p.unidade}`}
                    </span>
                  </span>
                  <Icone icon={PlusSignIcon} size={18} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      </div>

      <div>
      <section aria-labelledby="lista" className="mt-6 lg:mt-0">
        <h2 id="lista" className="font-titulo text-xl font-bold">A minha lista</h2>
        {lista.length === 0 ? (
          <div className="mt-3 flex flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center text-cinza">
            <Icone icon={ShoppingBasket01Icon} size={40} />
            <p>A lista está vazia. Escreva um produto acima ou escolha o que falta em casa.</p>
          </div>
        ) : porComprar.length === 0 ? (
          <p className="mt-3 rounded-3xl bg-white p-5 text-center text-cinza">Já está tudo no carrinho.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">{porComprar.map(linha)}</ul>
        )}
      </section>

      {porComprar.length > 0 && (
        <a href={`https://wa.me/?text=${encodeURIComponent(mensagem)}`} target="_blank" rel="noreferrer" className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-verde font-semibold text-verde">
          <Icone icon={WhatsappIcon} size={20} />
          Enviar por WhatsApp
        </a>
      )}

      {comprados.length > 0 && (
        <section aria-labelledby="carrinho" className="mt-6">
          <h2 id="carrinho" className="font-titulo text-xl font-bold">No carrinho</h2>
          <ul className="mt-3 flex flex-col gap-2">{comprados.map(linha)}</ul>
          <button type="button" onClick={arrumar} className="mt-3 h-12 w-full rounded-full bg-tinta text-base font-semibold text-white">
            Guardar na despensa ({comprados.length})
          </button>
        </section>
      )}

      <Link href="/recibos" className="mt-6 flex w-full items-center gap-3 rounded-3xl border-2 border-dashed border-linha p-4 text-sm text-cinza">
        <Icone icon={Camera01Icon} />
        Depois das compras, leia o recibo para atualizar a despensa de uma vez.
      </Link>
      </div>
      </div>
    </div>
  );
}
