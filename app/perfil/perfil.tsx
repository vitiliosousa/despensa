"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft01Icon, ArrowRight01Icon, Logout03Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import type { TipoAviso } from "../dados";
import { useDespensa } from "../estado";
import { campo, Icone, ler } from "../ui";

const tipos: { id: TipoAviso; nome: string; texto: string }[] = [
  { id: "acabar", nome: "Produtos a acabar", texto: "Quando algo acaba ou está quase no fim." },
  { id: "validade", nome: "Validade", texto: "Antes de um produto passar do prazo." },
  { id: "refeicoes", nome: "Refeições", texto: "Quando falta algo para hoje ou amanhã." },
  { id: "orcamento", nome: "Orçamento", texto: "A partir de 80% do valor do mês." },
  { id: "familia", nome: "A família", texto: "O que os outros fazem na casa." },
];

const cartao = "mt-3 rounded-[28px] bg-white p-4";
const botao = "h-12 rounded-full bg-verde font-semibold text-white";

export function Definicoes() {
  const { perfil, guardarPerfil, preferencias, definirPreferencias, nomeCasa, mudarNomeCasa, orcamento, definirOrcamento, avisar } = useDespensa();
  const router = useRouter();
  const [erros, setErros] = useState({ perfil: "", senha: "", casa: "" });
  const raiz = useRef<HTMLDivElement>(null);

  // O Next esconde o ecrã em vez de o desmontar: ao sair, largar o que ficou por guardar.
  useLayoutEffect(() => {
    const ecra = raiz.current;
    return () => {
      ecra?.querySelectorAll("form").forEach((f) => f.reset());
      ecra?.querySelectorAll("details").forEach((d) => (d.open = false));
      setErros({ perfil: "", senha: "", casa: "" });
    };
  }, []);

  const erro = (campoErro: keyof typeof erros, texto: string) => setErros((atuais) => ({ ...atuais, [campoErro]: texto }));
  const valores = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    return (nome: string) => String(dados.get(nome) ?? "").trim();
  };

  function submeterPerfil(e: FormEvent<HTMLFormElement>) {
    const texto = valores(e);
    if (!texto("nome")) return erro("perfil", "Escreva o seu nome.");
    if (!/^\S+@\S+\.\S+$/.test(texto("email"))) return erro("perfil", "Escreva um email válido, por exemplo nome@exemplo.com.");
    guardarPerfil({ nome: texto("nome"), email: texto("email") });
    avisar("Perfil guardado");
  }

  function submeterSenha(e: FormEvent<HTMLFormElement>) {
    const formulario = e.currentTarget;
    const texto = valores(e);
    if (!texto("atual")) return erro("senha", "Escreva a palavra-passe actual.");
    if (texto("nova").length < 8) return erro("senha", "A palavra-passe nova tem pelo menos 8 caracteres.");
    if (texto("nova") !== texto("repetir")) return erro("senha", "As duas palavras-passe novas não são iguais.");
    formulario.reset();
    formulario.closest("details")!.open = false;
    avisar("Palavra-passe mudada");
  }

  function submeterCasa(e: FormEvent<HTMLFormElement>) {
    const texto = valores(e);
    const valor = ler(texto("orcamento"));
    if (!texto("casa")) return erro("casa", "Dê um nome à casa.");
    if (!(valor > 0)) return erro("casa", "Escreva o orçamento em meticais, por exemplo 12000.");
    mudarNomeCasa(texto("casa"));
    definirOrcamento(valor);
    avisar("Definições da casa guardadas");
  }

  return (
    <div ref={raiz} className="mx-auto w-full max-w-3xl px-4 pb-32 sm:px-6 lg:max-w-6xl lg:px-10 lg:pb-12 lg:pt-2">
      <header className="flex items-center gap-3 py-4">
        <Link href="/casa" aria-label="Voltar à minha casa" className="grid size-11 shrink-0 place-items-center rounded-full bg-white lg:hidden">
          <Icone icon={ArrowLeft01Icon} />
        </Link>
        <div className="min-w-0">
          <h1 className="font-titulo text-2xl font-bold leading-tight lg:text-[2rem]">Perfil e definições</h1>
          <p className="truncate text-sm text-cinza">{perfil.email}</p>
        </div>
      </header>
      <p className="text-sm text-ambar">Demonstração: ainda não há contas, e recarregar a página repõe tudo.</p>

      <div className="mt-4 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <section aria-labelledby="perfil">
            <h2 id="perfil" className="font-titulo text-xl font-bold">O meu perfil</h2>
            <form key={`${perfil.nome}|${perfil.email}`} onSubmit={submeterPerfil} onChange={() => erro("perfil", "")} noValidate className={`${cartao} grid gap-3 text-sm font-medium`}>
              <label className="grid gap-1">
                Nome
                <input name="nome" autoComplete="given-name" defaultValue={perfil.nome} className={campo} />
              </label>
              <label className="grid gap-1">
                Email
                <input name="email" type="email" autoComplete="email" defaultValue={perfil.email} className={campo} />
              </label>
              <p aria-live="polite" className="text-tomate empty:hidden">{erros.perfil}</p>
              <button type="submit" className={botao}>Guardar perfil</button>
            </form>

            <details className="mt-2 rounded-[28px] bg-white px-4">
              <summary className="flex h-14 cursor-pointer list-none items-center justify-between font-semibold">
                Mudar a palavra-passe
                <Icone icon={ArrowRight01Icon} size={20} />
              </summary>
              <form onSubmit={submeterSenha} onChange={() => erro("senha", "")} noValidate className="grid gap-3 pb-4 text-sm font-medium">
                <label className="grid gap-1">
                  Palavra-passe actual
                  <input name="atual" type="password" autoComplete="current-password" className={campo} />
                </label>
                <label className="grid gap-1">
                  Palavra-passe nova, pelo menos 8 caracteres
                  <input name="nova" type="password" autoComplete="new-password" className={campo} />
                </label>
                <label className="grid gap-1">
                  Repetir a nova
                  <input name="repetir" type="password" autoComplete="new-password" className={campo} />
                </label>
                <p aria-live="polite" className="text-tomate empty:hidden">{erros.senha}</p>
                <button type="submit" className={botao}>Mudar palavra-passe</button>
              </form>
            </details>
          </section>

          <section aria-labelledby="casa">
            <h2 id="casa" className="font-titulo text-xl font-bold">A casa</h2>
            <form key={`${nomeCasa}|${orcamento}`} onSubmit={submeterCasa} onChange={() => erro("casa", "")} noValidate className={`${cartao} grid gap-3 text-sm font-medium`}>
              <label className="grid gap-1">
                Nome da casa
                <input name="casa" defaultValue={nomeCasa} className={campo} />
              </label>
              <label className="grid gap-1">
                Orçamento por mês, em MT
                <input name="orcamento" inputMode="decimal" defaultValue={orcamento} className={campo} />
              </label>
              <p aria-live="polite" className="text-tomate empty:hidden">{erros.casa}</p>
              <button type="submit" className={botao}>Guardar casa</button>
            </form>
            <Link href="/casa" className="mt-2 flex h-14 items-center gap-3 rounded-[28px] bg-white px-4 font-semibold">
              <span className="text-verde"><Icone icon={UserGroupIcon} /></span>
              <span className="flex-1">Membros e convites</span>
              <Icone icon={ArrowRight01Icon} size={20} />
            </Link>
          </section>
        </div>

        <div>
          <section aria-labelledby="avisos">
            <h2 id="avisos" className="font-titulo text-xl font-bold">O que avisar</h2>
            <ul className="mt-3 rounded-[28px] bg-white px-4">
              {tipos.map((t) => (
                <li key={t.id} className="border-t border-linha first:border-t-0">
                  <label className="flex cursor-pointer items-center gap-3 py-3">
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{t.nome}</span>
                      <span className="block text-sm text-cinza">{t.texto}</span>
                    </span>
                    <input type="checkbox" role="switch" checked={preferencias.avisos[t.id]} onChange={(e) => definirPreferencias({ ...preferencias, avisos: { ...preferencias.avisos, [t.id]: e.target.checked } })} className="size-6 shrink-0 accent-verde" />
                  </label>
                </li>
              ))}
            </ul>
            <label className={`${cartao} grid gap-1 text-sm font-medium`}>
              Avisar da validade com quanta antecedência
              <select value={preferencias.diasValidade} onChange={(e) => definirPreferencias({ ...preferencias, diasValidade: Number(e.target.value) })} className={campo}>
                <option value={1}>1 dia antes</option>
                <option value={3}>3 dias antes</option>
                <option value={7}>7 dias antes</option>
                <option value={14}>14 dias antes</option>
              </select>
            </label>
            <p className="mt-2 px-1 text-sm text-cinza">As notificações aparecem só dentro da app.</p>
          </section>

          <button type="button" onClick={() => router.push("/entrar")} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white font-semibold text-tomate">
            <Icone icon={Logout03Icon} size={20} />
            Sair
          </button>
        </div>
      </div>
    </div>
  );
}
