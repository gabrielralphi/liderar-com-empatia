import { Card } from "@/components/ui/card";

/** Estado vazio honesto para o que ainda vai ser construído nas próximas fases. */
export function EmBreve({ titulo, texto, fase }: { titulo: string; texto: string; fase: number }) {
  return (
    <Card className="border-dashed bg-superficie-2/50">
      <p className="text-sm font-semibold text-primaria">Chega na Fase {fase}</p>
      <p className="mt-1 font-serif text-xl font-semibold">{titulo}</p>
      <p className="mt-2 text-texto-suave">{texto}</p>
    </Card>
  );
}
