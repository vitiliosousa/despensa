import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-sm flex-col items-center justify-center px-6 text-center">
      <h1 className="font-titulo text-3xl font-bold">Esta página não existe</h1>
      <p className="mt-2 text-cinza">O endereço pode estar mal escrito ou a página já mudou de sítio.</p>
      <Link href="/" className="mt-6 inline-flex h-12 items-center rounded-full bg-verde px-6 font-semibold text-white">
        Voltar ao Hoje
      </Link>
    </div>
  );
}
