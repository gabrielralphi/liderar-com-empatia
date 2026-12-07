import {
  Biblioteca,
  Cenario,
  Competencia,
  ConteudoModulo,
  Diagnostico,
  ItemKit,
  Modulo,
  OpcoesContexto,
  SimuladoFinal,
} from "./schema";
import { fontes } from "./index";

/**
 * Valida todo o conteúdo do curso com os schemas e confere as ligações entre os arquivos.
 * Roda no servidor: no build, pelo layout raiz, e nos testes. Lança um erro claro no primeiro problema.
 */
export function validarConteudo() {
  Competencia.array().length(6).parse(fontes.competencias);
  Diagnostico.parse(fontes.diagnostico);
  Modulo.array().length(12).parse(fontes.modulos);
  OpcoesContexto.parse(fontes.contexto);
  const cenarios = [Cenario.parse(fontes.cenarioOnboarding), ...fontes.cenarios.map((c) => Cenario.parse(c))];
  const porId = new Map(cenarios.map((c) => [c.id, c]));
  const conteudos = fontes.conteudos.map((c) => ConteudoModulo.parse(c));
  const modulos = new Map(conteudos.map((c) => [c.moduloId, c]));
  const licoes = new Map(conteudos.flatMap((c) => c.licoes.map((l) => [l.id, c.moduloId] as const)));

  // Toda tela de cenário precisa apontar para um cenário que existe.
  for (const c of conteudos)
    for (const l of c.licoes)
      for (const t of l.telas)
        if (t.tipo === "cenario" && !porId.has(t.cenarioId))
          throw new Error(`Lição ${l.id} aponta para o cenário inexistente "${t.cenarioId}"`);

  // Toda técnica aponta para uma lição que existe, e toda técnica citada num cenário tem um card.
  const biblioteca = Biblioteca.parse(fontes.biblioteca);
  const tecnicas = new Set(biblioteca.tecnicas.map((t) => t.id));
  for (const t of biblioteca.tecnicas)
    if (licoes.get(t.licaoId) !== t.moduloId) throw new Error(`Técnica ${t.id} aponta para a lição inexistente ${t.moduloId}/${t.licaoId}`);
  for (const c of cenarios)
    for (const id of c.techniques) if (!tecnicas.has(id)) throw new Error(`Cenário ${c.id} cita a técnica ${id}, que não está na Biblioteca`);

  for (const k of ItemKit.array().min(1).parse(fontes.kit))
    if (!modulos.has(k.moduloId)) throw new Error(`Modelo ${k.id} aponta para o módulo inexistente ${k.moduloId}`);

  for (const q of SimuladoFinal.parse(fontes.simuladoFinal).questoes)
    if (!modulos.has(q.moduloId)) throw new Error(`Questão ${q.id} do simulado final aponta para o módulo inexistente ${q.moduloId}`);
}
