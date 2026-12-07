import { TravaFinal } from "@/components/app/trava-final";
import { estruturaDosModulos } from "@/lib/content";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <TravaFinal moduloId="m12" estrutura={estruturaDosModulos()}>
      {children}
    </TravaFinal>
  );
}
