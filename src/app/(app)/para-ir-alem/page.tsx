import type { Metadata } from "next";
import Link from "next/link";
import { Md } from "@/components/ui/md";
import { conteudos, modulos } from "@/lib/content";

export const metadata: Metadata = { title: "Para ir além" };

export default function ParaIrAlem() {
  const total = modulos.reduce((n, m) => n + (conteudos[m.id]?.referencias.length ?? 0), 0);
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl">Para ir além</h1>
        <p className="mt-2 text-texto-suave">
          As {total} referências por trás do curso, organizadas por módulo: livros, artigos e pesquisas. Quando houver edição em
          português, o título aparece primeiro em português.
        </p>
      </div>
      {modulos.map((m) => {
        const refs = conteudos[m.id]?.referencias ?? [];
        if (!refs.length) return null;
        return (
          <section key={m.id} aria-labelledby={`refs-${m.id}`}>
            <h2 id={`refs-${m.id}`} className="text-xl">
              <span className="text-texto-suave">Módulo {m.numero} · </span>
              <Link href={`/trilha/${m.id}`} className="hover:underline">
                {m.titulo}
              </Link>
            </h2>
            <ul className="mt-3 space-y-2 border-l-2 border-borda pl-4">
              {refs.map((r) => (
                <li key={r}>
                  <Md>{r}</Md>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
