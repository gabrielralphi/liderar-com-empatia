"use client";
import { useState } from "react";
import Link from "next/link";
import { Download, Printer } from "lucide-react";
import { useLider } from "@/components/app/lider-provider";
import { VoltarEncerramento } from "@/components/app/voltar-encerramento";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ID_PLANO, camposPlano, planoCompleto, planoEmMarkdown, type CampoPlano } from "@/lib/encerramento";
import { formatarData } from "@/lib/utils";

type Dados = Partial<Record<CampoPlano, string>>;

/** O que o líder já escreveu na lição 12.2 entra como ponto de partida. */
const daLicao: Partial<Record<CampoPlano, string>> = { d30: "m12-l2:d30", d60: "m12-l2:d60", d90: "m12-l2:d90" };

const grupos = [...new Set(camposPlano.map((c) => c.grupo))];

export default function Plano() {
  const lider = useLider();
  const salvo = lider.diario.find((e) => e.id === ID_PLANO);
  const [dados, setDados] = useState<Dados>(() => {
    if (salvo?.dados) return salvo.dados as Dados;
    const inicial: Dados = {};
    for (const [campo, id] of Object.entries(daLicao)) {
      const e = lider.diario.find((x) => x.id === id);
      if (e) inicial[campo as CampoPlano] = e.texto;
    }
    return inicial;
  });
  const [mensagem, setMensagem] = useState("");
  const inicio = salvo ? formatarData(salvo.criadaEm) : formatarData(new Date().toISOString());
  const nome = lider.perfil?.nomeCertificado;
  const completo = planoCompleto(dados);

  const salvar = async () => {
    const agora = new Date().toISOString();
    await lider.salvarEntrada({
      id: ID_PLANO,
      tipo: "plano-30-60-90",
      moduloId: "m12",
      pergunta: "Plano 30-60-90",
      texto: planoEmMarkdown(dados, inicio, nome),
      dados: dados as Record<string, string>,
      criadaEm: salvo?.criadaEm ?? agora,
      editadaEm: agora,
    });
    setMensagem("Plano guardado no diário.");
  };

  const baixar = () => {
    const blob = new Blob([planoEmMarkdown(dados, inicio, nome)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "plano-30-60-90.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <VoltarEncerramento />
      <div>
        <p className="text-sm font-medium text-primaria">Encerramento</p>
        <h1 className="mt-1 text-3xl">Seu plano 30-60-90</h1>
        <p className="mt-2 text-texto-suave">
          Para os próximos 90 dias, no seu time real. Poucos objetivos por fase, cada um com um sinal de sucesso que dá para observar.
          {Object.keys(daLicao).some((k) => dados[k as CampoPlano]) && !salvo && " Trouxemos o que você escreveu na lição 12.2 como ponto de partida."}
        </p>
      </div>

      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (completo) salvar();
        }}
      >
        {grupos.map((g) => (
          <Card key={g} className="break-inside-avoid">
            <h2 className="text-xl">{g}</h2>
            <div className="mt-3 space-y-4">
              {camposPlano
                .filter((c) => c.grupo === g)
                .map((c) => (
                  <div key={c.id}>
                    <label htmlFor={`plano-${c.id}`} className="block font-medium">
                      {c.rotulo}
                    </label>
                    <Textarea
                      id={`plano-${c.id}`}
                      className="mt-1 min-h-20"
                      placeholder={`Ex.: ${c.exemplo}`}
                      value={dados[c.id] ?? ""}
                      onChange={(e) => {
                        setDados({ ...dados, [c.id]: e.target.value });
                        setMensagem("");
                      }}
                    />
                  </div>
                ))}
            </div>
          </Card>
        ))}

        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <Button type="submit" disabled={!completo}>
            {salvo ? "Atualizar o plano" : "Guardar o plano"}
          </Button>
          <Button type="button" variant="secundaria" onClick={baixar} disabled={!completo}>
            <Download aria-hidden /> Baixar .md
          </Button>
          <Button type="button" variant="secundaria" onClick={() => window.print()} disabled={!completo}>
            <Printer aria-hidden /> Imprimir ou PDF
          </Button>
          <p role="status" className="text-sm font-medium text-apoio">
            {mensagem}
          </p>
        </div>
        {!completo && <p className="text-sm text-texto-suave print:hidden">Para guardar, escreva um objetivo e um sinal de sucesso em cada uma das três fases.</p>}
      </form>

      {salvo && (
        <p className="print:hidden">
          <Link href="/encerramento" className="font-medium text-primaria underline underline-offset-4">
            Voltar ao encerramento
          </Link>
        </p>
      )}
    </div>
  );
}
