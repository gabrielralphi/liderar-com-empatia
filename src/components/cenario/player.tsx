"use client";
import { useEffect, useRef, useState } from "react";
import { Alternativa, type EstadoAlternativa } from "@/components/ui/alternativa";
import { Button } from "@/components/ui/button";
import { Feedback, tomDosEfeitos } from "@/components/ui/feedback";
import { Progresso } from "@/components/ui/progress";
import { estadoDoCenario, totalDeEtapas, type Caminho } from "@/lib/cenario";
import type { Cenario, Escolha } from "@/lib/content/schema";
import { cn } from "@/lib/utils";

const letras = ["A", "B", "C", "D"];
const tomFinal = {
  bom: { rotulo: "Bom final", classe: "border-apoio/50 bg-apoio-suave" },
  misto: { rotulo: "Final misto", classe: "border-atencao/50 bg-atencao-suave" },
  ruim: { rotulo: "Final difícil", classe: "border-atencao/50 bg-atencao-suave" },
};

/**
 * Motor de cenário ramificado: mostra a etapa, recebe a escolha, mostra a consequência
 * e, no fim, o desfecho calculado pelo caminho inteiro.
 */
export function CenarioPlayer({
  cenario,
  onConcluir,
  rodape,
}: {
  cenario: Cenario;
  onConcluir: (caminho: Caminho, finalId: string) => void;
  rodape?: React.ReactNode;
}) {
  const [caminho, setCaminho] = useState<Caminho>([]);
  const [escolhida, setEscolhida] = useState<Escolha | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const concluido = useRef(false);
  const estado = estadoDoCenario(cenario, caminho);
  const total = totalDeEtapas(cenario);

  // Ao mudar de etapa, o foco vai para o início da nova etapa (teclado e leitor de tela).
  useEffect(() => {
    if (caminho.length > 0) titulo.current?.focus();
  }, [caminho.length]);

  useEffect(() => {
    if (estado.tipo === "final" && !concluido.current) {
      concluido.current = true;
      onConcluir(caminho, estado.noId);
    }
  }, [estado.tipo, estado.noId, caminho, onConcluir]);

  if (estado.tipo === "final") {
    const t = tomFinal[estado.no.tone];
    return (
      <section aria-labelledby="titulo-final" className="animar-entrada">
        <div className={cn("rounded-lg border p-6", t.classe)}>
          <p className="text-sm font-semibold uppercase tracking-wide">{t.rotulo}</p>
          <h2 id="titulo-final" ref={titulo} tabIndex={-1} className="mt-2 text-2xl">
            {estado.no.title}
          </h2>
          {estado.no.when && <p className="mt-1 text-sm text-texto-suave">{estado.no.when}</p>}
          <div className="mt-4 space-y-3">
            {estado.no.narrative.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <p className="mt-5 font-serif text-xl font-semibold leading-snug">{estado.no.lesson}</p>
          <p className="mt-3 text-sm text-texto-suave">Por que este final: {estado.porque}</p>
        </div>
        <h3 className="mt-8 text-xl">Para levar</h3>
        <ul className="mt-3 space-y-2">
          {estado.no.takeaways.map((x) => (
            <li key={x} className="flex gap-3">
              <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primaria" />
              {x}
            </li>
          ))}
        </ul>
        {rodape && <div className="mt-8">{rodape}</div>}
      </section>
    );
  }

  const no = estado.no;
  const estadoDe = (e: Escolha): EstadoAlternativa => {
    if (!escolhida) return "padrao";
    if (e.id !== escolhida.id) return "esmaecida";
    const tom = tomDosEfeitos(e.effects);
    return tom === "bom" ? "boa" : tom === "misto" ? "mista" : "ruim";
  };

  return (
    <section aria-labelledby="titulo-etapa" key={estado.noId} className="animar-entrada">
      <div className="mb-6 flex items-center gap-3">
        <p className="shrink-0 text-sm text-texto-suave">
          Etapa {no.step} de {total}
        </p>
        <Progresso valor={(no.step / total) * 100} rotulo={`Cenário, etapa ${no.step} de ${total}`} />
      </div>
      <h2 id="titulo-etapa" ref={titulo} tabIndex={-1} className="text-sm font-medium text-primaria">
        {no.when ?? `Etapa ${no.step}`}
      </h2>
      <div className="mt-2 space-y-3 text-lg leading-relaxed">
        {no.narrative.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <p className="mt-6 font-serif text-xl font-semibold">{no.prompt}</p>
      <div className="mt-4 space-y-3">
        {no.choices.map((e, i) => (
          <Alternativa
            key={e.id}
            letra={letras[i]}
            texto={e.text}
            estado={estadoDe(e)}
            disabled={!!escolhida}
            onClick={() => setEscolhida(e)}
          />
        ))}
      </div>
      {escolhida && (
        <div className="mt-6 space-y-4">
          <Feedback
            titulo={escolhida.feedback.title}
            corpo={escolhida.feedback.body}
            efeitos={escolhida.effects}
            tom={tomDosEfeitos(escolhida.effects)}
          />
          <Button
            onClick={() => {
              setCaminho((c) => [...c, { noId: estado.noId, escolhaId: escolhida.id }]);
              setEscolhida(null);
            }}
          >
            {escolhida.next ? "Ver o que acontece" : "Ver o desfecho"}
          </Button>
        </div>
      )}
    </section>
  );
}
