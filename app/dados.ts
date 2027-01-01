// Dados de exemplo, copiados do que a app atual mostra. Serão substituídos pelos dados reais.

import type { IconSvgElement } from "@hugeicons/react";
import {
  Baby01Icon,
  BananaIcon,
  BiscuitIcon,
  CherryIcon,
  ChickenThighsIcon,
  CookieIcon,
  EggIcon,
  FishIcon,
  MilkCartonIcon,
  TissuePaperIcon,
  YogurtIcon,
} from "@hugeicons/core-free-icons";

/** Data fixa dos dados de exemplo. */
export const HOJE = "2026-12-29";

export type CategoriaId = "mercearia" | "frescos" | "talho" | "laticinios" | "higiene";

export type Produto = {
  id: string;
  nome: string;
  categoria: CategoriaId;
  quantidade: number;
  unidade: string;
  passo: number;
  /** Abaixo ou igual a este valor o produto está a acabar. */
  minimo: number;
  /** Data ISO (aaaa-mm-dd). */
  validade?: string;
  /** Sem ícone próprio, mostra-se o da categoria. */
  icone?: IconSvgElement;
};

export type ItemLista = {
  id: string;
  /** Ausente quando é algo que ainda não existe na despensa. */
  produtoId?: string;
  nome: string;
  categoria: CategoriaId;
  quantidade: number;
  unidade: string;
  comprado: boolean;
};

export type Momento = "pequeno-almoco" | "almoco" | "jantar";

export type Refeicao = {
  id: string;
  /** Data ISO (aaaa-mm-dd). */
  data: string;
  momento: Momento;
  nome: string;
  ingredientes: { produtoId: string; quantidade: number }[];
  cozinhada: boolean;
};

export type Prato = { id: string; nome: string; ingredientes: Refeicao["ingredientes"] };

export const pratosIniciais: Prato[] = [
  { id: "p-frango", nome: "Frango com arroz", ingredientes: [{ produtoId: "frango", quantidade: 2 }, { produtoId: "tomate", quantidade: 4 }] },
  { id: "p-omelete", nome: "Omelete", ingredientes: [{ produtoId: "ovos", quantidade: 3 }, { produtoId: "tomate", quantidade: 2 }] },
  { id: "p-iogurte", nome: "Iogurte com banana", ingredientes: [{ produtoId: "iogurte", quantidade: 1 }, { produtoId: "bananas", quantidade: 0.15 }] },
];

export const refeicoesIniciais: Refeicao[] = [
  {
    id: "frango-com-arroz",
    data: HOJE,
    momento: "jantar",
    nome: "Frango com arroz",
    ingredientes: [
      { produtoId: "frango", quantidade: 2 },
      { produtoId: "tomate", quantidade: 4 },
    ],
    cozinhada: false,
  },
];

/** Dia ISO deslocado de um número de dias. */
export function somarDias(data: string, dias: number) {
  return new Date(Date.parse(data) + dias * 86_400_000).toISOString().slice(0, 10);
}

export type LinhaRecibo = {
  nome: string;
  categoria: CategoriaId;
  quantidade: number;
  unidade: string;
  /** Quanto custou a linha toda, em meticais. */
  preco: number;
};

export type Recibo = {
  id: string;
  loja: string;
  data: string;
  produtos: number;
  /** Em meticais. */
  total: number;
  porCategoria: Partial<Record<CategoriaId, number>>;
  linhas?: LinhaRecibo[];
  /** Despesa escrita à mão, sem talão. */
  manual?: boolean;
};

export const recibosIniciais: Recibo[] = [
  { id: "supermarket-123", loja: "SUPERMARKET Store #123", data: "2026-12-21", produtos: 13, total: 3350, porCategoria: { mercearia: 1450, talho: 780, frescos: 620, higiene: 300, laticinios: 200 } },
  { id: "talho-dezembro", loja: "Talho do bairro", data: "2026-12-15", produtos: 0, total: 1600, porCategoria: { talho: 1600 }, manual: true },
  { id: "mercado-dezembro", loja: "Mercado do bairro", data: "2026-12-08", produtos: 0, total: 1850, porCategoria: { frescos: 1850 }, manual: true },
];

/** Totais de exemplo dos meses anteriores (aaaa-mm). */
export const mesesAnteriores: { mes: string; total: number }[] = [
  { mes: "2026-07", total: 9800 },
  { mes: "2026-08", total: 11200 },
  { mes: "2026-09", total: 10400 },
  { mes: "2026-10", total: 12100 },
  { mes: "2026-11", total: 8900 },
];

/** O que a leitura simulada devolve, seja qual for a foto. */
export const reciboDeExemplo: { loja: string; linhas: LinhaRecibo[] } = {
  loja: "Recibo de exemplo",
  linhas: [
    { nome: "Arroz", categoria: "mercearia", quantidade: 5, unidade: "kg", preco: 420 },
    { nome: "Óleo alimentar", categoria: "mercearia", quantidade: 1, unidade: "L", preco: 180 },
    { nome: "Leite", categoria: "laticinios", quantidade: 2, unidade: "L", preco: 190 },
    { nome: "Ovos grandes", categoria: "frescos", quantidade: 12, unidade: "un", preco: 250 },
    { nome: "Cebola", categoria: "frescos", quantidade: 2, unidade: "kg", preco: 200 },
  ],
};

export type Papel = "gere" | "ajuda";
export type Membro = { id: string; nome: string; papel: Papel };
export type Atividade = { id: string; membroId: string; texto: string; quando: string };

export const EU = "eu";

export type Perfil = { nome: string; email: string };
export type TipoAviso = "acabar" | "validade" | "refeicoes" | "orcamento" | "familia";
export type Preferencias = {
  /** Quantos dias antes do fim da validade a app avisa. */
  diasValidade: number;
  avisos: Record<TipoAviso, boolean>;
};

export const perfilDeExemplo: Perfil = { nome: "Nome de exemplo", email: "nome@exemplo.com" };

export const preferenciasIniciais: Preferencias = {
  diasValidade: 7,
  avisos: { acabar: true, validade: true, refeicoes: true, orcamento: true, familia: true },
};

export const membrosIniciais: Membro[] = [
  { id: EU, nome: "Você", papel: "gere" },
  { id: "ana", nome: "Ana", papel: "gere" },
  { id: "joao", nome: "João", papel: "ajuda" },
];

export const atividadeInicial: Atividade[] = [
  { id: "a1", membroId: "ana", texto: "juntou Beringela à lista", quando: "Hoje, 08:40" },
  { id: "a2", membroId: "joao", texto: "gastou 2 un de Ovos grandes", quando: "Ontem, 19:15" },
];

export const casaDeExemplo = { nome: "Casa de exemplo", codigo: "MAPUTO-4821" };

/** Produtos comuns, para quem começa uma despensa do zero. */
export const produtosComuns: { nome: string; categoria: CategoriaId; unidade: string }[] = [
  { nome: "Arroz", categoria: "mercearia", unidade: "kg" },
  { nome: "Farinha de milho", categoria: "mercearia", unidade: "kg" },
  { nome: "Óleo alimentar", categoria: "mercearia", unidade: "L" },
  { nome: "Açúcar", categoria: "mercearia", unidade: "kg" },
  { nome: "Sal", categoria: "mercearia", unidade: "kg" },
  { nome: "Feijão", categoria: "mercearia", unidade: "kg" },
  { nome: "Cebola", categoria: "frescos", unidade: "kg" },
  { nome: "Tomate", categoria: "frescos", unidade: "kg" },
  { nome: "Batata", categoria: "frescos", unidade: "kg" },
  { nome: "Ovos grandes", categoria: "frescos", unidade: "un" },
  { nome: "Peito de frango", categoria: "talho", unidade: "un" },
  { nome: "Leite", categoria: "laticinios", unidade: "L" },
  { nome: "Sabão", categoria: "higiene", unidade: "un" },
  { nome: "Papel higiénico", categoria: "higiene", unidade: "un" },
];

export const categorias: { id: CategoriaId; nome: string }[] = [
  { id: "mercearia", nome: "Mercearia" },
  { id: "frescos", nome: "Frescos" },
  { id: "talho", nome: "Talho" },
  { id: "laticinios", nome: "Laticínios" },
  { id: "higiene", nome: "Higiene" },
];

export const produtosIniciais: Produto[] = [
  { id: "beringela", nome: "Beringela", categoria: "frescos", quantidade: 0, unidade: "un", passo: 1, minimo: 1 },
  { id: "ovos", nome: "Ovos grandes", categoria: "frescos", quantidade: 1, unidade: "un", passo: 1, minimo: 2, icone: EggIcon },
  { id: "bananas", nome: "Bananas", categoria: "frescos", quantidade: 0.45, unidade: "kg", passo: 0.15, minimo: 0.5, icone: BananaIcon },
  { id: "tomate", nome: "Tomate-cereja", categoria: "frescos", quantidade: 10, unidade: "un", passo: 1, minimo: 2, icone: CherryIcon },
  { id: "frango", nome: "Peito de frango", categoria: "talho", quantidade: 5, unidade: "un", passo: 1, minimo: 1, icone: ChickenThighsIcon },
  { id: "leite", nome: "Leite", categoria: "laticinios", quantidade: 2, unidade: "L", passo: 1, minimo: 1, icone: MilkCartonIcon },
  { id: "iogurte", nome: "Iogurte natural", categoria: "laticinios", quantidade: 4, unidade: "un", passo: 1, minimo: 1, validade: "2027-01-02", icone: YogurtIcon },
  { id: "queijo", nome: "Queijo cottage", categoria: "laticinios", quantidade: 20, unidade: "un", passo: 1, minimo: 1 },
  { id: "atum", nome: "Atum em lata", categoria: "mercearia", quantidade: 12, unidade: "latas", passo: 1, minimo: 2, icone: FishIcon },
  { id: "bolachas-chocolate", nome: "Bolachas de chocolate", categoria: "mercearia", quantidade: 4, unidade: "un", passo: 1, minimo: 1, icone: CookieIcon },
  { id: "bolachas-queijo", nome: "Bolachas de queijo", categoria: "mercearia", quantidade: 5, unidade: "un", passo: 1, minimo: 1, icone: BiscuitIcon },
  { id: "papel", nome: "Papel higiénico", categoria: "higiene", quantidade: 5, unidade: "un", passo: 1, minimo: 2, icone: TissuePaperIcon },
  { id: "toalhitas", nome: "Toalhitas para bebé", categoria: "higiene", quantidade: 2, unidade: "un", passo: 1, minimo: 1, icone: Baby01Icon },
];
