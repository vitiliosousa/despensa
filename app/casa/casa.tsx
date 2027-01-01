"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight01Icon, Cancel01Icon, PlusSignIcon, UserCircleIcon, WhatsappIcon } from "@hugeicons/core-free-icons";
import { casaDeExemplo, EU, type Papel } from "../dados";
import { useDespensa } from "../estado";
import { campo, Icone } from "../ui";

const papeis: Record<Papel, string> = { gere: "Gere a casa", ajuda: "Consulta e marca" };
const cores = ["bg-verde text-white", "bg-[#fdf0d5] text-[#8a5300]", "bg-[#dff0fb] text-[#0b5c86]", "bg-[#ede7fb] text-[#56399c]"];

const convite = `Vamos organizar a despensa de casa em conjunto? O código da nossa casa é ${casaDeExemplo.codigo}.`;

export function Casa() {
  const { membros, atividade, juntarMembro, retirarMembro, nomeCasa } = useDespensa();
  const [nome, setNome] = useState("");
  const [papel, setPapel] = useState<Papel>("ajuda");
  const [erro, setErro] = useState("");

  const cor = (id: string) => cores[Math.max(0, membros.findIndex((m) => m.id === id)) % cores.length];

  function submeter(e: FormEvent) {
    e.preventDefault();
    const limpo = nome.trim();
    if (!limpo) return setErro("Escreva o nome da pessoa.");
    if (membros.some((m) => m.nome.localeCompare(limpo, "pt", { sensitivity: "base" }) === 0)) {
      return setErro(`Já há uma pessoa chamada ${limpo}.`);
    }
    juntarMembro({ nome: limpo, papel });
    setNome("");
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-32 sm:px-6 lg:max-w-6xl lg:px-10 lg:pb-12 lg:pt-2">
      <header className="py-4">
        <h1 className="font-titulo text-[2rem] font-bold leading-tight">A minha casa</h1>
        <p className="text-sm text-cinza">{nomeCasa}, {membros.length} {membros.length === 1 ? "pessoa" : "pessoas"}</p>
        <p className="mt-1 text-sm text-ambar">Demonstração: ainda não há contas e nada é partilhado entre telemóveis.</p>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <div>
          <section aria-labelledby="membros">
            <h2 id="membros" className="font-titulo text-xl font-bold">Membros</h2>
            <ul className="mt-3 flex flex-col gap-2">
              {membros.map((m) => (
                <li key={m.id} className="flex items-center gap-3 rounded-3xl bg-white p-2">
                  <span aria-hidden="true" className={`grid size-12 shrink-0 place-items-center rounded-full font-titulo text-lg font-bold ${cor(m.id)}`}>
                    {m.nome[0].toLocaleUpperCase("pt")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{m.nome}</span>
                    <span className="block text-sm text-cinza">{papeis[m.papel]}</span>
                  </span>
                  {m.id !== EU && (
                    <button type="button" onClick={() => retirarMembro(m)} aria-label={`Retirar ${m.nome} da casa`} className="grid size-11 shrink-0 place-items-center rounded-full text-cinza">
                      <Icone icon={Cancel01Icon} size={18} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <details className="group mt-3">
            <summary className="flex h-12 cursor-pointer list-none items-center justify-center gap-2 rounded-full bg-menta text-sm font-semibold text-verde">
              <Icone icon={PlusSignIcon} size={18} />
              Juntar pessoa
            </summary>
          <form onSubmit={submeter} noValidate className="mt-2 rounded-[28px] bg-white p-3">
            <label className="block">
              <span className="sr-only">Nome da pessoa</span>
              <input value={nome} onChange={(e) => { setNome(e.target.value); setErro(""); }} placeholder="Nome da pessoa" className={campo} />
            </label>
            <div className="mt-2 flex gap-2">
              <label className="min-w-0 flex-1">
                <span className="sr-only">Papel</span>
                <select value={papel} onChange={(e) => setPapel(e.target.value as Papel)} className={campo}>
                  {Object.entries(papeis).map(([id, texto]) => (
                    <option key={id} value={id}>{texto}</option>
                  ))}
                </select>
              </label>
              <button type="submit" className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-verde px-5 text-sm font-semibold text-white">
                <Icone icon={PlusSignIcon} size={18} />
                Juntar
              </button>
            </div>
            <p aria-live="polite" className="px-1 text-sm text-tomate">{erro}</p>
          </form>
          </details>

          <a href={`https://wa.me/?text=${encodeURIComponent(convite)}`} target="_blank" rel="noreferrer" className="mt-3 flex h-12 items-center justify-center gap-2 rounded-full border-2 border-verde font-semibold text-verde">
            <Icone icon={WhatsappIcon} size={20} />
            Convidar por WhatsApp
          </a>
          <p className="mt-2 text-center text-sm text-cinza">
            Código da casa: <strong className="text-tinta">{casaDeExemplo.codigo}</strong>
          </p>
        </div>

        <div>
          <section aria-labelledby="atividade">
            <h2 id="atividade" className="font-titulo text-xl font-bold">Actividade recente</h2>
            <ul className="mt-3 rounded-[28px] bg-white px-4">
              {atividade.map((a) => {
                const quem = membros.find((m) => m.id === a.membroId)?.nome ?? "Alguém que saiu";
                return (
                  <li key={a.id} className="flex items-start gap-3 border-t border-linha py-3 first:border-t-0">
                    <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold ${cor(a.membroId)}`}>
                      {quem[0]}
                    </span>
                    <span className="min-w-0">
                      <span className="block leading-snug"><strong>{quem}</strong> {a.texto}</span>
                      <span className="block text-sm text-cinza">{a.quando}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <Link href="/perfil" className="mt-4 flex h-14 items-center gap-3 rounded-[28px] bg-white px-4 font-semibold">
            <span className="text-verde"><Icone icon={UserCircleIcon} /></span>
            <span className="flex-1">Perfil e definições</span>
            <Icone icon={ArrowRight01Icon} size={20} />
          </Link>
        </div>
      </div>
    </div>
  );
}
