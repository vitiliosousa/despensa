"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar03Icon,
  Camera01Icon,
  Home01Icon,
  PackageIcon,
  ShoppingCart01Icon,
} from "@hugeicons/core-free-icons";
import { useDespensa } from "./estado";
import { Icone } from "./ui";

export function Barra() {
  const caminho = usePathname();
  const { aviso, lista } = useDespensa();
  const ligacao = (href: string) => ({
    href,
    "aria-current": caminho === href ? ("page" as const) : undefined,
    className: `relative flex min-h-11 flex-col items-center justify-center gap-1 ${caminho === href ? "text-verde" : ""}`,
  });

  return (
    <>
      <div role="status" className={`pointer-events-none fixed inset-x-4 z-30 flex justify-center ${caminho === "/despensa" ? "bottom-44" : "bottom-28"}`}>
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

      <nav aria-label="Principal" className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 mx-auto grid max-w-md grid-cols-5 items-center rounded-[28px] border border-linha bg-white px-1 py-2 text-[0.7rem] font-medium text-cinza">
        <Link {...ligacao("/")}>
          <Icone icon={Home01Icon} />
          Hoje
        </Link>
        <Link {...ligacao("/despensa")}>
          <Icone icon={PackageIcon} />
          Despensa
        </Link>
        <Link href="/recibos" aria-label="Recibos" aria-current={caminho === "/recibos" ? "page" : undefined} className="mx-auto -mt-9 grid size-16 place-items-center rounded-full border-4 border-fundo bg-verde text-white">
          <Icone icon={Camera01Icon} size={28} />
        </Link>
        <Link {...ligacao("/compras")}>
          <Icone icon={ShoppingCart01Icon} />
          Compras
          {lista.length > 0 && (
            <span className="absolute -top-1 right-3 grid size-5 place-items-center rounded-full bg-tomate text-[0.65rem] font-bold text-white">{lista.length}</span>
          )}
        </Link>
        <Link {...ligacao("/menus")}>
          <Icone icon={Calendar03Icon} />
          Menus
        </Link>
      </nav>
    </>
  );
}
