import "server-only";

import { and, eq } from "drizzle-orm";

import { db } from "@/database";
import { media } from "@/database/schema";

// Tipo de mídia aceito pela aplicação.
export type MediaType = typeof media.$inferSelect.mediaType;

// Dados necessários para cadastrar uma mídia.
export type MediaInput = {
  tmdbId: number;
  mediaType: MediaType;
  titulo: string;
};

// Valida os dados recebidos.
function validateMedia(input: MediaInput) {
  if (!Number.isSafeInteger(input.tmdbId) || input.tmdbId <= 0) {
    throw new Error("O ID da TMDB deve ser um número inteiro positivo.");
  }

  if (input.mediaType !== "movie" && input.mediaType !== "tv") {
    throw new Error("Tipo de mídia inválido.");
  }

  const titulo = input.titulo.trim();

  if (!titulo || titulo.length > 255) {
    throw new Error("O título deve ter entre 1 e 255 caracteres.");
  }

  return titulo;
}

// Busca uma mídia pelo ID da TMDB e seu tipo.
export async function getMediaByTmdbId(
  tmdbId: number,
  mediaType: MediaType
) {
  const result = await db
    .select()
    .from(media)
    .where(
      and(
        eq(media.tmdbId, tmdbId),
        eq(media.mediaType, mediaType)
      )
    )
    .limit(1);

  return result[0] ?? null;
}

// Insere uma mídia ou atualiza seu título caso já exista.
export async function getOrCreateMedia(input: MediaInput) {
  const titulo = validateMedia(input);

  const result = await db
    .insert(media)
    .values({
      tmdbId: input.tmdbId,
      mediaType: input.mediaType,
      titulo,
    })
    .onConflictDoUpdate({
      target: [media.tmdbId, media.mediaType],
      set: {
        titulo,
      },
    })
    .returning();

  if (!result[0]) {
    throw new Error("Não foi possível cadastrar ou localizar a mídia.");
  }

  return result[0];
}

// Busca uma mídia pelo identificador interno do banco.
export async function getMediaById(mediaId: string) {
  const result = await db
    .select()
    .from(media)
    .where(eq(media.id, mediaId))
    .limit(1);

  return result[0] ?? null;
}