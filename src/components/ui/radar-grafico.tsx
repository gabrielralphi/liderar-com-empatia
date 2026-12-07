"use client";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Legend } from "recharts";
import { competencias } from "@/lib/content";
import type { SerieRadar } from "./radar";

const cores = ["var(--primaria)", "var(--apoio)", "var(--atencao)"];

/** Rótulo do eixo quebrado em até duas linhas, para caber no celular. */
function RotuloEixo(props: { x?: number; y?: number; payload?: { value: string }; textAnchor?: string }) {
  const { x = 0, y = 0, payload, textAnchor = "middle" } = props;
  const palavras = (payload?.value ?? "").split(" ");
  const linhas = palavras.length > 1 ? [palavras.slice(0, -1).join(" "), palavras.at(-1)!] : palavras;
  return (
    <text x={x} y={y} textAnchor={textAnchor as "middle"} fill="var(--texto)" fontSize={13}>
      {linhas.map((l, i) => (
        <tspan key={l} x={x} dy={i === 0 ? (linhas.length > 1 ? -4 : 4) : 15}>
          {l}
        </tspan>
      ))}
    </text>
  );
}

/** A parte visual do radar, com Recharts. Carregada sob demanda por `RadarLideranca`. */
export default function RadarGrafico({ series }: { series: SerieRadar[] }) {
  const dados = competencias.map((c) => {
    const linha: Record<string, string | number> = { competencia: c.nome };
    series.forEach((s, i) => (linha[`s${i}`] = s.notas[c.id]));
    return linha;
  });
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart accessibilityLayer={false} data={dados} outerRadius="72%" margin={{ top: 8, right: 40, bottom: 8, left: 40 }}>
        <PolarGrid stroke="var(--borda)" />
        <PolarAngleAxis dataKey="competencia" tick={<RotuloEixo />} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        {series.map((s, i) => (
          <Radar
            key={s.nome}
            name={s.nome}
            dataKey={`s${i}`}
            stroke={cores[i]}
            strokeWidth={2}
            fill={cores[i]}
            fillOpacity={series.length > 1 ? 0.1 : 0.18}
            isAnimationActive={false}
          />
        ))}
        {series.length > 1 && <Legend wrapperStyle={{ color: "var(--texto)", fontSize: 14 }} />}
      </RadarChart>
    </ResponsiveContainer>
  );
}
