"use client";
import dynamic from "next/dynamic";
import { competencias } from "@/lib/content";
import type { CompetenciaId } from "@/lib/content/schema";

export type SerieRadar = { nome: string; notas: Record<CompetenciaId, number> };

// O Recharts é pesado: carrega depois da página, num espaço já reservado, para não atrasar a primeira pintura.
const RadarGrafico = dynamic(() => import("./radar-grafico"), { ssr: false });

/**
 * Radar de liderança com até 3 momentos sobrepostos (início, meio, fim).
 * Uma tabela equivalente fica disponível para leitores de tela.
 */
export function RadarLideranca({ series, altura = 290 }: { series: SerieRadar[]; altura?: number }) {
  return (
    <figure>
      <div aria-hidden style={{ height: altura }} className="text-texto-suave">
        <RadarGrafico series={series} />
      </div>
      <table className="sr-only">
        <caption>Radar de liderança, notas de 0 a 100</caption>
        <thead>
          <tr>
            <th scope="col">Competência</th>
            {series.map((s) => (
              <th key={s.nome} scope="col">
                {s.nome}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {competencias.map((c) => (
            <tr key={c.id}>
              <th scope="row">{c.nome}</th>
              {series.map((s) => (
                <td key={s.nome}>{s.notas[c.id]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
