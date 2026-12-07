# Liderar com Empatia

Curso interativo, em português, para quem acabou de virar líder técnico. São 12 módulos com lições curtas, cenários ramificados com o "Time de Pagamentos", quizzes, missões para a semana, diário, Biblioteca de Técnicas, Kit do líder, radar de competências (início, meio e fim), simulado final, plano 30-60-90 e certificado.

Não há login na v1: tudo o que a pessoa faz fica no navegador dela (IndexedDB), com backup e restauração em arquivo JSON nas Configurações.

## Stack

- Next.js 16 (App Router, Cache Components, Turbopack) + React 19 + TypeScript
- Tailwind CSS v4, componentes no padrão shadcn/ui escritos no projeto (`src/components/ui`)
- Conteúdo em JSON (`content/`), validado com Zod no build
- IndexedDB com `idb`, gráficos com Recharts
- Vitest (unidade e conteúdo), Playwright + axe-core (ponta a ponta e acessibilidade)

## Rodar localmente

Precisa de Node 22 ou mais novo.

```bash
npm install
npm run dev          # http://localhost:3000
```

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção. Também valida todo o conteúdo: um JSON fora do formato quebra o build com a mensagem do erro |
| `npm start` | Serve o build de produção |
| `npm test` | Testes unitários e de conteúdo (Vitest) |
| `npm run typecheck` | Checagem de tipos |
| `npm run lint` | ESLint |
| `npm run e2e` | Build + testes ponta a ponta (Playwright), no celular (Pixel 7) e no desktop |

### Testes ponta a ponta

Os testes ficam em `tests/e2e/` e cobrem:

- **onboarding** completo, do perfil à trilha recomendada, e o retorno direto para a tela Hoje;
- **cenário ramificado** (Módulo 5) jogado até o melhor final e até um final ruim, com a tentativa registrada no Progresso;
- **simulado final**: trancado até o Módulo 12, 24 questões com relatório por competência, e retomada no meio;
- **persistência**: lição retomada na tela em que parou, backup e restauração, apagar todos os dados;
- **acessibilidade**: axe (WCAG 2.2 AA) nos temas claro e escuro em 21 telas, e uso só com teclado.

Na primeira vez, instale o navegador do Playwright:

```bash
npx playwright install chromium
npm run e2e
```

Para usar um Chrome já instalado, aponte a variável `E2E_CHROME` para ele:

```bash
E2E_CHROME=/usr/bin/google-chrome npm run e2e
```

O Playwright sobe o app sozinho na porta 3100 (`next start`), então rode `npm run build` antes se for usar `npx playwright test` direto.

## Publicar na Vercel

O projeto não precisa de variáveis de ambiente, banco nem configuração extra: a Vercel reconhece o Next.js sozinha.

1. Em [vercel.com/new](https://vercel.com/new), importe o repositório `liderar-com-empatia` do GitHub.
2. Deixe o preset **Next.js** e os comandos padrão (`npm install`, `next build`). Não é preciso preencher variáveis de ambiente.
3. Clique em **Deploy**. Cada push na `main` publica em produção, e cada pull request ganha uma URL de prévia.

Pela linha de comando, a alternativa é:

```bash
npm i -g vercel
vercel          # primeira vez: liga a pasta a um projeto e publica uma prévia
vercel --prod   # publica em produção
```

Como os dados ficam no navegador de cada pessoa, publicar uma versão nova não apaga o progresso de ninguém. O formato salvo tem versão (`src/lib/storage`), para migrar dados antigos se ele mudar.

## Editar o conteúdo

Todo o texto do curso está em `content/`. Para corrigir uma frase ou trocar uma referência, edite o JSON e rode `npm test`: os testes de conteúdo apontam o arquivo e o campo com problema.

| Arquivo | O que tem |
| --- | --- |
| `content/modulos.json` | Os 12 módulos: número, título, competência, objetivo |
| `content/modulos/mN.json` | As lições do módulo N, tela a tela, e as referências |
| `content/cenarios/*.json` | Os cenários ramificados: nós, escolhas, efeitos e regras de final |
| `content/diagnostico.json`, `content/competencias.json` | Perguntas do diagnóstico e os 6 eixos do radar |
| `content/tecnicas.json` | Biblioteca de Técnicas e as situações do "Preciso disso agora" |
| `content/kit.json` | Modelos do Kit do líder |
| `content/simulado-final.json` | As 24 questões do simulado final |
| `content/contexto.json` | Opções do onboarding (tamanho do time, desafios) |

Regras que o build e os testes conferem:

- cada módulo tem 5 lições, simulado, quiz, reflexão e missão, e toda lição termina com uma ação;
- cada módulo cita pelo menos 4 referências;
- toda escolha de cenário leva a um nó que existe, e o melhor final fica em menos de 25% dos caminhos;
- toda técnica usada num cenário tem card na Biblioteca;
- os ids de competência são `escuta`, `feedback`, `delegacao`, `conflito`, `seguranca` e `energia`.

Para incluir um módulo ou cenário novo, crie o JSON e acrescente o import em `src/lib/content/index.ts`.

## Arquitetura

| Pasta | O que tem |
| --- | --- |
| `src/app/comecar/` | Onboarding em 6 passos |
| `src/app/(app)/` | Área principal: Hoje, Trilha, Biblioteca, Kit, Diário, Progresso, Encerramento, Configurações |
| `src/lib/content/` | Leitura do conteúdo (`index.ts`), formatos (`schema.ts`) e validação completa no servidor (`validar.ts`) |
| `src/lib/cenario.ts` | Motor do cenário ramificado: soma os efeitos e escolhe o final pelas `endingRules` |
| `src/lib/diagnostico.ts`, `trilha.ts`, `progresso.ts` | Notas do radar, trilha recomendada, progresso e trava do Módulo 12 |
| `src/lib/biblioteca.ts`, `conquistas.ts`, `encerramento.ts` | Sugestão de técnicas, conquistas, simulado final, plano e certificado |
| `src/lib/storage/` | Persistência. `Repositorio` é a interface e `RepositorioIndexedDB` a implementação da v1; para ter login e backend, basta outra implementação |
| `src/components/ui/` | Design system (veja tudo em `/design`) |
| `src/components/licao/`, `src/components/cenario/` | Player de lições e de cenários |

### Desempenho

- O Zod só roda no servidor: o navegador recebe o conteúdo já tipado.
- O gráfico do radar (Recharts) carrega sob demanda, com uma tabela acessível no lugar enquanto isso.
- A página de uma lição recebe do servidor só aquela lição e o cenário dela.
- Lighthouse (celular, build de produção): desempenho entre 86 e 99 conforme a tela e a medição, e 100 em acessibilidade, boas práticas e SEO.
