"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useState, type FormEvent } from "react";
import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { useDespensa } from "../estado";
import { Moldura } from "../moldura";
import { campo, Icone } from "../ui";

type Modo = "entrar" | "criar" | "recuperar" | "enviado";

const textos: Record<Modo, { titulo: string; texto: string; botao: string }> = {
  entrar: { titulo: "Entrar", texto: "A despensa da sua casa, sempre à mão.", botao: "Entrar" },
  criar: { titulo: "Criar conta", texto: "Demora menos de um minuto.", botao: "Criar conta" },
  recuperar: { titulo: "Recuperar a palavra-passe", texto: "Enviamos uma ligação para o seu email.", botao: "Enviar ligação" },
  enviado: { titulo: "Veja o seu email", texto: "Se houver uma conta com esse endereço, vai receber a ligação.", botao: "Voltar a entrar" },
};

export function Entrar() {
  const router = useRouter();
  const { guardarPerfil } = useDespensa();
  const [modo, setModo] = useState<Modo>("entrar");
  const [erro, setErro] = useState("");
  const [aVer, setAVer] = useState(false);

  // O Next esconde o ecrã em vez de o desmontar: voltar sempre ao início.
  useLayoutEffect(
    () => () => {
      setModo("entrar");
      setErro("");
      setAVer(false);
    },
    [],
  );

  const mudar = (novo: Modo) => {
    setModo(novo);
    setErro("");
  };

  function submeter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (modo === "enviado") return mudar("entrar");
    const formulario = e.currentTarget;
    const dados = new FormData(formulario);
    const texto = (nome: string) => String(dados.get(nome) ?? "");
    if (modo === "criar" && !texto("nome").trim()) return setErro("Escreva o seu nome.");
    if (!/^\S+@\S+\.\S+$/.test(texto("email").trim())) return setErro("Escreva um email válido, por exemplo nome@exemplo.com.");
    if (modo === "recuperar") return mudar("enviado");
    if (texto("senha").length < 8) return setErro("A palavra-passe tem pelo menos 8 caracteres.");
    if (modo === "criar") guardarPerfil({ nome: texto("nome").trim(), email: texto("email").trim() });
    formulario.reset();
    router.push(modo === "criar" ? "/comecar" : "/");
  }

  return (
    <Moldura titulo={textos[modo].titulo} texto={textos[modo].texto}>
      <form onSubmit={submeter} onChange={() => setErro("")} noValidate className="grid gap-3 text-sm font-medium">
        {modo === "criar" && (
          <label className="grid gap-1">
            Nome
            <input name="nome" autoComplete="given-name" className={`${campo} bg-white`} />
          </label>
        )}
        {modo !== "enviado" && (
          <label className="grid gap-1">
            Email
            <input name="email" type="email" autoComplete="email" className={`${campo} bg-white`} />
          </label>
        )}
        {(modo === "entrar" || modo === "criar") && (
          <div className="grid gap-1">
            <label htmlFor="senha">Palavra-passe</label>
            <div className="relative">
              <input id="senha" name="senha" type={aVer ? "text" : "password"} autoComplete={modo === "criar" ? "new-password" : "current-password"} aria-describedby={modo === "criar" ? "regra" : undefined} className={`${campo} bg-white pr-14`} />
              <button type="button" aria-pressed={aVer} aria-label="Mostrar a palavra-passe" onClick={() => setAVer(!aVer)} className="absolute right-0.5 top-0.5 grid size-11 place-items-center rounded-full text-cinza">
                <Icone icon={aVer ? ViewOffSlashIcon : ViewIcon} size={20} />
              </button>
            </div>
            {modo === "criar" && <span id="regra" className="font-normal text-cinza">Pelo menos 8 caracteres.</span>}
          </div>
        )}
        {modo === "entrar" && (
          <button type="button" onClick={() => mudar("recuperar")} className="h-11 justify-self-end font-semibold text-verde">
            Esqueceu a palavra-passe?
          </button>
        )}
        <p aria-live="polite" className="text-tomate">{erro}</p>
        <button type="submit" className="h-12 rounded-full bg-verde text-base font-semibold text-white">
          {textos[modo].botao}
        </button>
      </form>

      {modo !== "enviado" && (
        <button type="button" onClick={() => mudar(modo === "entrar" ? "criar" : "entrar")} className="mt-3 h-12 w-full rounded-full text-sm font-semibold text-verde">
          {modo === "entrar" ? "Ainda não tem conta? Criar conta" : "Já tem conta? Entrar"}
        </button>
      )}
      <p className="mt-4 text-center text-xs text-cinza">Demonstração: nada é enviado nem guardado.</p>
    </Moldura>
  );
}
