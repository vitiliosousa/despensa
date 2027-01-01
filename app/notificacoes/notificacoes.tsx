"use client";

import Link from "next/link";
import {
  Alert02Icon,
  ArrowLeft01Icon,
  ChefHatIcon,
  Notification03Icon,
  PackageIcon,
  PlusSignIcon,
  Settings01Icon,
  UserGroupIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import { useNotificacoes, type Notificacao } from "../avisos";
import type { TipoAviso } from "../dados";
import { useDespensa } from "../estado";
import { OQueAvisar } from "../perfil/o-que-avisar";
import { Icone } from "../ui";

const aspeto: Record<TipoAviso, { icone: typeof PackageIcon; cor: string }> = {
  validade: { icone: Alert02Icon, cor: "bg-[#fdf0d5] text-[#8a5300]" },
  refeicoes: { icone: ChefHatIcon, cor: "bg-[#fdf0d5] text-[#8a5300]" },
  orcamento: { icone: Wallet01Icon, cor: "bg-[#fde4e1] text-[#a8291f]" },
  acabar: { icone: PackageIcon, cor: "bg-menta text-verde" },
  familia: { icone: UserGroupIcon, cor: "bg-[#dff0fb] text-[#0b5c86]" },
};

export function Notificacoes() {
  const { lidas, marcarLidas, juntar } = useDespensa();
  const { notificacoes, porLer } = useNotificacoes();

  const grupos = [
    { titulo: "Novas", itens: notificacoes.filter((n) => !lidas.includes(n.id)) },
    { titulo: "Já vistas", itens: notificacoes.filter((n) => lidas.includes(n.id)) },
  ];

  const linha = (n: Notificacao, nova: boolean) => (
    <li key={n.id} className="flex items-center gap-2 rounded-3xl bg-white p-2">
      <Link href={n.href} onClick={() => marcarLidas(n.id)} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl">
        <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${aspeto[n.tipo].cor}`}>
          <Icone icon={aspeto[n.tipo].icone} />
        </span>
        <span className="min-w-0 flex-1">
          <span className={`block leading-snug ${nova ? "font-bold" : "font-medium"}`}>{n.titulo}</span>
          <span className="block text-sm text-cinza">{n.texto}</span>
        </span>
        {nova && <span className="size-2.5 shrink-0 rounded-full bg-verde"><span className="sr-only">Nova</span></span>}
      </Link>
      {n.produto && (
        <button type="button" onClick={() => juntar(n.produto!)} aria-label={`Juntar ${n.produto.nome} à lista`} className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-tinta px-4 text-sm font-semibold text-white">
          <Icone icon={PlusSignIcon} size={16} />
          Lista
        </button>
      )}
    </li>
  );

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-32 sm:px-6 lg:max-w-6xl lg:px-10 lg:pb-12 lg:pt-2">
      <header className="flex items-center gap-3 py-4">
        <Link href="/" aria-label="Voltar ao Hoje" className="grid size-11 shrink-0 place-items-center rounded-full bg-white lg:hidden">
          <Icone icon={ArrowLeft01Icon} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="font-titulo text-2xl font-bold leading-tight lg:text-[2rem]">Notificações</h1>
          <p className="text-sm text-cinza">{porLer === 0 ? "Nada de novo" : `${porLer} por ver`}</p>
        </div>
        <Link href="/perfil" aria-label="Escolher o que avisar" className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-verde lg:hidden">
          <Icone icon={Settings01Icon} />
        </Link>
      </header>

      <div className="lg:grid lg:grid-cols-3 lg:items-start lg:gap-6">
        <div className="lg:col-span-2">
          {porLer > 0 && (
            <button type="button" onClick={() => marcarLidas(...notificacoes.map((n) => n.id))} className="h-11 rounded-full px-2 text-sm font-semibold text-verde">
              Marcar todas como vistas
            </button>
          )}

          {notificacoes.length === 0 ? (
            <div className="mt-4 flex flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center text-cinza">
              <Icone icon={Notification03Icon} size={40} />
              <p>Não há notificações. Avisamos quando algo estiver a acabar ou a expirar.</p>
            </div>
          ) : (
            grupos.map((g) =>
              g.itens.length === 0 ? null : (
                <section key={g.titulo} aria-label={g.titulo} className="mt-4">
                  <h2 className="font-titulo text-xl font-bold">{g.titulo}</h2>
                  <ul className="mt-3 flex flex-col gap-2">{g.itens.map((n) => linha(n, g.titulo === "Novas"))}</ul>
                </section>
              ),
            )
          )}
        </div>

        {/* No telemóvel abre-se pelo botão de definições do cabeçalho. */}
        <aside aria-labelledby="avisos" className="hidden lg:block">
          <h2 id="avisos" className="font-titulo text-xl font-bold">O que avisar</h2>
          <OQueAvisar />
          <Link href="/perfil" className="mt-2 inline-flex h-11 items-center px-2 text-sm font-semibold text-verde">
            Mais definições
          </Link>
        </aside>
      </div>
    </div>
  );
}
