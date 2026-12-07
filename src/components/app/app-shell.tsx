"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, Compass, LibraryBig, LifeBuoy, NotebookPen, Settings, Sun, TrendingUp, Wrench } from "lucide-react";
import { useLider } from "@/components/app/lider-provider";
import { passosOnboarding, proximoPasso } from "@/lib/onboarding";
import { cn } from "@/lib/utils";

const abas = [
  { href: "/hoje", rotulo: "Hoje", icone: Sun },
  { href: "/trilha", rotulo: "Trilha", icone: Compass },
  { href: "/biblioteca", rotulo: "Biblioteca", icone: BookOpen, tambem: ["/kit", "/para-ir-alem"] },
  { href: "/diario", rotulo: "Diário", icone: NotebookPen },
  { href: "/progresso", rotulo: "Progresso", icone: TrendingUp },
];

const extras = [
  { href: "/kit", rotulo: "Kit do líder", icone: Wrench },
  { href: "/para-ir-alem", rotulo: "Para ir além", icone: LibraryBig },
];

/** Área principal: barra lateral no desktop, barra inferior no celular. Só abre depois do onboarding. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const lider = useLider();
  const router = useRouter();
  const rota = usePathname();
  const passo = lider.carregado ? proximoPasso(lider) : null;
  const pronto = passo === 6;

  useEffect(() => {
    if (passo !== null && passo < 6) router.replace(passosOnboarding[passo].rota);
  }, [passo, router]);

  if (!pronto) return <div className="min-h-dvh" aria-busy="true" />;

  const casa = (href: string) => rota === href || rota.startsWith(`${href}/`);
  const ativa = (href: string) => casa(href) || (abas.find((a) => a.href === href)?.tambem?.some(casa) ?? false);

  return (
    <div data-casca className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="hidden border-r border-borda lg:flex lg:flex-col lg:gap-1 lg:p-5">
        <p className="mb-6 px-3 font-serif text-lg font-semibold">Liderar com Empatia</p>
        <nav aria-label="Principal" className="flex flex-col gap-1">
          {abas.map(({ href, rotulo, icone: Icone }) => (
            <Link
              key={href}
              href={href}
              aria-current={ativa(href) ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-sm px-3 transition-colors duration-150",
                ativa(href) ? "bg-primaria-suave font-semibold text-texto" : "text-texto-suave hover:bg-superficie-2 hover:text-texto",
              )}
            >
              <Icone aria-hidden className="size-5" />
              {rotulo}
            </Link>
          ))}
        </nav>
        <nav aria-label="Recursos" className="mt-6 flex flex-col gap-1 border-t border-borda pt-4">
          {extras.map(({ href, rotulo, icone: Icone }) => (
            <Link
              key={href}
              href={href}
              aria-current={casa(href) ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-sm px-3 text-sm transition-colors duration-150",
                casa(href) ? "bg-primaria-suave font-semibold text-texto" : "text-texto-suave hover:bg-superficie-2 hover:text-texto",
              )}
            >
              <Icone aria-hidden className="size-4" />
              {rotulo}
            </Link>
          ))}
        </nav>
        <Link
          href="/configuracoes"
          aria-current={ativa("/configuracoes") ? "page" : undefined}
          className="mt-auto flex min-h-11 items-center gap-3 rounded-sm px-3 text-texto-suave hover:bg-superficie-2 hover:text-texto"
        >
          <Settings aria-hidden className="size-5" />
          Configurações
        </Link>
      </aside>

      <div className="flex min-h-dvh flex-col pb-20 lg:pb-0 print:min-h-0 print:pb-0">
        <header className="sticky top-0 z-10 border-b border-borda bg-fundo/90 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-3">
            <p className="hidden whitespace-nowrap font-serif text-lg font-semibold sm:block lg:hidden">Liderar com Empatia</p>
            <Link
              href="/biblioteca?agora=1"
              className="ml-auto inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border-2 border-primaria bg-primaria-suave px-4 text-sm font-semibold"
            >
              <LifeBuoy aria-hidden className="size-4 text-primaria" />
              Preciso disso agora
            </Link>
            <Link href="/configuracoes" className="grid size-11 place-items-center rounded-full hover:bg-superficie-2 lg:hidden">
              <Settings aria-hidden className="size-5" />
              <span className="sr-only">Configurações</span>
            </Link>
          </div>
        </header>
        <main id="conteudo" className="animar-entrada mx-auto w-full max-w-3xl flex-1 px-5 py-8 print:max-w-none print:p-0">
          {children}
        </main>
      </div>

      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-borda bg-superficie pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="grid grid-cols-5">
          {abas.map(({ href, rotulo, icone: Icone }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={ativa(href) ? "page" : undefined}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 text-xs",
                  ativa(href) ? "font-semibold text-primaria" : "text-texto-suave",
                )}
              >
                <Icone aria-hidden className="size-5" />
                {rotulo}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
