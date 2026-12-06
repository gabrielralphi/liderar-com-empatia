import { RepositorioIndexedDB } from "./indexeddb";
import type { Repositorio } from "./types";

let instancia: Repositorio | null = null;

/** Repositório usado pelo app. Só existe no navegador. */
export function repositorio(): Repositorio {
  if (typeof window === "undefined") throw new Error("O repositório só pode ser usado no navegador.");
  instancia ??= new RepositorioIndexedDB();
  return instancia;
}

export * from "./types";
