import "server-only";

import { and, desc, eq } from "drizzle-orm";

import { db } from "@/database";
import { media, playlists, playlistItems } from "@/database/schema";

export class PlaylistNameConflictError extends Error {
  constructor() {
    super("Você já possui uma playlist com esse nome.");
    this.name = "PlaylistNameConflictError";
  }
}

function isPlaylistNameConflict(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505" &&
    "constraint" in error &&
    error.constraint === "pl_nome_unico"
  );
}

// Valida e normaliza o nome da playlist.
// function validatePlaylistName(name: string) {
//   const normalizedName = name.trim();

//   if (!normalizedName || normalizedName.length > 80) {
//     throw new Error(
//       "O nome da playlist deve ter entre 1 e 80 caracteres."
//     );
//   }

//   return normalizedName;
// }

function validaNome(nome: string){
    const normalizado=nome.trim()
    if(!normalizado || normalizado.length > 80){
        throw new Error("o nome deve conter 1-80 caracteres")
    }
    return normalizado
}

// Cria uma playlist para o usuário.
export async function createPlaylist(
  userId: string,
  name: string
) {
  const nome = validaNome(name);

  const result = await db
    .insert(playlists)
    .values({
      idUsuario: userId,
      nome,
    })
    .onConflictDoNothing({
      target: [playlists.idUsuario, playlists.nome],
    })
    .returning();

  if (!result[0]) {
    throw new PlaylistNameConflictError();
  }

  return result[0];
}

// Consulta todas as playlists de um usuário.
export async function getUserPlaylists(userId: string) {
  return db
    .select()
    .from(playlists)
    .where(eq(playlists.idUsuario, userId))
    .orderBy(desc(playlists.updatedAt));
}

// Consulta uma playlist e seus títulos.
export async function getPlaylistById(
  userId: string,
  playlistId: string
) {
  const result = await db
    .select()
    .from(playlists)
    .where(
      and(
        eq(playlists.id, playlistId),
        eq(playlists.idUsuario, userId)
      )
    )
    .limit(1);

  const playlist = result[0];

  if (!playlist) {
    return null;
  }

  const items = await db
    .select({
      mediaId: media.id,
      tmdbId: media.tmdbId,
      mediaType: media.mediaType,
      titulo: media.titulo,
      addedAt: playlistItems.addedAt,
    })
    .from(playlistItems)
    .innerJoin(media, eq(playlistItems.mediaItemId, media.id))
    .where(eq(playlistItems.playlistId, playlistId))
    .orderBy(desc(playlistItems.addedAt));

  return {
    ...playlist,
    items,
  };
}

// Renomeia uma playlist pertencente ao usuário.
export async function renamePlaylist(
  userId: string,
  playlistId: string,
  name: string
) {
  const nome = validaNome(name);

  try {
    const result = await db
      .update(playlists)
      .set({
        nome,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(playlists.id, playlistId),
          eq(playlists.idUsuario, userId)
        )
      )
      .returning();

    return result[0] ?? null;
  } catch (error) {
    if (isPlaylistNameConflict(error)) {
      throw new PlaylistNameConflictError();
    }

    throw error;
  }
}

// Exclui uma playlist pertencente ao usuário.
export async function deletePlaylist(
  userId: string,
  playlistId: string
) {
  const result = await db
    .delete(playlists)
    .where(
      and(
        eq(playlists.id, playlistId),
        eq(playlists.idUsuario, userId)
      )
    )
    .returning();

  return result[0] ?? null;
}

// Adiciona um filme ou série a uma playlist.
export async function addMediaToPlaylist(
  userId: string,
  playlistId: string,
  mediaId: string
) {
  return db.transaction(async (tx) => {
    // Verifica se a playlist pertence ao usuário.
    const result = await tx
      .select({ id: playlists.id })
      .from(playlists)
      .where(
        and(
          eq(playlists.id, playlistId),
          eq(playlists.idUsuario, userId)
        )
      )
      .limit(1);

    if (!result[0]) {
      throw new Error("Playlist não encontrada ou sem permissão.");
    }

    // Adiciona o título, evitando duplicações.
    const inserted = await tx
      .insert(playlistItems)
      .values({
        playlistId,
        mediaItemId: mediaId,
      })
      .onConflictDoNothing({
        target: [
          playlistItems.playlistId,
          playlistItems.mediaItemId,
        ],
      })
      .returning();

    // Retorna null se o título já estava na playlist.
    if (!inserted[0]) {
      return null;
    }

    // Atualiza a data de modificação da playlist.
    await tx
      .update(playlists)
      .set({ updatedAt: new Date() })
      .where(eq(playlists.id, playlistId));

    return inserted[0];
  });
}

// Remove um título de uma playlist.
export async function removeMediaFromPlaylist(
  userId: string,
  playlistId: string,
  mediaId: string
) {
  return db.transaction(async (tx) => {
    // Verifica a propriedade da playlist.
    const result = await tx
      .select({ id: playlists.id })
      .from(playlists)
      .where(
        and(
          eq(playlists.id, playlistId),
          eq(playlists.idUsuario, userId)
        )
      )
      .limit(1);

    if (!result[0]) {
      throw new Error("Playlist não encontrada ou sem permissão.");
    }

    const deleted = await tx
      .delete(playlistItems)
      .where(
        and(
          eq(playlistItems.playlistId, playlistId),
          eq(playlistItems.mediaItemId, mediaId)
        )
      )
      .returning();

    if (deleted[0]) {
      await tx
        .update(playlists)
        .set({ updatedAt: new Date() })
        .where(eq(playlists.id, playlistId));
    }

    return deleted[0] ?? null;
  });
}