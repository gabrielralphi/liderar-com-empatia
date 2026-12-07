import Markdown from "react-markdown";
import { cn } from "@/lib/utils";

/** Texto de conteúdo em Markdown, com a tipografia do curso. */
export function Md({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("space-y-3 leading-relaxed", className)}>
      <Markdown
        components={{
          p: (p) => <p {...p} />,
          ul: (p) => <ul className="space-y-1.5 pl-1" {...p} />,
          ol: (p) => <ol className="list-decimal space-y-1.5 pl-6 marker:font-semibold marker:text-primaria" {...p} />,
          li: ({ children, ...p }) => (
            <li className="[ul_&]:flex [ul_&]:gap-3" {...p}>
              <span aria-hidden className="mt-2.5 hidden size-1.5 shrink-0 rounded-full bg-primaria [ul_&]:block" />
              <span>{children}</span>
            </li>
          ),
          strong: (p) => <strong className="font-semibold" {...p} />,
          blockquote: (p) => <blockquote className="border-l-2 border-borda-forte pl-4 text-texto-suave" {...p} />,
          a: (p) => <a className="text-primaria underline underline-offset-4" {...p} />,
        }}
      >
        {children}
      </Markdown>
    </div>
  );
}
