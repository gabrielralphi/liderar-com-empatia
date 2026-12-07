import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 min-h-11 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primaria: "bg-primaria text-primaria-contraste hover:bg-primaria-hover",
        secundaria: "border border-borda-forte bg-superficie text-texto hover:bg-superficie-2",
        fantasma: "text-texto hover:bg-superficie-2",
        link: "text-primaria underline-offset-4 hover:underline min-h-0 rounded-sm",
      },
      tamanho: {
        padrao: "px-5 py-2.5 text-base",
        grande: "px-7 py-3 text-lg",
        pequeno: "px-4 py-2 text-sm",
      },
    },
    defaultVariants: { variant: "primaria", tamanho: "padrao" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({ className, variant, tamanho, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, tamanho }), className)} {...props} />;
}

export { buttonVariants };
