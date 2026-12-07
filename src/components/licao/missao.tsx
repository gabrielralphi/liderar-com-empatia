"use client";
import { useState } from "react";
import { Award, CalendarClock } from "lucide-react";
import { useLider } from "@/components/app/lider-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Md } from "@/components/ui/md";
import { Textarea } from "@/components/ui/textarea";
import type { Tela } from "@/lib/content/schema";
import type { StatusMissao } from "@/lib/storage";
import { formatarData } from "@/lib/utils";

type TelaMissao = Extract<Tela, { tipo: "missao" }>;

/** Missão da semana: checklist, aprendizado curto e conquista. Pode ser adiada uma vez. */
export function Missao({ tela, missaoId, moduloId }: { tela: TelaMissao; missaoId: string; moduloId: string }) {
  const lider = useLider();
  const salvo = lider.missoes.find((m) => m.missaoId === missaoId);
  const atual: StatusMissao = salvo ?? { missaoId, moduloId, passos: tela.passos.map(() => false), status: "aberta" };
  const [aprendizado, setAprendizado] = useState(atual.aprendizado ?? "");
  const [adiando, setAdiando] = useState(false);
  const [motivo, setMotivo] = useState("");

  const salvar = (m: Partial<StatusMissao>) => lider.salvarMissao({ ...atual, ...m });
  const registrarNoDiario = (pergunta: string, texto: string) => {
    const agora = new Date().toISOString();
    return lider.salvarEntrada({ id: `${missaoId}:${pergunta === tela.pergunta ? "aprendizado" : "adiamento"}`, tipo: "missao", moduloId, pergunta, texto, criadaEm: agora, editadaEm: agora });
  };

  if (atual.status === "feita") {
    return (
      <div className="animar-entrada space-y-6">
        <Card className="border-apoio/40 bg-apoio-suave text-center">
          <Award aria-hidden className="mx-auto size-10 text-apoio" />
          <p className="mt-3 text-sm font-semibold uppercase tracking-wide text-apoio">Conquista</p>
          <h2 className="mt-1 text-2xl">{tela.conquista.titulo}</h2>
          <p className="mt-2 text-lg">{tela.conquista.mensagem}</p>
          {atual.feitaEm && <p className="mt-3 text-sm text-texto-suave">Missão concluída em {formatarData(atual.feitaEm)}.</p>}
        </Card>
        <Card>
          <p className="text-sm font-semibold text-texto-suave">O que você escreveu</p>
          <p className="mt-2 whitespace-pre-line">{atual.aprendizado}</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primaria">Missão da semana</p>
        <h2 className="mt-1 text-2xl">{tela.titulo}</h2>
        <Md className="mt-3 text-lg">{tela.contexto}</Md>
      </div>
      {atual.status === "adiada" && (
        <p className="flex items-start gap-2 rounded-md bg-atencao-suave p-4">
          <CalendarClock aria-hidden className="mt-1 size-4 shrink-0 text-atencao" />
          Você adiou esta missão uma vez. Tudo bem: escolha um dia desta semana para ela.
        </p>
      )}
      <fieldset>
        <legend className="font-semibold">Passos</legend>
        <div className="mt-2 space-y-1">
          {tela.passos.map((p, i) => (
            <label key={p} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-sm py-2">
              <input
                type="checkbox"
                className="mt-1 size-5 accent-primaria"
                checked={atual.passos[i] ?? false}
                onChange={(e) => salvar({ passos: atual.passos.map((x, j) => (j === i ? e.target.checked : x)) })}
              />
              <span>{p}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (aprendizado.trim().length < 20) return;
          await registrarNoDiario(tela.pergunta, aprendizado.trim());
          await salvar({ status: "feita", aprendizado: aprendizado.trim(), feitaEm: new Date().toISOString() });
        }}
      >
        <label htmlFor="aprendizado" className="font-semibold">
          {tela.pergunta}
        </label>
        <Textarea id="aprendizado" className="mt-2 min-h-28" value={aprendizado} onChange={(e) => setAprendizado(e.target.value)} />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={aprendizado.trim().length < 20}>
            Marcar como feita
          </Button>
          {atual.status === "aberta" && !adiando && (
            <Button type="button" variant="fantasma" onClick={() => setAdiando(true)}>
              Não deu esta semana
            </Button>
          )}
        </div>
      </form>
      {adiando && (
        <Card className="animar-entrada">
          <label htmlFor="motivo" className="font-semibold">
            O que te impediu?
          </label>
          <p className="text-sm text-texto-suave">Sem julgamento. A resposta vai para o seu diário, e a missão fica para a próxima semana.</p>
          <Textarea id="motivo" className="mt-2 min-h-20" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
          <Button
            className="mt-3"
            variant="secundaria"
            disabled={motivo.trim().length < 5}
            onClick={async () => {
              await registrarNoDiario("O que te impediu de fazer a missão?", motivo.trim());
              await salvar({ status: "adiada", motivoAdiamento: motivo.trim() });
              setAdiando(false);
            }}
          >
            Adiar para a próxima semana
          </Button>
        </Card>
      )}
    </div>
  );
}
