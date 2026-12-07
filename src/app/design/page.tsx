"use client";
import { useState } from "react";
import { Clock, NotebookPen } from "lucide-react";
import { Alternativa } from "@/components/ui/alternativa";
import { Button } from "@/components/ui/button";
import { Card, Rotulo } from "@/components/ui/card";
import { EscolhaUnica } from "@/components/ui/escolha-unica";
import { Feedback } from "@/components/ui/feedback";
import { Progresso } from "@/components/ui/progress";
import { RadarLideranca } from "@/components/ui/radar";
import { Textarea } from "@/components/ui/textarea";
import { aplicarTema } from "@/components/app/lider-provider";
import * as T from "@/components/licao/telas";
import { conteudos } from "@/lib/content";
import type { Tela } from "@/lib/content/schema";

const tiposDeTela = ["enquete", "bom-ruim", "classificacao", "quiz", "escrita", "reescrita", "acao", "reflexao"] as const;
const exemplos = tiposDeTela
  .map((tipo) => Object.values(conteudos).flatMap((c) => c.licoes.flatMap((l) => l.telas)).find((t) => t.tipo === tipo))
  .filter((t): t is Tela => !!t);

function ExemploTela({ tela }: { tela: Tela }) {
  const [estado, setEstado] = useState<unknown>(undefined);
  const p = { estado: estado as never, onEstado: setEstado as never };
  return (
    <Card>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-texto-suave">{tela.tipo}</p>
      {tela.tipo === "enquete" && <T.TelaEnquete tela={tela} {...p} />}
      {tela.tipo === "bom-ruim" && <T.TelaBomRuim tela={tela} {...p} />}
      {tela.tipo === "classificacao" && <T.TelaClassificacao tela={tela} {...p} />}
      {tela.tipo === "quiz" && <T.TelaQuiz tela={{ ...tela, questoes: tela.questoes.slice(0, 1) }} onResposta={() => {}} {...p} />}
      {tela.tipo === "escrita" && <T.TelaEscrita tela={tela} {...p} />}
      {tela.tipo === "reescrita" && <T.TelaReescrita tela={tela} {...p} />}
      {tela.tipo === "acao" && <T.TelaAcao tela={tela} {...p} />}
      {tela.tipo === "reflexao" && <T.TelaReflexao tela={tela} {...p} />}
    </Card>
  );
}

const cores = [
  ["fundo", "Fundo (areia)"],
  ["superficie", "Superfície"],
  ["superficie-2", "Superfície 2"],
  ["borda", "Borda"],
  ["borda-forte", "Borda de campo"],
  ["texto", "Texto (tinta)"],
  ["texto-suave", "Texto suave"],
  ["primaria", "Primária (argila)"],
  ["primaria-suave", "Primária suave"],
  ["apoio", "Apoio (sálvia)"],
  ["apoio-suave", "Apoio suave"],
  ["atencao", "Atenção (âmbar)"],
  ["atencao-suave", "Atenção suave"],
];

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl">{titulo}</h2>
      {children}
    </section>
  );
}

export default function Design() {
  const [opcao, setOpcao] = useState("hibrido");
  return (
    <main id="conteudo" className="mx-auto max-w-3xl space-y-12 px-5 py-10">
      <div>
        <p className="text-sm font-medium text-primaria">Página interna</p>
        <h1 className="mt-1 text-3xl">Design system</h1>
        <p className="mt-2 text-texto-suave">Tokens e componentes do Liderar com Empatia, para aprovar o visual antes das telas.</p>
        <div className="mt-4 flex gap-2">
          <Button variant="secundaria" tamanho="pequeno" onClick={() => aplicarTema("claro")}>Claro</Button>
          <Button variant="secundaria" tamanho="pequeno" onClick={() => aplicarTema("escuro")}>Escuro</Button>
          <Button variant="fantasma" tamanho="pequeno" onClick={() => aplicarTema("sistema")}>Sistema</Button>
        </div>
      </div>

      <Secao titulo="Cores">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {cores.map(([token, nome]) => (
            <div key={token} className="overflow-hidden rounded-md border border-borda">
              <div className="h-14" style={{ background: `var(--${token})` }} />
              <div className="bg-superficie px-3 py-2 text-sm">
                <p className="font-medium">{nome}</p>
                <p className="text-texto-suave">--{token}</p>
              </div>
            </div>
          ))}
        </div>
      </Secao>

      <Secao titulo="Tipografia">
        <p className="font-serif text-3xl font-semibold">Fraunces 36 · Título de página</p>
        <p className="font-serif text-2xl font-semibold">Fraunces 28 · Título de seção</p>
        <p className="font-serif text-xl font-semibold">Fraunces 22 · Pergunta, prompt</p>
        <p className="text-lg">Inter 18 · Narrativa de cenário e texto de lição, com linhas de até 65 caracteres.</p>
        <p>Inter 17 · Texto corrido da interface.</p>
        <p className="text-sm text-texto-suave">Inter 14 · Legendas e metadados.</p>
      </Secao>

      <Secao titulo="Botões">
        <div className="flex flex-wrap gap-3">
          <Button>Primário</Button>
          <Button variant="secundaria">Secundário</Button>
          <Button variant="fantasma">Fantasma</Button>
          <Button variant="link">Link</Button>
          <Button disabled>Desativado</Button>
        </div>
      </Secao>

      <Secao titulo="Card de lição">
        <Card className="flex items-start gap-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primaria-suave font-semibold text-primaria">1.1</span>
          <div className="flex-1">
            <Rotulo>Cenário de abertura</Rotulo>
            <p className="mt-1 font-serif text-xl font-semibold">O teclado ficou pesado</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-texto-suave">
              <Clock aria-hidden className="size-4" /> 7 min · em andamento
            </p>
            <Progresso className="mt-3" valor={40} rotulo="Lição 40% concluída" />
          </div>
        </Card>
      </Secao>

      <Secao titulo="Alternativas e feedback">
        <div className="space-y-3">
          <Alternativa letra="A" texto="Padrão: chamar o Caio para parear por 40 minutos agora." />
          <Alternativa letra="B" estado="selecionada" texto="Selecionada: manter o 1:1 com a Letícia." />
          <Alternativa letra="C" estado="boa" texto="Boa: perguntar o que está travando e chamar o Bruno para ajudar." />
          <Alternativa letra="D" estado="mista" texto="Mista: parear agora e remarcar o 1:1 de novo." />
          <Alternativa letra="E" estado="ruim" texto="Ruim: corrigir o PR você mesmo à noite." />
          <Alternativa letra="F" estado="esmaecida" texto="Esmaecida: alternativa não escolhida." />
        </div>
        <Feedback
          tom="bom"
          titulo="Você investigou antes de agir"
          corpo="Antes de resolver, você foi entender o que travou o Caio. O aprendizado fica no time e não só com você."
          efeitos={{ time: 2, resultado: 1, confianca: 1 }}
        />
        <Feedback
          tom="ruim"
          titulo="O prazo fica protegido. O padrão também."
          corpo="Todo mundo aprende uma regra que ninguém disse em voz alta: quando aperta, quem resolve é o líder."
          efeitos={{ time: -2, resultado: 2, confianca: -1 }}
        />
      </Secao>

      <Secao titulo="Radar">
        <Card>
          <RadarLideranca
            series={[
              { nome: "Início", notas: { escuta: 50, feedback: 31, delegacao: 25, conflito: 38, seguranca: 63, energia: 44 } },
              { nome: "Fim", notas: { escuta: 69, feedback: 63, delegacao: 56, conflito: 56, seguranca: 75, energia: 56 } },
            ]}
          />
        </Card>
      </Secao>

      <Secao titulo="Formulários">
        <EscolhaUnica
          nome="exemplo"
          legenda="Como o time trabalha?"
          opcoes={[
            { id: "presencial", rotulo: "Presencial" },
            { id: "hibrido", rotulo: "Híbrido" },
            { id: "remoto", rotulo: "Remoto" },
          ]}
          valor={opcao}
          onChange={setOpcao}
          colunas={3}
        />
        <div>
          <label htmlFor="ex-texto" className="font-medium">Campo de texto</label>
          <Textarea id="ex-texto" className="mt-2 min-h-28" placeholder="Escreva aqui…" />
        </div>
      </Secao>

      <Secao titulo="Telas de lição">
        <p className="text-texto-suave">Exemplos reais do conteúdo, interativos. Responda para ver a devolutiva.</p>
        {exemplos.map((t) => (
          <ExemploTela key={t.tipo} tela={t} />
        ))}
      </Secao>

      <Secao titulo="Entrada do diário">
        <Card className="border-apoio/30 bg-apoio-suave/50">
          <p className="flex items-center gap-2 text-sm font-semibold text-apoio">
            <NotebookPen aria-hidden className="size-4" /> Reflexão · Módulo 1
          </p>
          <p className="mt-2 font-serif text-lg font-semibold">O que você ainda faz que deveria estar com o time?</p>
          <p className="mt-2">Ainda reviso todos os PRs do módulo de cobrança. Vou combinar com o Bruno que ele revisa metade.</p>
          <p className="mt-3 text-sm text-texto-suave">6 de dezembro · salvo</p>
        </Card>
      </Secao>
    </main>
  );
}
