import type { Recibo } from "../dados";
import { meticais } from "../ui";

/** Soma das despesas de um mês (aaaa-mm). */
export function totalDoMes(despesas: Recibo[], mes: string) {
  return despesas.filter((d) => d.data.startsWith(mes)).reduce((soma, d) => soma + d.total, 0);
}

/** Barra do orçamento. Passar do limite é dito por palavras, não só pela cor. */
export function Orcamento({ gasto, orcamento }: { gasto: number; orcamento: number }) {
  const sobra = orcamento - gasto;
  return (
    <span className="mt-2 block">
      <span className="block h-2 overflow-hidden rounded-full bg-linha">
        <span className={`block h-full rounded-full ${sobra < 0 ? "bg-tomate" : "bg-verde"}`} style={{ width: `${Math.min(100, (gasto / orcamento) * 100)}%` }} />
      </span>
      <span className={`mt-2 block text-sm ${sobra < 0 ? "font-semibold text-tomate" : "text-cinza"}`}>
        {sobra < 0 ? `Passou ${meticais(-sobra)} do orçamento de ${meticais(orcamento)}.` : `Restam ${meticais(sobra)} de ${meticais(orcamento)}.`}
      </span>
    </span>
  );
}
