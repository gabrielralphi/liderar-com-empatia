"use client";
import { Check, CircleCheck, Eye, ThumbsDown, ThumbsUp } from "lucide-react";
import { Alternativa, type EstadoAlternativa } from "@/components/ui/alternativa";
import { Button } from "@/components/ui/button";
import { Card, Rotulo } from "@/components/ui/card";
import { Md } from "@/components/ui/md";
import { Textarea } from "@/components/ui/textarea";
import type { Tela } from "@/lib/content/schema";
import { cn } from "@/lib/utils";

type De<T extends Tela["tipo"]> = Extract<Tela, { tipo: T }>;
export type PropsTela<T extends Tela["tipo"], E> = {
  tela: De<T>;
  estado: E | undefined;
  onEstado: (e: E) => void;
};

const letras = ["A", "B", "C", "D", "E"];

function Titulo({ rotulo, children }: { rotulo?: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      {rotulo && <p className="text-sm font-medium text-primaria">{rotulo}</p>}
      <h2 className="mt-1 text-2xl">{children}</h2>
    </div>
  );
}

/* ---------- Texto ---------- */
export function TelaTexto({ tela }: PropsTela<"texto", never>) {
  return (
    <>
      <Titulo rotulo={tela.rotulo}>{tela.titulo}</Titulo>
      <Md className="text-lg">{tela.corpo}</Md>
    </>
  );
}

/* ---------- Enquete (sem resposta certa) ---------- */
export function TelaEnquete({ tela, estado, onEstado }: PropsTela<"enquete", { escolha: number }>) {
  return (
    <>
      {tela.rotulo && <p className="mb-2 text-sm font-medium text-primaria">{tela.rotulo}</p>}
      <Md className="text-lg">{tela.narrativa}</Md>
      <p className="mt-6 font-serif text-xl font-semibold">{tela.pergunta}</p>
      <p className="text-sm text-texto-suave">Não existe resposta certa aqui.</p>
      <div className="mt-4 space-y-3">
        {tela.opcoes.map((o, i) => (
          <Alternativa
            key={o}
            letra={letras[i]}
            texto={o}
            estado={estado ? (estado.escolha === i ? "selecionada" : "esmaecida") : "padrao"}
            disabled={!!estado}
            onClick={() => onEstado({ escolha: i })}
          />
        ))}
      </div>
      {estado && (
        <div role="status" className="animar-entrada mt-6 rounded-md bg-apoio-suave p-5">
          <Md>{tela.devolutiva}</Md>
        </div>
      )}
    </>
  );
}

/* ---------- Bom vs. ruim ---------- */
export function TelaBomRuim({ tela }: PropsTela<"bom-ruim", never>) {
  return (
    <>
      <Titulo rotulo="Bom vs. ruim">{tela.titulo}</Titulo>
      <div className="space-y-4">
        {tela.versoes.map((v) => {
          const Icone = v.tom === "bom" ? ThumbsUp : ThumbsDown;
          return (
            <Card key={v.rotulo} className={cn(v.tom === "bom" ? "border-apoio/40 bg-apoio-suave/60" : "border-atencao/40 bg-atencao-suave/60")}>
              <p className={cn("flex items-center gap-2 text-sm font-semibold", v.tom === "bom" ? "text-apoio" : "text-atencao")}>
                <Icone aria-hidden className="size-4" /> {v.rotulo}
              </p>
              <Md className="mt-2">{v.texto}</Md>
              {v.consequencia && (
                <div className="mt-3 border-t border-borda pt-3">
                  <p className="text-sm font-semibold">O que aconteceu de verdade</p>
                  <Md className="mt-1 text-texto-suave">{v.consequencia}</Md>
                </div>
              )}
            </Card>
          );
        })}
      </div>
      {tela.nota && <Md className="mt-5">{tela.nota}</Md>}
    </>
  );
}

/* ---------- Classificação (cada item numa categoria) ---------- */
export function TelaClassificacao({ tela, estado, onEstado }: PropsTela<"classificacao", { respostas: Record<string, number> }>) {
  const respostas = estado?.respostas ?? {};
  const acertos = tela.itens.filter((i) => respostas[i.id] === i.correta).length;
  const feitos = Object.keys(respostas).length;
  return (
    <>
      <Titulo rotulo="Exercício">{tela.titulo}</Titulo>
      <Md>{tela.instrucao}</Md>
      <ol className="mt-6 space-y-5">
        {tela.itens.map((item, n) => {
          const r = respostas[item.id];
          const respondido = r !== undefined;
          return (
            <li key={item.id}>
              <fieldset className="rounded-md border border-borda bg-superficie p-4">
                <legend className="sr-only">Item {n + 1}</legend>
                <p className="font-semibold">{item.texto}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {tela.categorias.map((c, i) => {
                    const certa = respondido && i === item.correta;
                    const errada = respondido && i === r && r !== item.correta;
                    return (
                      <button
                        key={c}
                        type="button"
                        disabled={respondido}
                        aria-pressed={r === i}
                        onClick={() => onEstado({ respostas: { ...respostas, [item.id]: i } })}
                        className={cn(
                          "min-h-11 rounded-full border-2 px-4 text-sm font-medium transition-colors",
                          !respondido && "border-borda-forte hover:border-primaria hover:bg-primaria-suave/40",
                          certa && "border-apoio bg-apoio-suave",
                          errada && "border-atencao bg-atencao-suave",
                          respondido && !certa && !errada && "border-borda text-texto-suave opacity-70",
                        )}
                      >
                        {certa && <Check aria-hidden className="mr-1 inline size-4 text-apoio" />}
                        {c}
                        {certa && <span className="sr-only"> (resposta recomendada)</span>}
                        {errada && <span className="sr-only"> (sua escolha)</span>}
                      </button>
                    );
                  })}
                </div>
                {respondido && (
                  <div role="status" className="animar-entrada mt-3 text-texto-suave">
                    <p className={cn("text-sm font-semibold", r === item.correta ? "text-apoio" : "text-atencao")}>
                      {r === item.correta ? "Isso." : `Melhor: ${tela.categorias[item.correta]}.`}
                    </p>
                    <Md className="mt-1">{item.porque}</Md>
                  </div>
                )}
              </fieldset>
            </li>
          );
        })}
      </ol>
      {feitos === tela.itens.length && (
        <p role="status" className="mt-5 font-semibold">
          {acertos} de {tela.itens.length} na mesma linha da recomendação. O que vale aqui é o raciocínio, não a nota.
        </p>
      )}
    </>
  );
}

/* ---------- Quiz (explicação em cada alternativa) ---------- */
export function TelaQuiz({
  tela,
  estado,
  onEstado,
  onResposta,
}: PropsTela<"quiz", { respostas: Record<string, number> }> & { onResposta: (questaoId: string, alternativa: number, correta: boolean) => void }) {
  const respostas = estado?.respostas ?? {};
  const feitas = tela.questoes.filter((q) => respostas[q.id] !== undefined);
  const acertos = feitas.filter((q) => q.alternativas[respostas[q.id]].correta).length;
  return (
    <>
      <Titulo rotulo="Exercício">{tela.titulo}</Titulo>
      {tela.instrucao && <Md>{tela.instrucao}</Md>}
      <ol className="mt-6 space-y-8">
        {tela.questoes.map((q, n) => {
          const r = respostas[q.id];
          const respondida = r !== undefined;
          const estadoDe = (i: number): EstadoAlternativa => {
            if (!respondida) return "padrao";
            if (q.alternativas[i].correta) return "boa";
            if (i === r) return "ruim";
            return "esmaecida";
          };
          return (
            <li key={q.id}>
              <p className="text-sm text-texto-suave">
                {n + 1} de {tela.questoes.length}
              </p>
              <p className="font-serif text-xl font-semibold">{q.enunciado}</p>
              {q.contexto && <p className="mt-1 text-texto-suave">{q.contexto}</p>}
              <div className="mt-3 space-y-2">
                {q.alternativas.map((a, i) => (
                  <div key={a.texto}>
                    <Alternativa
                      letra={letras[i]}
                      texto={a.texto}
                      estado={estadoDe(i)}
                      disabled={respondida}
                      onClick={() => {
                        onEstado({ respostas: { ...respostas, [q.id]: i } });
                        onResposta(q.id, i, a.correta);
                      }}
                    />
                    {respondida && (
                      <div className={cn("animar-entrada px-4 pb-1 pt-2 text-sm", i === r || a.correta ? "text-texto" : "text-texto-suave")}>
                        {i === r && <span className="font-semibold">Sua escolha. </span>}
                        <Md>{a.explicacao}</Md>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
      {feitas.length === tela.questoes.length && tela.questoes.length > 1 && (
        <p role="status" className="mt-6 font-semibold">
          Você acertou {acertos} de {tela.questoes.length}. Leia as explicações das que errou: é nelas que está o aprendizado.
        </p>
      )}
    </>
  );
}

/* ---------- Escrita (vai para o diário) ---------- */
export function TelaEscrita({ tela, estado, onEstado }: PropsTela<"escrita", { valores: Record<string, string> }>) {
  const valores = estado?.valores ?? {};
  const alterar = (id: string, v: string) => onEstado({ valores: { ...valores, [id]: v } });
  return (
    <>
      <Titulo rotulo="Exercício">{tela.titulo}</Titulo>
      <Md>{tela.instrucao}</Md>
      <div className="mt-6 space-y-5">
        {tela.campos.map((c, i) => (
          <div key={c.id}>
            <label htmlFor={`campo-${c.id}`} className="font-medium">
              {c.rotulo}
            </label>
            {c.exemplo && !valores[c.id] && (
              <p className="mt-1 text-sm text-texto-suave">
                Exemplo: <em>{c.exemplo}</em>{" "}
                <button type="button" className="font-medium text-primaria underline underline-offset-4" onClick={() => alterar(c.id, c.exemplo!)}>
                  usar como ponto de partida
                </button>
              </p>
            )}
            <Textarea
              id={`campo-${c.id}`}
              className="mt-2 min-h-24"
              value={valores[c.id] ?? ""}
              placeholder={c.placeholder}
              onChange={(e) => alterar(c.id, e.target.value)}
              aria-describedby={i === 0 ? "escrita-ajuda" : undefined}
            />
          </div>
        ))}
      </div>
      <p id="escrita-ajuda" className="mt-3 text-sm text-texto-suave">
        Fica salvo no seu diário. Preencha pelo menos o primeiro campo para continuar.
      </p>
    </>
  );
}

/* ---------- Reescrita (ex.: feedback em SBI) ---------- */
export function TelaReescrita({ tela, estado, onEstado }: PropsTela<"reescrita", { texto: string; revelado: boolean; checks: boolean[] }>) {
  const atual = estado ?? { texto: "", revelado: false, checks: tela.checklist.map(() => false) };
  const texto = atual.texto;
  const setTexto = (v: string) => onEstado({ ...atual, texto: v });
  return (
    <>
      <Titulo rotulo="Exercício de reescrita">{tela.titulo}</Titulo>
      <Md>{tela.contexto}</Md>
      <Card className="mt-5 border-atencao/40 bg-atencao-suave/60">
        <Rotulo>Versão original</Rotulo>
        <p className="mt-2 text-lg">{tela.original}</p>
      </Card>
      <label htmlFor="reescrita" className="mt-6 block font-medium">
        {tela.instrucao}
      </label>
      <Textarea id="reescrita" className="mt-2 min-h-36" value={texto} onChange={(e) => setTexto(e.target.value)} />
      {!atual.revelado ? (
        <Button
          variant="secundaria"
          className="mt-4"
          disabled={texto.trim().length < 20}
          onClick={() => onEstado({ ...atual, texto, revelado: true })}
        >
          <Eye aria-hidden /> Ver a versão de referência
        </Button>
      ) : (
        <div className="animar-entrada mt-6 space-y-5">
          <Card className="border-apoio/40 bg-apoio-suave/60">
            <Rotulo>Uma versão de referência</Rotulo>
            <Md className="mt-2">{tela.referencia}</Md>
          </Card>
          <fieldset>
            <legend className="font-medium">Compare com a sua. A sua versão…</legend>
            <div className="mt-2 space-y-2">
              {tela.checklist.map((c, i) => (
                <label key={c} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-sm px-1 py-2">
                  <input
                    type="checkbox"
                    className="mt-1 size-5 accent-primaria"
                    checked={atual.checks[i] ?? false}
                    onChange={(e) => onEstado({ ...atual, texto, checks: atual.checks.map((x, j) => (j === i ? e.target.checked : x)) })}
                  />
                  <span>{c}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}
    </>
  );
}

/* ---------- Ação desta lição ---------- */
export function TelaAcao({ tela }: PropsTela<"acao", never>) {
  return (
    <>
      <Titulo rotulo="Para esta semana">Ação desta lição</Titulo>
      <Card className="border-primaria/40 bg-primaria-suave/50">
        <Md className="text-lg">{tela.texto}</Md>
      </Card>
    </>
  );
}

/* ---------- Reflexão do módulo ---------- */
export function TelaReflexao({ tela, estado, onEstado }: PropsTela<"reflexao", { respostas: string[] }>) {
  const respostas = estado?.respostas ?? tela.perguntas.map(() => "");
  const feitas = respostas.filter((r) => r.trim().length > 0).length;
  return (
    <>
      <Titulo rotulo="Reflexão">Escreva para você</Titulo>
      <p className="text-texto-suave">
        Responda pelo menos {tela.minimo} das {tela.perguntas.length} perguntas. Tudo fica no seu diário, e só você lê.
      </p>
      <div className="mt-6 space-y-6">
        {tela.perguntas.map((p, i) => (
          <div key={p}>
            <label htmlFor={`refl-${i}`} className="font-serif text-lg font-semibold">
              {p}
            </label>
            <Textarea
              id={`refl-${i}`}
              className="mt-2 min-h-28"
              value={respostas[i]}
              onChange={(e) => onEstado({ respostas: respostas.map((r, j) => (j === i ? e.target.value : r)) })}
            />
          </div>
        ))}
      </div>
      <p className="mt-4 flex items-center gap-2 text-sm text-texto-suave" aria-live="polite">
        {feitas >= tela.minimo && <CircleCheck aria-hidden className="size-4 text-apoio" />}
        {feitas} de {tela.minimo} respostas necessárias
      </p>
    </>
  );
}
