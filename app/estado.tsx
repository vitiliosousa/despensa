"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  atividadeInicial,
  casaDeExemplo,
  EU,
  HOJE,
  membrosIniciais,
  perfilDeExemplo,
  preferenciasIniciais,
  pratosIniciais,
  produtosIniciais,
  recibosIniciais,
  refeicoesIniciais,
  somarDias,
  type Atividade,
  type CategoriaId,
  type ItemLista,
  type Membro,
  type Perfil,
  type Preferencias,
  type LinhaRecibo,
  type Prato,
  type Recibo,
  type Produto,
  type Refeicao,
} from "./dados";
import { passos } from "./ui";

type Aviso = { texto: string; anular?: () => void };

type Despensa = {
  produtos: Produto[];
  lista: ItemLista[];
  refeicoes: Refeicao[];
  /** Quanto falta de cada produto para as refeições dos próximos 7 dias. */
  falta: Record<string, number>;
  recibos: Recibo[];
  pratos: Prato[];
  membros: Membro[];
  atividade: Atividade[];
  juntarMembro: (membro: Omit<Membro, "id">) => void;
  retirarMembro: (membro: Membro) => void;
  apagarPrato: (prato: Prato) => void;
  guardarRecibo: (loja: string, linhas: LinhaRecibo[]) => void;
  orcamento: number;
  definirOrcamento: (valor: number) => void;
  acrescentarDespesa: (despesa: { loja: string; total: number; categoria: CategoriaId }) => void;
  apagarRecibo: (recibo: Recibo) => void;
  guardarRefeicao: (refeicao: Refeicao, guardarPrato?: boolean) => void;
  apagarRefeicao: (refeicao: Refeicao) => void;
  cozinhar: (refeicao: Refeicao) => void;
  aviso: Aviso | null;
  avisar: (texto: string, anular?: () => void) => void;
  nomeCasa: string;
  mudarNomeCasa: (nome: string) => void;
  perfil: Perfil;
  guardarPerfil: (perfil: Perfil) => void;
  preferencias: Preferencias;
  definirPreferencias: (preferencias: Preferencias) => void;
  /** Identificadores das notificações já vistas. */
  lidas: string[];
  marcarLidas: (...ids: string[]) => void;
  /** Primeira utilização: dá nome à casa e junta os produtos que ainda não existem. */
  comecar: (nomeCasa: string, escolhidos: { nome: string; categoria: CategoriaId; unidade: string }[]) => void;
  mudar: (id: string, delta: number) => void;
  gastar: (produto: Produto, quantidade?: number) => void;
  juntar: (...produtos: Produto[]) => void;
  acrescentar: (item: Omit<ItemLista, "id" | "comprado">) => void;
  marcar: (id: string) => void;
  mudarItem: (id: string, delta: number) => void;
  retirar: (item: ItemLista) => void;
  arrumar: () => void;
  guardar: (produto: Produto) => void;
  apagar: (produto: Produto) => void;
};

const Contexto = createContext<Despensa | null>(null);

export function useDespensa() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error("useDespensa precisa do EstadoDespensa");
  return contexto;
}

/** Guarda os dados em memória, para os ecrãs verem o mesmo. Recarregar repõe os exemplos. */
export function EstadoDespensa({ children }: { children: ReactNode }) {
  const [produtos, setProdutos] = useState(produtosIniciais);
  const [lista, setLista] = useState<ItemLista[]>([]);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [refeicoes, setRefeicoes] = useState(refeicoesIniciais);
  const [recibos, setRecibos] = useState(recibosIniciais);
  const [orcamento, definirOrcamento] = useState(12000);
  const [pratos, setPratos] = useState(pratosIniciais);
  const [membros, setMembros] = useState(membrosIniciais);
  const [nomeCasa, setNomeCasa] = useState(casaDeExemplo.nome);
  const [atividade, setAtividade] = useState(atividadeInicial);
  const [perfil, guardarPerfil] = useState(perfilDeExemplo);
  const [preferencias, definirPreferencias] = useState(preferenciasIniciais);
  const [lidas, setLidas] = useState<string[]>([]);

  /** Regista o que fez quem está a usar a app. Devolve como apagar o registo, para o "Anular". */
  function registar(texto: string) {
    const id = crypto.randomUUID();
    setAtividade((atual) => [{ id, membroId: EU, texto, quando: "Agora" }, ...atual].slice(0, 20));
    return () => setAtividade((atual) => atual.filter((a) => a.id !== id));
  }

  const preciso: Record<string, number> = {};
  for (const r of refeicoes) {
    if (r.cozinhada || r.data < HOJE || r.data >= somarDias(HOJE, 7)) continue;
    for (const i of r.ingredientes) preciso[i.produtoId] = (preciso[i.produtoId] ?? 0) + i.quantidade;
  }
  const falta: Record<string, number> = {};
  for (const p of produtos) {
    const emFalta = Math.round(((preciso[p.id] ?? 0) - p.quantidade) * 100) / 100;
    if (emFalta > 0) falta[p.id] = emFalta;
  }

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), aviso.anular ? 6000 : 2600);
    return () => clearTimeout(t);
  }, [aviso]);

  const avisar = (texto: string, anular?: () => void) => setAviso({ texto, anular });

  const valor: Despensa = {
    produtos,
    lista,
    aviso,
    refeicoes,
    falta,
    recibos,
    pratos,
    membros,
    atividade,
    juntarMembro: (membro) => {
      setMembros([...membros, { ...membro, id: crypto.randomUUID() }]);
      avisar(`${membro.nome} entrou na casa`);
    },
    retirarMembro: (membro) => {
      const posicao = membros.findIndex((m) => m.id === membro.id);
      setMembros((atuais) => atuais.filter((m) => m.id !== membro.id));
      avisar(`${membro.nome} saiu da casa`, () => {
        setMembros((atuais) => atuais.toSpliced(posicao, 0, membro));
        setAviso(null);
      });
    },
    apagarPrato: (prato) => {
      const posicao = pratos.findIndex((p) => p.id === prato.id);
      setPratos((atuais) => atuais.filter((p) => p.id !== prato.id));
      avisar(`${prato.nome} saiu dos nossos pratos`, () => {
        setPratos((atuais) => atuais.toSpliced(posicao, 0, prato));
        setAviso(null);
      });
    },
    orcamento,
    definirOrcamento,
    acrescentarDespesa: ({ loja, total, categoria }) => {
      setRecibos([{ id: crypto.randomUUID(), loja, total, data: HOJE, produtos: 0, porCategoria: { [categoria]: total }, manual: true }, ...recibos]);
      avisar("Despesa junta aos gastos");
    },
    guardarRecibo: (loja, linhas) => {
      let novos = produtos;
      const comprados = new Set<string>();
      for (const linha of linhas) {
        const atual = novos.find((p) => p.nome.localeCompare(linha.nome, "pt", { sensitivity: "base" }) === 0);
        if (atual) {
          comprados.add(atual.id);
          novos = novos.map((p) =>
            p === atual ? { ...p, quantidade: Math.round((p.quantidade + linha.quantidade) * 100) / 100 } : p,
          );
        } else {
          const passo = passos[linha.unidade];
          novos = [...novos, { ...linha, id: crypto.randomUUID(), passo, minimo: passo }];
        }
      }
      const nomes = new Set(linhas.map((l) => l.nome.toLocaleLowerCase("pt")));
      setProdutos(novos);
      // O que veio no recibo já foi comprado, por isso sai da lista.
      setLista(lista.filter((i) => !comprados.has(i.produtoId ?? "") && !nomes.has(i.nome.toLocaleLowerCase("pt"))));
      const porCategoria: Partial<Record<CategoriaId, number>> = {};
      for (const linha of linhas) porCategoria[linha.categoria] = (porCategoria[linha.categoria] ?? 0) + linha.preco;
      const total = linhas.reduce((soma, linha) => soma + linha.preco, 0);
      setRecibos([{ id: crypto.randomUUID(), loja, total, data: HOJE, produtos: linhas.length, porCategoria, linhas }, ...recibos]);
      const desfazer = registar(`leu um recibo com ${linhas.length} ${linhas.length === 1 ? "produto" : "produtos"}`);
      avisar(linhas.length === 1 ? "1 produto guardado na despensa" : `${linhas.length} produtos guardados na despensa`, () => {
        desfazer();
        setProdutos(produtos);
        setLista(lista);
        setRecibos(recibos);
        setAviso(null);
      });
    },
    apagarRecibo: (recibo) => {
      const posicao = recibos.findIndex((r) => r.id === recibo.id);
      setRecibos((atuais) => atuais.filter((r) => r.id !== recibo.id));
      avisar(recibo.manual ? "Despesa apagada" : "Recibo apagado do histórico", () => {
        setRecibos((atuais) => atuais.toSpliced(posicao, 0, recibo));
        setAviso(null);
      });
    },
    guardarRefeicao: (refeicao, guardarPrato) => {
      if (guardarPrato) {
        const { nome, ingredientes } = refeicao;
        const igual = pratos.find((p) => p.nome.localeCompare(nome, "pt", { sensitivity: "base" }) === 0);
        setPratos(
          igual
            ? pratos.map((p) => (p === igual ? { ...p, nome, ingredientes } : p))
            : [...pratos, { id: crypto.randomUUID(), nome, ingredientes }],
        );
      }
      const existe = refeicoes.some((r) => r.id === refeicao.id);
      setRefeicoes(existe ? refeicoes.map((r) => (r.id === refeicao.id ? refeicao : r)) : [...refeicoes, refeicao]);
      avisar(`${refeicao.nome} ${existe ? "guardado" : "está no menu"}`);
    },
    apagarRefeicao: (refeicao) => {
      setRefeicoes((atuais) => atuais.filter((r) => r.id !== refeicao.id));
      avisar(`${refeicao.nome} saiu do menu`, () => {
        setRefeicoes((atuais) => [...atuais, refeicao]);
        setAviso(null);
      });
    },
    cozinhar: (refeicao) => {
      setProdutos(
        produtos.map((p) => {
          const usado = refeicao.ingredientes.filter((i) => i.produtoId === p.id).reduce((soma, i) => soma + i.quantidade, 0);
          return usado ? { ...p, quantidade: Math.max(0, Math.round((p.quantidade - usado) * 100) / 100) } : p;
        }),
      );
      setRefeicoes(refeicoes.map((r) => (r.id === refeicao.id ? { ...r, cozinhada: true } : r)));
      const desfazer = registar(`cozinhou ${refeicao.nome}`);
      avisar("Ingredientes retirados da despensa", () => {
        desfazer();
        setProdutos(produtos);
        setRefeicoes(refeicoes);
        setAviso(null);
      });
    },
    avisar,
    nomeCasa,
    mudarNomeCasa: setNomeCasa,
    perfil,
    guardarPerfil,
    preferencias,
    definirPreferencias,
    lidas,
    marcarLidas: (...ids) => setLidas((atuais) => [...new Set([...atuais, ...ids])]),
    comecar: (nome, escolhidos) => {
      setNomeCasa(nome);
      const novos = escolhidos.filter((e) => !produtos.some((p) => p.nome.localeCompare(e.nome, "pt", { sensitivity: "base" }) === 0));
      setProdutos([...produtos, ...novos.map((e) => ({ ...e, id: crypto.randomUUID(), quantidade: 1, passo: passos[e.unidade], minimo: passos[e.unidade] }))]);
    },
    mudar: (id, delta) =>
      setProdutos((atuais) =>
        atuais.map((p) =>
          p.id === id
            ? { ...p, quantidade: Math.max(0, Math.round((p.quantidade + delta) * 100) / 100) }
            : p,
        ),
      ),
    gastar: (produto, quantidade = produto.passo) => {
      const usado = Math.min(quantidade, produto.quantidade);
      const somar = (delta: number) =>
        setProdutos((atuais) =>
          atuais.map((p) =>
            p.id === produto.id ? { ...p, quantidade: Math.max(0, Math.round((p.quantidade + delta) * 100) / 100) } : p,
          ),
        );
      somar(-usado);
      const quanto = `${String(usado).replace(".", ",")} ${produto.unidade} de ${produto.nome}`;
      const desfazer = registar(`gastou ${quanto}`);
      avisar(`Gastou ${quanto}`, () => {
        somar(usado);
        desfazer();
        setAviso(null);
      });
    },
    juntar: (...escolhidos) => {
      const novos = escolhidos.filter((p) => !lista.some((i) => i.produtoId === p.id));
      if (novos.length === 0) return;
      setLista([
        ...lista,
        ...novos.map((p) => ({
          id: crypto.randomUUID(),
          produtoId: p.id,
          nome: p.nome,
          categoria: p.categoria,
          quantidade: falta[p.id] ?? 1,
          unidade: p.unidade,
          comprado: false,
        })),
      ]);
      registar(novos.length === 1 ? `juntou ${novos[0].nome} à lista` : `juntou ${novos.length} produtos à lista`);
      avisar(novos.length === 1 ? `${novos[0].nome} está na lista de compras` : `${novos.length} produtos juntos à lista`);
    },
    acrescentar: (item) => {
      setLista([...lista, { ...item, id: crypto.randomUUID(), comprado: false }]);
      avisar(`${item.nome} está na lista de compras`);
    },
    marcar: (id) => setLista((atual) => atual.map((i) => (i.id === id ? { ...i, comprado: !i.comprado } : i))),
    mudarItem: (id, delta) =>
      setLista((atual) =>
        atual.map((i) => (i.id === id ? { ...i, quantidade: Math.round((i.quantidade + delta) * 100) / 100 } : i)),
      ),
    retirar: (item) => {
      const posicao = lista.findIndex((i) => i.id === item.id);
      setLista((atual) => atual.filter((i) => i.id !== item.id));
      avisar(`${item.nome} saiu da lista`, () => {
        setLista((atual) => atual.toSpliced(posicao, 0, item));
        setAviso(null);
      });
    },
    arrumar: () => {
      const comprados = lista.filter((i) => i.comprado);
      if (comprados.length === 0) return;
      let novos = produtos;
      for (const item of comprados) {
        novos = novos.some((p) => p.id === item.produtoId)
          ? novos.map((p) =>
              p.id === item.produtoId
                ? { ...p, quantidade: Math.round((p.quantidade + item.quantidade) * 100) / 100 }
                : p,
            )
          : [
              ...novos,
              {
                id: item.id,
                nome: item.nome,
                categoria: item.categoria,
                quantidade: item.quantidade,
                unidade: item.unidade,
                passo: passos[item.unidade],
                minimo: passos[item.unidade],
              },
            ];
      }
      setProdutos(novos);
      setLista(lista.filter((i) => !i.comprado));
      const texto = comprados.length === 1 ? "1 produto guardado na despensa" : `${comprados.length} produtos guardados na despensa`;
      avisar(texto, () => {
        setProdutos(produtos);
        setLista(lista);
        setAviso(null);
      });
    },
    guardar: (produto) => {
      const existe = produtos.some((p) => p.id === produto.id);
      setProdutos(existe ? produtos.map((p) => (p.id === produto.id ? produto : p)) : [...produtos, produto]);
      avisar(existe ? `${produto.nome} guardado` : `${produto.nome} está na despensa`);
    },
    apagar: (produto) => {
      const posicao = produtos.findIndex((p) => p.id === produto.id);
      const naLista = lista.filter((i) => i.produtoId === produto.id);
      setProdutos((atuais) => atuais.filter((p) => p.id !== produto.id));
      setLista((atual) => atual.filter((i) => i.produtoId !== produto.id));
      avisar(`${produto.nome} apagado`, () => {
        setProdutos((atuais) => atuais.toSpliced(posicao, 0, produto));
        setLista((atual) => [...atual, ...naLista]);
        setAviso(null);
      });
    },
  };

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
