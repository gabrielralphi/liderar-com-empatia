import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function VoltarEncerramento() {
  return (
    <Link href="/encerramento" className="inline-flex min-h-11 items-center gap-2 text-texto-suave hover:text-texto print:hidden">
      <ArrowLeft aria-hidden className="size-4" /> Encerramento
    </Link>
  );
}
