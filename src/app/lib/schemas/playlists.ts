import { z } from "zod";

export const playlistNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe um nome para a playlist.")
    .max(80, "O nome pode ter no máximo 80 caracteres."),
});

export const playlistIdSchema = z.string().uuid(
  "Identificador de playlist inválido."
);

export type PlaylistActionState = {
  status: "idle" | "success" | "error";
  message: string;
};
