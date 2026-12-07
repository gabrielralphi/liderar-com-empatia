import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LiderProvider } from "@/components/app/lider-provider";
import { validarConteudo } from "@/lib/content/validar";

// Valida todo o conteúdo no servidor (no build e ao subir). Um JSON inválido quebra o build com uma mensagem clara.
validarConteudo();

export const metadata: Metadata = {
  title: { default: "Liderar com Empatia", template: "%s · Liderar com Empatia" },
  description: "Curso prático para novos líderes de tecnologia: os primeiros 90 dias, com empatia e clareza.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf7f2" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1714" },
  ],
};

// Aplica o tema salvo antes da primeira pintura, para não piscar.
const scriptTema = `try{var t=localStorage.getItem("lce-tema");if(t==="claro"||t==="escuro")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className="h-full antialiased">
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
      </head>
      <body className="min-h-full">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-superficie focus:px-4 focus:py-2"
        >
          Pular para o conteúdo
        </a>
        <LiderProvider>{children}</LiderProvider>
      </body>
    </html>
  );
}
