import { z } from 'zod';

export const avaliacaoSchema = z.object({
  nota: z.coerce
    .number({ error: 'Selecione uma nota válida.' })
    .int('A nota deve ser um número inteiro.')
    .min(1, 'A nota mínima é 1.')
    .max(10, 'A nota máxima é 10.'),
  titulo: z
    .string()
    .trim()
    .min(3, 'O título da resenha deve ter pelo menos 3 caracteres.')
    .max(120, 'O título deve ter no máximo 120 caracteres.'),
  texto: z
    .string()
    .trim()
    .min(10, 'O texto da resenha deve ter pelo menos 10 caracteres.')
    .max(2000, 'O texto deve ter no máximo 2000 caracteres.'),
});

export type AvaliacaoInput = z.infer<typeof avaliacaoSchema>;

export type ReviewActionState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: Partial<Record<keyof AvaliacaoInput, string[]>>;
};

export interface Avaliacao extends AvaliacaoInput {
  id: string;
  filmeId: string;
  criadoEm: string;
  atualizadoEm: string;
}