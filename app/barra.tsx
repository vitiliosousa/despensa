"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar03Icon,
  Camera01Icon,
  Home01Icon,
  Notification03Icon,
  PackageIcon,
  ShoppingCart01Icon,
  UserCircleIcon,
  UserGroupIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import { useNotificacoes } from "./avisos";
import { useDespensa } from "./estado";
import logo from "./icon.svg";
import { Icone } from "./ui";

export function Barra() {
  const caminho = usePathname();
  const { aviso, lista } = useDespensa();
  const { porLer } = useNotificacoes();
  const porComprar = lista.filter((i) => !i.comprado).length;
  const ligacao = (href: string) => ({
    href,
    "aria-current": caminho === href ? ("page" as const) : undefined,
    className: `relative flex min-h-11 flex-col items-center justify-center gap-1 lg:h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-2xl lg:px-4 ${caminho === href ? "text-verde lg:bg-menta" : "lg:hover:bg-fundo"}`,
  });

  return (
    <>
      <div role="status" className={`pointer-events-none fixed inset-x-4 z-30 flex justify-center lg:left-60 ${caminho === "/despensa" ? "bottom-44 lg:bottom-28" : "bottom-28 lg:bottom-8"}`}>
        {aviso && (
          <span className="flex items-center gap-4 rounded-full bg-tinta px-5 py-3 text-sm font-medium text-white">
            {aviso.texto}
            {aviso.anular && (
              <button type="button" onClick={aviso.anular} className="pointer-events-auto font-bold text-[#8fe3a8] underline">
                Anular
              </button>
            )}
          </span>
        )}
      </div>

      <nav aria-label="Principal" className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 mx-auto grid max-w-md grid-cols-5 items-center rounded-[28px] border border-linha bg-white px-1 py-2 text-[0.7rem] font-medium text-cinza lg:inset-y-0 lg:left-0 lg:right-auto lg:mx-0 lg:flex lg:w-60 lg:flex-col lg:items-stretch lg:gap-1 lg:rounded-none lg:border-y-0 lg:border-l-0 lg:px-4 lg:py-6 lg:text-base">
        <p className="mb-6 hidden items-center gap-3 px-2 font-titulo text-xl font-bold text-tinta lg:flex">
          <Image src={logo} alt="" width={40} height={40} />
          Despensa
        </p>
        <Link {...ligacao("/")}>
          <Icone icon={Home01Icon} />
          Hoje
        </Link>
        <Link {...ligacao("/despensa")}>
          <Icone icon={PackageIcon} />
          Despensa
        </Link>
        {/* No telemóvel o recibo é o botão redondo ao centro; no computador é uma linha como as outras. */}
        <Link href="/recibos" aria-current={caminho === "/recibos" ? "page" : undefined} className={`mx-auto -mt-9 grid size-16 place-items-center rounded-full border-4 border-fundo bg-verde text-white lg:mx-0 lg:mt-0 lg:flex lg:h-12 lg:w-full lg:justify-start lg:gap-3 lg:rounded-2xl lg:border-0 lg:px-4 ${caminho === "/recibos" ? "lg:bg-menta lg:text-verde" : "lg:bg-transparent lg:text-cinza lg:hover:bg-fundo"}`}>
          <Icone icon={Camera01Icon} size={26} />
          <span className="sr-only lg:not-sr-only">Recibos</span>
        </Link>
        <Link {...ligacao("/compras")}>
          <Icone icon={ShoppingCart01Icon} />
          Compras
          {porComprar > 0 && (
            <span className="absolute -top-1 right-3 grid size-5 place-items-center rounded-full bg-tomate text-[0.65rem] font-bold text-white lg:static lg:ml-auto lg:size-6 lg:text-xs">{porComprar}</span>
          )}
        </Link>
        <Link {...ligacao("/menus")}>
          <Icone icon={Calendar03Icon} />
          Menus
        </Link>
        <Link href="/gastos" aria-current={caminho === "/gastos" ? "page" : undefined} className={`hidden h-12 items-center gap-3 rounded-2xl px-4 lg:flex ${caminho === "/gastos" ? "bg-menta text-verde" : "hover:bg-fundo"}`}>
          <Icone icon={Wallet01Icon} />
          Gastos
        </Link>
        <Link href="/notificacoes" aria-current={caminho === "/notificacoes" ? "page" : undefined} className={`hidden h-12 items-center gap-3 rounded-2xl px-4 lg:mt-auto lg:flex ${caminho === "/notificacoes" ? "bg-menta text-verde" : "hover:bg-fundo"}`}>
          <Icone icon={Notification03Icon} />
          Notificações
          {porLer > 0 && (
            <span className="ml-auto grid size-6 place-items-center rounded-full bg-tomate text-xs font-bold text-white">{porLer}</span>
          )}
        </Link>
        <Link href="/casa" aria-current={caminho === "/casa" ? "page" : undefined} className={`hidden h-12 items-center gap-3 rounded-2xl px-4 lg:flex ${caminho === "/casa" ? "bg-menta text-verde" : "hover:bg-fundo"}`}>
          <Icone icon={UserGroupIcon} />
          A minha casa
        </Link>
        <Link href="/perfil" aria-current={caminho === "/perfil" ? "page" : undefined} className={`hidden h-12 items-center gap-3 rounded-2xl px-4 lg:flex ${caminho === "/perfil" ? "bg-menta text-verde" : "hover:bg-fundo"}`}>
          <Icone icon={UserCircleIcon} />
          Definições
        </Link>
      </nav>
    </>
  );
}
