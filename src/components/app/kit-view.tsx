"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { kit, modulos } from "@/lib/content";
import type { ItemKit } from "@/lib/content/schema";

function baixar(item: ItemKit) {
  const blob = new Blob([item.modelo], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${item.id}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

function Modelo({ item }: { item: ItemKit }) {
  const [copiado, setCopiado] = useState(false);
  const modulo = modulos.find((m) => m.id === item.moduloId)!;
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(item.modelo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      baixar(item);
    }
  };
  return (
    <Card id={item.id} className="scroll-mt-24">
      <h2 className="text-2xl">{item.titulo}</h2>
      <p className="mt-1 text-texto-suave">{item.descricao}</p>
      <p className="mt-2 text-sm text-texto-suave">
        <span className="font-semibold text-texto">Quando usar:</span> {item.quando}{" "}
        <Link href={`/trilha/${modulo.id}`} className="text-primaria underline underline-offset-4">
          Módulo {modulo.numero}
        </Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="secundaria" tamanho="pequeno" onClick={copiar}>
          {copiado ? <Check aria-hidden /> : <Copy aria-hidden />}
          {copiado ? "Copiado" : "Copiar"}
        </Button>
        <Button variant="secundaria" tamanho="pequeno" onClick={() => baixar(item)}>
          <Download aria-hidden /> Baixar .md
        </Button>
        <span role="status" className="sr-only">
          {copiado ? "Modelo copiado para a área de transferência" : ""}
        </span>
      </div>
      <details className="mt-4 rounded-md border border-borda bg-superficie-2 p-4">
        <summary className="min-h-8 cursor-pointer font-semibold">Ver o modelo</summary>
        <pre className="mt-3 overflow-x-auto font-mono text-sm leading-relaxed whitespace-pre-wrap">{item.modelo}</pre>
      </details>
    </Card>
  );
}

export function KitView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">Kit do líder</h1>
        <p className="mt-2 text-texto-suave">
          Modelos prontos para copiar e adaptar. Eles estão em Markdown, então funcionam no Notion, no Confluence, no Google Docs e no
          repositório do time.
        </p>
        <nav aria-label="Modelos do kit" className="mt-4 flex flex-wrap gap-2">
          {kit.map((k) => (
            <a key={k.id} href={`#${k.id}`} className="inline-flex min-h-10 items-center rounded-full border border-borda-forte bg-superficie px-3 text-sm hover:border-primaria">
              {k.titulo}
            </a>
          ))}
        </nav>
      </div>
      {kit.map((k) => (
        <Modelo key={k.id} item={k} />
      ))}
    </div>
  );
}
