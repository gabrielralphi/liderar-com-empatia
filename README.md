# Liderar com Empatia

Curso interativo para novos líderes de tecnologia. Next.js (App Router) + TypeScript + Tailwind CSS, conteúdo em `/content`, dados do aluno no navegador (IndexedDB).

## Rodar

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # testes unitários (Vitest)
npm run build      # build de produção (também valida todo o conteúdo)
```

## Onde fica cada coisa

| Pasta | O que tem |
| --- | --- |
| `content/` | Conteúdo editável: diagnóstico, competências, módulos, opções de contexto e cenários (`content/cenarios/*.json`). Edite aqui sem mexer em componentes. |
| `src/lib/content/schema.ts` | Formato de cada arquivo de conteúdo. Um JSON fora do formato, ou um cenário com escolha apontando para nó inexistente, quebra o build com mensagem clara. |
| `src/lib/cenario.ts` | Motor de cenário ramificado: soma os efeitos (time, resultado, confiança) e escolhe o final pelas `endingRules`. |
| `src/lib/diagnostico.ts`, `src/lib/trilha.ts` | Notas do radar (0 a 100) e trilha recomendada. |
| `src/lib/storage/` | Camada de persistência. `Repositorio` é a interface; `RepositorioIndexedDB` é a implementação da v1. Para um backend, escreva outra implementação. |
| `src/components/ui/` | Design system (botão, card, alternativa, feedback, radar, formulários). Veja tudo em `/design`. |
| `src/app/comecar/` | Onboarding em 6 passos. |
| `src/app/(app)/` | Área principal: Hoje, Trilha, Biblioteca, Diário, Progresso, Configurações. |

## Estado

Fase 1 concluída: estrutura, design system, persistência e onboarding completo. Próxima: motor de lições e quiz, com os Módulos 1 e 5.
