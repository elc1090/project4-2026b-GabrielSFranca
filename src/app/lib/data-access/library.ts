import "server-only";

import { and, desc, eq } from "drizzle-orm";

import { db } from "@/database";
import { media, userReview } from "@/database/schema";

// Consulta todos os títulos da biblioteca de um usuário.
export async function getUserLibrary(userId: string) {
  return db
    .select({
      mediaId: media.id,
      tmdbId: media.tmdbId,
      mediaType: media.mediaType,
      titulo: media.titulo,

      fav: userReview.fav,
      assistido: userReview.assistido,

      nota: userReview.nota,
      avalTitulo: userReview.aval_titulo,
      avalTexto: userReview.aval_texto,

      addedAt: userReview.createdAt,
      updatedAt: userReview.updatedAt,
    })
    .from(userReview)
    .innerJoin(media, eq(userReview.mediaId, media.id))
    .where(eq(userReview.idUsuario, userId))
    .orderBy(desc(userReview.updatedAt));
}

// Consulta a interação de um usuário com uma mídia específica.
export async function getUserMediaStatus(
  userId: string,
  mediaId: string
) {
  const result = await db
    .select()
    .from(userReview)
    .where(
      and(
        eq(userReview.idUsuario, userId),
        eq(userReview.mediaId, mediaId)
      )
    )
    .limit(1);

  return result[0] ?? null;
}

// Altera o status de assistido ou favorito.
async function setInteractionStatus(
  userId: string,
  mediaId: string,
  field: "assistido" | "fav",
  enabled: boolean
) {
  // Quando ativado, cria o registro ou atualiza o existente.
  if (enabled) {
    const values = {
      idUsuario: userId,
      mediaId,
      assistido: field === "assistido",
      fav: field === "fav",
    };

    const updateValues =
      field === "assistido"
        ? { assistido: true, updatedAt: new Date() }
        : { fav: true, updatedAt: new Date() };

    const result = await db
      .insert(userReview)
      .values(values)
      .onConflictDoUpdate({
        target: [userReview.idUsuario, userReview.mediaId],
        set: updateValues,
      })
      .returning();

    return result[0] ?? null;
  }

  // Quando desativado, verifica as outras interações existentes.
  return db.transaction(async (tx) => {
    const result = await tx
      .select()
      .from(userReview)
      .where(
        and(
          eq(userReview.idUsuario, userId),
          eq(userReview.mediaId, mediaId)
        )
      )
      .limit(1);

    const current = result[0];

    if (!current) {
      return null;
    }

    const remainingWatched =
      field === "assistido" ? false : current.assistido;

    const remainingFavorite =
      field === "fav" ? false : current.fav;

    // Se não existir mais nenhuma interação, remove o registro.
    if (
      !remainingWatched &&
      !remainingFavorite &&
      current.nota === null
    ) {
      await tx
        .delete(userReview)
        .where(
          and(
            eq(userReview.idUsuario, userId),
            eq(userReview.mediaId, mediaId)
          )
        );

      return null;
    }

    // Caso existam outras interações, preserva o registro.
    const updateValues =
      field === "assistido"
        ? { assistido: false, updatedAt: new Date() }
        : { fav: false, updatedAt: new Date() };

    const updated = await tx
      .update(userReview)
      .set(updateValues)
      .where(
        and(
          eq(userReview.idUsuario, userId),
          eq(userReview.mediaId, mediaId)
        )
      )
      .returning();

    return updated[0] ?? null;
  });
}

// Marca ou desmarca como assistido.
export async function setWatchedStatus(
  userId: string,
  mediaId: string,
  watched: boolean
) {
  return setInteractionStatus(
    userId,
    mediaId,
    "assistido",
    watched
  );
}

// Adiciona ou remove dos favoritos.
export async function setFavoriteStatus(
  userId: string,
  mediaId: string,
  favorite: boolean
) {
  return setInteractionStatus(
    userId,
    mediaId,
    "fav",
    favorite
  );
}

// Consulta os estados de interação de um usuário pelo ID da TMDB.
export async function getUserInteractionStatusByTmdbId(
  userId: string,
  tmdbId: number,
  mediaType: "movie" | "tv"
) {
  const result = await db
    .select({
      fav: userReview.fav,
      assistido: userReview.assistido,
    })
    .from(userReview)
    .innerJoin(
      media,
      eq(userReview.mediaId, media.id)
    )
    .where(
      and(
        eq(userReview.idUsuario, userId),
        eq(media.tmdbId, tmdbId),
        eq(media.mediaType, mediaType)
      )
    )
    .limit(1);

  return result[0] ?? { fav: false, assistido: false };
}