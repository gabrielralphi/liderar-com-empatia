"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Trash2, Upload } from "lucide-react";
import { aplicarTema, useLider } from "@/components/app/lider-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EscolhaUnica } from "@/components/ui/escolha-unica";
import { repositorio, type Backup, type Preferencias } from "@/lib/storage";
import { diaLocal } from "@/lib/utils";

const temas = [
  { id: "sistema", rotulo: "Igual ao sistema" },
  { id: "claro", rotulo: "Claro" },
  { id: "escuro", rotulo: "Escuro" },
];

export default function Configuracoes() {
  const lider = useLider();
  const router = useRouter();
  const arquivo = useRef<HTMLInputElement>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [confirmarApagar, setConfirmarApagar] = useState(false);

  const exportar = async () => {
    const backup = await repositorio().exportar();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `liderar-com-empatia-backup-${diaLocal()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setAviso("Backup baixado. Guarde o arquivo para continuar em outro navegador.");
  };

  const importar = async (f: File) => {
    try {
      const backup = JSON.parse(await f.text()) as Backup;
      await repositorio().importar(backup);
      aplicarTema(backup.preferencias?.tema ?? "sistema");
      await lider.recarregar();
      setAviso("Backup restaurado.");
    } catch (e) {
      setAviso(e instanceof Error ? `Não deu para restaurar: ${e.message}` : "Não deu para restaurar este arquivo.");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl">Configurações</h1>

      <Card>
        <EscolhaUnica
          nome="tema"
          legenda="Aparência"
          opcoes={temas}
          valor={lider.preferencias.tema}
          onChange={(t) => lider.salvarPreferencias({ ...lider.preferencias, tema: t as Preferencias["tema"] })}
          colunas={3}
        />
      </Card>

      <Card>
        <h2 className="text-xl">Seus dados</h2>
        <p className="mt-2 text-texto-suave">
          Tudo o que você faz no curso fica só neste navegador. Para trocar de computador ou celular, baixe um backup aqui e
          restaure no outro.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button variant="secundaria" onClick={exportar}>
            <Download aria-hidden /> Baixar backup
          </Button>
          <Button variant="secundaria" onClick={() => arquivo.current?.click()}>
            <Upload aria-hidden /> Restaurar backup
          </Button>
          <input
            ref={arquivo}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importar(f);
              e.target.value = "";
            }}
          />
        </div>
        <p role="status" className="mt-3 min-h-6 text-sm text-apoio">
          {aviso}
        </p>
      </Card>

      <Card>
        <h2 className="text-xl">Apagar tudo</h2>
        <p className="mt-2 text-texto-suave">
          Apaga diagnóstico, carta, respostas e progresso deste navegador. Não dá para desfazer, a menos que você tenha um
          backup.
        </p>
        {!confirmarApagar ? (
          <Button variant="secundaria" className="mt-5" onClick={() => setConfirmarApagar(true)}>
            <Trash2 aria-hidden /> Apagar meus dados
          </Button>
        ) : (
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-md bg-atencao-suave p-4">
            <p className="font-semibold text-atencao">Tem certeza? Isso não tem volta.</p>
            <Button
              onClick={async () => {
                await repositorio().apagarTudo();
                aplicarTema("sistema");
                await lider.recarregar();
                router.replace("/");
              }}
            >
              Sim, apagar tudo
            </Button>
            <Button variant="fantasma" onClick={() => setConfirmarApagar(false)}>
              Cancelar
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
