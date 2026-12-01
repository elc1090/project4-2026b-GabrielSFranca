"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { auth } from "@/app/lib/auth";
import {
  getMediaByTmdbId,
  getOrCreateMedia,
} from "@/app/lib/data-access/media";
import {
  setFavoriteStatus,
  setWatchedStatus,
} from "@/app/lib/data-access/library";
import {
  obterDetalhesFilme,
  obterDetalhesSerie,
} from "@/app/lib/services/api";

type MediaType = "movie" | "tv";
type InteractionField = "assistido" | "fav";

type ActionResult =
  | { success: true; value: boolean }
  | { success: false; message: string };

export async function setMediaInteractionAction(
  tmdbId: number,
  mediaType: MediaType,
  field: InteractionField,
  enabled: boolean
): Promise<ActionResult> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return {
      success: false,
      message: "Entre na sua conta para atualizar sua biblioteca.",
    };
  }

  if (
    !Number.isSafeInteger(tmdbId) ||
    tmdbId <= 0 ||
    (mediaType !== "movie" && mediaType !== "tv") ||
    (field !== "assistido" && field !== "fav") ||
    typeof enabled !== "boolean"
  ) {
    return {
      success: false,
      message: "Dados do título inválidos.",
    };
  }

  let savedMedia = await getMediaByTmdbId(tmdbId, mediaType);

  if (!savedMedia && enabled) {
    const title =
      mediaType === "movie"
        ? (await obterDetalhesFilme(tmdbId)).title
        : (await obterDetalhesSerie(tmdbId)).name;

    savedMedia = await getOrCreateMedia({
      tmdbId,
      mediaType,
      titulo: title,
    });
  }

  if (savedMedia) {
    if (field === "assistido") {
      await setWatchedStatus(session.user.id, savedMedia.id, enabled);
    } else {
      await setFavoriteStatus(session.user.id, savedMedia.id, enabled);
    }
  }

  const detailsPath =
    mediaType === "movie" ? `/filmes/${tmdbId}` : `/series/${tmdbId}`;

  revalidatePath(detailsPath);
  revalidatePath("/biblioteca");

  return {
    success: true,
    value: enabled,
  };
}
