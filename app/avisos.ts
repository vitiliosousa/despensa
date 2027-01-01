import { EU, HOJE, somarDias, type Produto, type TipoAviso } from "./dados";
import { useDespensa } from "./estado";
import { totalDoMes } from "./gastos/comum";
import { meticais, numero } from "./ui";

/** Dias até ao fim da validade; negativo se já passou. */
export function diasAte(data: string) {
  return (Date.parse(data) - Date.parse(HOJE)) / 86_400_000;
}

export function aExpirar(p: Produto, diasDeAviso: number) {
  return !!p.validade && p.quantidade > 0 && diasAte(p.validade) <= diasDeAviso;
}

export type Notificacao = {
  id: string;
  tipo: TipoAviso;
  titulo: string;
  texto: string;
  /** Para onde leva ao tocar. */
  href: string;
  /** Presente quando dá para juntar o produto à lista de compras. */
  produto?: Produto;
};

function quando(dias: number) {
  if (dias < 0) return "Passou da validade";
  if (dias === 0) return "A validade acaba hoje";
  return dias === 1 ? "A validade acaba amanhã" : `A validade acaba em ${dias} dias`;
}

/** As notificações saem do estado da casa; só se guarda quais já foram vistas. */
export function useNotificacoes() {
  const { produtos, lista, refeicoes, recibos, orcamento, atividade, membros, preferencias, lidas } = useDespensa();
  const todas: Notificacao[] = [];

  for (const p of produtos) {
    if (p.validade && aExpirar(p, preferencias.diasValidade)) {
      todas.push({ id: `validade-${p.id}-${p.validade}`, tipo: "validade", titulo: p.nome, texto: quando(diasAte(p.validade)), href: "/despensa" });
    }
  }

  // Refeições de hoje e de amanhã para as quais não chega o que há em casa.
  for (const r of refeicoes) {
    if (r.cozinhada || r.data < HOJE || r.data > somarDias(HOJE, 1)) continue;
    const faltam = r.ingredientes.flatMap((i) => {
      const p = produtos.find((produto) => produto.id === i.produtoId);
      return p && p.quantidade < i.quantidade ? [p.nome] : [];
    });
    if (faltam.length) {
      todas.push({ id: `refeicao-${r.id}`, tipo: "refeicoes", titulo: `Falta para ${r.nome}`, texto: `${r.data === HOJE ? "Hoje" : "Amanhã"}: ${faltam.join(", ")}`, href: "/menus" });
    }
  }

  const mes = HOJE.slice(0, 7);
  const gasto = totalDoMes(recibos, mes);
  if (gasto >= orcamento * 0.8) {
    const passou = gasto > orcamento;
    todas.push({
      id: `orcamento-${mes}-${passou ? "passou" : "perto"}`,
      tipo: "orcamento",
      titulo: passou ? "Passou o orçamento do mês" : "Perto do limite do orçamento",
      texto: `Gastou ${meticais(gasto)} de ${meticais(orcamento)}.`,
      href: "/gastos",
    });
  }

  for (const p of produtos) {
    if (p.quantidade > p.minimo || lista.some((i) => i.produtoId === p.id)) continue;
    const acabou = p.quantidade === 0;
    todas.push({ id: `${acabou ? "acabou" : "pouco"}-${p.id}`, tipo: "acabar", titulo: p.nome, texto: acabou ? "Acabou" : `Só ${numero.format(p.quantidade)} ${p.unidade}`, href: "/despensa", produto: p });
  }

  for (const a of atividade) {
    const quem = membros.find((m) => m.id === a.membroId);
    if (!quem || quem.id === EU) continue;
    todas.push({ id: `familia-${a.id}`, tipo: "familia", titulo: `${quem.nome} ${a.texto}`, texto: a.quando, href: "/casa" });
  }

  const visiveis = todas.filter((n) => preferencias.avisos[n.tipo]);
  return { notificacoes: visiveis, porLer: visiveis.filter((n) => !lidas.includes(n.id)).length };
}
