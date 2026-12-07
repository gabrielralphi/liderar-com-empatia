import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DimensaoId, Efeitos } from "@/lib/content/schema";

const nomes: Record<DimensaoId, string> = { time: "Time", resultado: "Resultado", confianca: "Confiança" };

export type TomFeedback = "bom" | "misto" | "ruim";

export function tomDosEfeitos(e: Efeitos): TomFeedback {
  const soma = Object.values(e).reduce((a, b) => a + (b ?? 0), 0);
  const algumNegativo = Object.values(e).some((v) => (v ?? 0) < 0);
  if (soma >= 3 && !algumNegativo) return "bom";
  if (soma <= 0) return "ruim";
  return "misto";
}

function Eixo({ id, valor }: { id: DimensaoId; valor: number }) {
  const Icone = valor > 0 ? ArrowUp : valor < 0 ? ArrowDown : Minus;
  const descricao = valor > 0 ? `sobe ${valor}` : valor < 0 ? `cai ${-valor}` : "não muda";
  return (
    <li className="flex items-center gap-2 rounded-full bg-superficie px-3 py-1 text-sm">
      <Icone aria-hidden className={cn("size-4", valor > 0 ? "text-apoio" : valor < 0 ? "text-atencao" : "text-texto-suave")} />
      <span>
        {nomes[id]} <span className="sr-only">{descricao}</span>
        <span aria-hidden className="text-texto-suave">
          {valor > 0 ? `+${valor}` : valor < 0 ? `${valor}` : "0"}
        </span>
      </span>
    </li>
  );
}

/** Consequência de uma escolha nos 3 eixos (time, resultado, confiança) e o texto que explica. */
export function Feedback({ titulo, corpo, efeitos, tom }: { titulo: string; corpo: string; efeitos: Efeitos; tom: TomFeedback }) {
  return (
    <div
      role="status"
      className={cn(
        "animar-entrada rounded-md border p-5",
        tom === "bom" ? "border-apoio/40 bg-apoio-suave" : "border-atencao/40 bg-atencao-suave",
      )}
    >
      <p className="font-serif text-xl font-semibold">{titulo}</p>
      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Consequências">
        {(["time", "resultado", "confianca"] as const).map((d) => (
          <Eixo key={d} id={d} valor={efeitos[d] ?? 0} />
        ))}
      </ul>
      <p className="mt-3 leading-relaxed">{corpo}</p>
    </div>
  );
}
