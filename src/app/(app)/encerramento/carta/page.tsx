"use client";
import { useState } from "react";
import Link from "next/link";
import { useLider } from "@/components/app/lider-provider";
import { VoltarEncerramento } from "@/components/app/voltar-encerramento";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ID_RELEITURA_CARTA } from "@/lib/encerramento";
import { formatarData } from "@/lib/utils";

const PERGUNTA = "Resposta à carta do primeiro dia";

export default function Carta() {
  const lider = useLider();
  const carta = lider.diario.find((e) => e.tipo === "carta");
  const resposta = lider.diario.find((e) => e.id === ID_RELEITURA_CARTA);
  const [texto, setTexto] = useState(resposta?.texto ?? "");
  const [salvo, setSalvo] = useState(false);

  const salvar = async () => {
    const agora = new Date().toISOString();
    await lider.salvarEntrada({
      id: ID_RELEITURA_CARTA,
      tipo: "reflexao",
      moduloId: "m12",
      pergunta: PERGUNTA,
      texto: texto.trim(),
      criadaEm: resposta?.criadaEm ?? agora,
      editadaEm: agora,
    });
    setSalvo(true);
  };

  return (
    <div className="space-y-6">
      <VoltarEncerramento />
      <div>
        <p className="text-sm font-medium text-primaria">Encerramento</p>
        <h1 className="mt-1 text-3xl">A carta do primeiro dia</h1>
      </div>
      {carta ? (
        <>
          <p className="text-texto-suave">
            Em {formatarData(carta.criadaEm)}, antes da primeira lição, você respondeu: &ldquo;{carta.pergunta ?? "Que líder eu quero ser daqui a 90 dias?"}&rdquo;
          </p>
          <Card className="bg-superficie-2">
            <blockquote className="font-serif text-xl leading-relaxed whitespace-pre-line">{carta.texto}</blockquote>
          </Card>
          <Card>
            <label htmlFor="resposta-carta" className="block font-serif text-xl font-semibold">
              O que você diria hoje a quem escreveu esta carta?
            </label>
            <p className="mt-1 text-sm text-texto-suave">O que mudou, o que não mudou, o que você entendeu de outro jeito. Vai para o diário.</p>
            <Textarea
              id="resposta-carta"
              className="mt-3 min-h-40"
              value={texto}
              onChange={(e) => {
                setTexto(e.target.value);
                setSalvo(false);
              }}
            />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button onClick={salvar} disabled={texto.trim().length < 10}>
                {resposta ? "Atualizar a resposta" : "Guardar a resposta"}
              </Button>
              {salvo && (
                <p role="status" className="text-sm font-medium text-apoio">
                  Guardada no diário.
                </p>
              )}
            </div>
          </Card>
          <Button asChild variant="secundaria">
            <Link href="/encerramento/plano">Próximo: o seu plano 30-60-90</Link>
          </Button>
        </>
      ) : (
        <Card>
          <p>Não encontramos a carta do primeiro dia. Se você restaurou um backup antigo, ela pode não ter vindo junto.</p>
        </Card>
      )}
    </div>
  );
}
