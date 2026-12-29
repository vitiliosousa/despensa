"use client";

import Link from "next/link";
import { useLayoutEffect, useState, type FormEvent } from "react";
import {
  Camera01Icon,
  Delete02Icon,
  MinusSignIcon,
  PlusSignIcon,
  ShoppingBasket01Icon,
  Tick02Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import { categorias, type CategoriaId, type ItemLista } from "../dados";
import { useDespensa } from "../estado";
import { campo, corCategoria, Icone, iconeCategoria, IconeProduto, ler, numero, passos } from "../ui";

const igual = (a: string, b: string) => a.localeCompare(b, "pt", { sensitivity: "base" }) === 0;

export function Compras() {
  const { produtos, falta, lista, juntar, acrescentar, marcar, mudarItem, retirar, arrumar } = useDespensa();
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  // Produto da lista com os controlos de quantidade à vista.
  const [aEditar, setAEditar] = useState<string | null>(null);

  // O Next esconde o ecrã em vez de o desmontar: voltar sempre com a lista arrumada.
  useLayoutEffect(() => () => setAEditar(null), []);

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
    const quantidade = ler(String(dados.get("quantidade") ?? "1"));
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
    const aberta = aEditar === item.id;
    return (
      <li key={item.id} className="border-t border-linha first:border-t-0">
        <div className="flex items-center gap-2 py-2">
          {/* Toda a zona do nome marca o produto: é o gesto mais usado no supermercado. */}
          <button type="button" aria-pressed={item.comprado} onClick={() => { setAEditar(null); marcar(item.id); }} className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-2xl text-left">
            <span className={`grid size-7 shrink-0 place-items-center rounded-full border-2 ${item.comprado ? "border-verde bg-verde text-white" : "border-cinza/40"}`}>
              {item.comprado && <Icone icon={Tick02Icon} size={16} />}
            </span>
            <span className="size-11 shrink-0 overflow-hidden rounded-xl">
              {produto ? (
                <IconeProduto produto={produto} size={22} />
              ) : (
                <span className={`grid size-full place-items-center ${corCategoria[item.categoria]}`}>
                  <Icone icon={iconeCategoria[item.categoria]} size={22} />
                </span>
              )}
            </span>
            <span className={`min-w-0 font-semibold leading-snug ${item.comprado ? "text-cinza line-through" : ""}`}>{item.nome}</span>
          </button>
          <button type="button" aria-expanded={aberta} aria-label={`Alterar quantidade de ${item.nome}: ${numero.format(item.quantidade)} ${item.unidade}`} onClick={() => setAEditar(aberta ? null : item.id)} className={`h-11 shrink-0 rounded-full px-4 text-sm font-semibold tabular-nums ${aberta ? "bg-tinta text-white" : "bg-fundo"}`}>
            {numero.format(item.quantidade)} {item.unidade}
          </button>
        </div>
        {aberta && (
          <div className="flex items-center gap-2 pb-3">
            <button type="button" onClick={() => mudarItem(item.id, -passos[item.unidade])} disabled={item.quantidade <= passos[item.unidade]} aria-label={`Menos ${item.nome}`} className="grid size-11 place-items-center rounded-full bg-fundo disabled:opacity-35">
              <Icone icon={MinusSignIcon} size={18} />
            </button>
            <button type="button" onClick={() => mudarItem(item.id, passos[item.unidade])} aria-label={`Mais ${item.nome}`} className="grid size-11 place-items-center rounded-full bg-menta text-verde">
              <Icone icon={PlusSignIcon} size={18} />
            </button>
            <button type="button" onClick={() => retirar(item)} className="ml-auto flex h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-tomate">
              <Icone icon={Delete02Icon} size={18} />
              Retirar da lista
            </button>
          </div>
        )}
      </li>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-32 sm:px-6 lg:max-w-6xl lg:px-10 lg:pb-12 lg:pt-2">
      <header className="flex items-center justify-between gap-3 py-4">
        <div>
          <h1 className="font-titulo text-[2rem] font-bold leading-tight">Compras</h1>
          <p className="text-sm text-cinza">
            {porComprar.length === 0 ? "Nada por comprar" : `${porComprar.length} por comprar`}
          </p>
        </div>
        {porComprar.length > 0 && (
          <a href={`https://wa.me/?text=${encodeURIComponent(mensagem)}`} target="_blank" rel="noreferrer" aria-label="Enviar a lista por WhatsApp" className="flex h-12 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-verde">
            <Icone icon={WhatsappIcon} size={20} />
            Enviar
          </a>
        )}
      </header>

      <div className="grid grid-cols-1 items-start gap-x-6 lg:grid-cols-[2fr_3fr]">
        <div className="min-w-0">
          <form onSubmit={submeter} onChange={() => setErro("")} noValidate className="rounded-[28px] bg-white p-2">
            <div className="flex gap-2">
              <label className="min-w-0 flex-1">
                <span className="sr-only">O que quer comprar?</span>
                <input name="nome" list="conhecidos" autoComplete="off" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="O que quer comprar?" className="h-12 w-full rounded-full bg-transparent px-4 text-base" />
              </label>
              <button type="submit" aria-label="Juntar à lista" className="grid size-12 shrink-0 place-items-center rounded-full bg-verde text-white">
                <Icone icon={PlusSignIcon} />
              </button>
            </div>
            <datalist id="conhecidos">
              {produtos.map((p) => (
                <option key={p.id} value={p.nome} />
              ))}
            </datalist>
            {/* Os detalhes só aparecem quando há algo escrito. */}
            {nome.trim() && (
              <div className="mt-2 grid grid-cols-[5rem_6rem_minmax(0,1fr)] gap-2">
                <input name="quantidade" aria-label="Quantidade" inputMode="decimal" defaultValue="1" className={campo} />
                <select key={conhecido?.id} name="unidade" aria-label="Unidade" disabled={!!conhecido} defaultValue={conhecido?.unidade ?? "un"} className={`${campo} px-3`}>
                  {Object.keys(passos).map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
                {!conhecido && (
                  <select name="categoria" aria-label="Categoria" defaultValue="mercearia" className={`${campo} px-3`}>
                    {categorias.map((c) => (
                      <option key={c.id} value={c.id}>{c.nome}</option>
                    ))}
                  </select>
                )}
              </div>
            )}
            <p aria-live="polite" className="px-3 text-sm text-tomate">{erro}</p>
          </form>

          {sugestoes.length > 0 && (
            <section aria-labelledby="sugestoes" className="mt-4">
              <div className="flex items-center justify-between gap-3">
                <h2 id="sugestoes" className="font-titulo text-lg font-bold">A faltar em casa</h2>
                {sugestoes.length > 1 && (
                  <button type="button" onClick={() => juntar(...sugestoes)} className="h-11 rounded-full px-3 text-sm font-semibold text-verde">
                    Juntar tudo
                  </button>
                )}
              </div>
              <ul className="sem-barra -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0 lg:flex-col">
                {sugestoes.map((p) => (
                  <li key={p.id} className="shrink-0">
                    <button type="button" onClick={() => juntar(p)} aria-label={`Juntar ${p.nome} à lista`} className="flex w-full items-center gap-3 rounded-2xl bg-menta p-2 pr-3 text-left">
                      <span className="size-10 shrink-0 overflow-hidden rounded-xl bg-white">
                        <IconeProduto produto={p} size={20} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{p.nome}</span>
                        <span className={`block text-xs font-medium ${p.quantidade === 0 ? "text-tomate" : "text-ambar"}`}>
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

        <div className="min-w-0">
          {lista.length === 0 ? (
            <div className="mt-6 flex flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center text-cinza lg:mt-0">
              <Icone icon={ShoppingBasket01Icon} size={40} />
              <p>A lista está vazia. Escreva um produto ou toque no que falta em casa.</p>
            </div>
          ) : (
            <>
              <div className="mt-6 lg:mt-0">
                <p id="progresso" className="text-sm font-semibold">
                  {comprados.length} de {lista.length} no carrinho
                </p>
                <div role="progressbar" aria-labelledby="progresso" aria-valuemin={0} aria-valuemax={lista.length} aria-valuenow={comprados.length} className="mt-2 h-2 overflow-hidden rounded-full bg-linha">
                  <div className="h-full rounded-full bg-verde transition-[width]" style={{ width: `${(comprados.length / lista.length) * 100}%` }} />
                </div>
              </div>

              {porComprar.length === 0 && <p className="mt-3 rounded-3xl bg-white p-5 text-center text-cinza">Já está tudo no carrinho.</p>}

              {/* Agrupado por categoria, como as secções do supermercado. */}
              {categorias.map((c) => {
                const doGrupo = porComprar.filter((i) => i.categoria === c.id);
                if (doGrupo.length === 0) return null;
                return (
                  <section key={c.id} aria-labelledby={`compras-${c.id}`} className="mt-4">
                    <h2 id={`compras-${c.id}`} className="text-sm font-semibold text-cinza">{c.nome}</h2>
                    <ul className="mt-1 rounded-3xl bg-white px-3">{doGrupo.map(linha)}</ul>
                  </section>
                );
              })}
            </>
          )}

          {comprados.length > 0 && (
            <section aria-labelledby="carrinho" className="mt-6">
              <h2 id="carrinho" className="text-sm font-semibold text-cinza">No carrinho</h2>
              <ul className="mt-1 rounded-3xl bg-white px-3">{comprados.map(linha)}</ul>
              <Link href="/recibos" className="mt-2 flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-verde">
                <Icone icon={Camera01Icon} size={18} />
                Em vez disso, ler o recibo
              </Link>
              <button type="button" onClick={arrumar} className="sticky bottom-28 z-10 mt-2 h-12 w-full rounded-full bg-tinta text-base font-semibold text-white shadow-lg shadow-tinta/25 lg:bottom-6">
                Guardar na despensa ({comprados.length})
              </button>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
