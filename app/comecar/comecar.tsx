"use client";

import Link from "next/link";
import { useLayoutEffect, useState, type FormEvent } from "react";
import { PlusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { casaDeExemplo, categorias, produtosComuns } from "../dados";
import { useDespensa } from "../estado";
import { Moldura } from "../moldura";
import { campo, Icone } from "../ui";

export function Comecar() {
  const { comecar } = useDespensa();
  const [passo, setPasso] = useState<"casa" | "produtos" | "pronto">("casa");
  const [aEntrar, setAEntrar] = useState(false);
  const [texto, setTexto] = useState("");
  const [escolhidos, setEscolhidos] = useState<string[]>([]);
  const [erro, setErro] = useState("");

  // O Next esconde o ecrã em vez de o desmontar: recomeçar do primeiro passo.
  useLayoutEffect(
    () => () => {
      setPasso("casa");
      setAEntrar(false);
      setTexto("");
      setEscolhidos([]);
      setErro("");
    },
    [],
  );

  function seguir(e: FormEvent) {
    e.preventDefault();
    const limpo = texto.trim();
    if (!aEntrar) {
      if (!limpo) return setErro("Dê um nome à sua casa.");
      return setPasso("produtos");
    }
    if (limpo.toUpperCase() !== casaDeExemplo.codigo) {
      return setErro(`Não encontrámos essa casa. Nesta demonstração o código é ${casaDeExemplo.codigo}.`);
    }
    // Quem entra numa casa já tem a despensa dela: não precisa de escolher produtos.
    comecar(casaDeExemplo.nome, []);
    setPasso("pronto");
  }

  function concluir() {
    comecar(texto.trim(), produtosComuns.filter((p) => escolhidos.includes(p.nome)));
    setPasso("pronto");
  }

  if (passo === "pronto") {
    return (
      <Moldura titulo="Tudo pronto" texto={aEntrar ? "Já faz parte da casa." : "A sua casa está criada. Pode ajustar as quantidades na Despensa."}>
        <Link href="/" className="flex h-12 items-center justify-center rounded-full bg-verde font-semibold text-white">
          Ir para o Hoje
        </Link>
      </Moldura>
    );
  }

  if (passo === "produtos") {
    return (
      <Moldura titulo="O que há em casa?" texto="Passo 2 de 2. Toque no que tem agora. Pode juntar o resto depois.">
        {categorias.map((c) => (
          <fieldset key={c.id} className="mb-4">
            <legend className="mb-2 text-sm font-semibold text-cinza">{c.nome}</legend>
            <div className="flex flex-wrap gap-2">
              {produtosComuns
                .filter((p) => p.categoria === c.id)
                .map((p) => {
                  const marcado = escolhidos.includes(p.nome);
                  return (
                    <button key={p.nome} type="button" aria-pressed={marcado} onClick={() => setEscolhidos((atuais) => (atuais.includes(p.nome) ? atuais.filter((n) => n !== p.nome) : [...atuais, p.nome]))} className={`flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ${marcado ? "bg-verde text-white" : "bg-white"}`}>
                      <Icone icon={marcado ? Tick02Icon : PlusSignIcon} size={16} />
                      {p.nome}
                    </button>
                  );
                })}
            </div>
          </fieldset>
        ))}
        <button type="button" onClick={concluir} className="sticky bottom-4 h-12 w-full rounded-full bg-tinta font-semibold text-white shadow-lg shadow-tinta/25">
          {escolhidos.length === 0 ? "Começar sem produtos" : `Juntar ${escolhidos.length} ${escolhidos.length === 1 ? "produto" : "produtos"}`}
        </button>
        <button type="button" onClick={() => setPasso("casa")} className="mt-2 h-12 w-full text-sm font-semibold text-cinza">
          Voltar
        </button>
      </Moldura>
    );
  }

  return (
    <Moldura titulo="A sua casa" texto={aEntrar ? "Escreva o código que recebeu de quem gere a casa." : "Passo 1 de 2. A despensa é partilhada por quem vive na casa."}>
      <div role="group" aria-label="Criar ou entrar numa casa" className="grid grid-cols-2 gap-1 rounded-full bg-white p-1">
        {[false, true].map((entrar) => (
          <button key={String(entrar)} type="button" aria-pressed={aEntrar === entrar} onClick={() => { setAEntrar(entrar); setTexto(""); setErro(""); }} className={`h-11 rounded-full text-sm font-semibold ${aEntrar === entrar ? "bg-tinta text-white" : "text-cinza"}`}>
            {entrar ? "Tenho um código" : "Criar casa"}
          </button>
        ))}
      </div>
      <form onSubmit={seguir} noValidate className="mt-4 grid gap-3 text-sm font-medium">
        <label className="grid gap-1">
          {aEntrar ? "Código da casa" : "Nome da casa"}
          <input value={texto} onChange={(e) => { setTexto(e.target.value); setErro(""); }} autoCapitalize={aEntrar ? "characters" : "words"} placeholder={aEntrar ? casaDeExemplo.codigo : "Por exemplo, Casa da Polana"} className={`${campo} bg-white`} />
        </label>
        <p aria-live="polite" className="text-tomate">{erro}</p>
        <button type="submit" className="h-12 rounded-full bg-verde text-base font-semibold text-white">
          {aEntrar ? "Entrar na casa" : "Continuar"}
        </button>
      </form>
    </Moldura>
  );
}
