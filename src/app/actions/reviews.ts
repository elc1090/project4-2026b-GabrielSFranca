
"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

import { auth } from "@/app/lib/auth";
import {
  getMediaByTmdbId,
  getOrCreateMedia,
} from "@/app/lib/data-access/media";
import {
  deleteUserReview,
  saveReview,
} from "@/app/lib/data-access/userReviews";
import { avaliacaoSchema } from "@/app/lib/schemas/avaliacao";
import type { ReviewActionState } from "@/app/lib/schemas/avaliacao";
import {
  obterDetalhesFilme,
  obterDetalhesSerie,
  TmdbApiError,
} from "@/app/lib/services/api";

const reviewTargetSchema = z.object({
  tmdbId: z.coerce.number().int().positive(),
  mediaType: z.enum(["movie", "tv"]),
});

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

async function findOrCreateReviewMedia(
  tmdbId: number,
  mediaType: "movie" | "tv"
) {
  const existingMedia = await getMediaByTmdbId(tmdbId, mediaType);

  if (existingMedia) {
    return existingMedia;
  }

  let title: string;

  try {
    title =
      mediaType === "movie"
        ? (await obterDetalhesFilme(tmdbId)).title
        : (await obterDetalhesSerie(tmdbId)).name;
  } catch (error) {
    if (error instanceof TmdbApiError && error.status === 404) {
      return null;
    }

    throw error;
  }

  return getOrCreateMedia({
    tmdbId,
    mediaType,
    titulo: title,
  });
}

function getReviewTarget(formData: FormData) {
  return reviewTargetSchema.safeParse({
    tmdbId: formString(formData, "tmdbId"),
    mediaType: formString(formData, "mediaType"),
  });
}

export async function saveReviewAction(
  _previousState: ReviewActionState,
  formData: FormData
): Promise<ReviewActionState> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return {
      status: "error",
      message: "Entre na sua conta para publicar uma avaliação.",
    };
  }

  const target = getReviewTarget(formData);

  if (!target.success) {
    return {
      status: "error",
      message: "O filme ou a série informados são inválidos.",
    };
  }

  const review = avaliacaoSchema.safeParse({
    nota: formString(formData, "nota"),
    titulo: formString(formData, "titulo"),
    texto: formString(formData, "texto"),
  });

  if (!review.success) {
    return {
      status: "error",
      message: "Revise os campos da avaliação.",
      fieldErrors: review.error.flatten().fieldErrors,
    };
  }

  const media = await findOrCreateReviewMedia(
    target.data.tmdbId,
    target.data.mediaType
  );

  if (!media) {
    return {
      status: "error",
      message: "Não foi possível encontrar esse título na TMDB.",
    };
  }

  const savedReview = await saveReview(
    session.user.id,
    media.id,
    review.data
  );

  if (!savedReview) {
    return {
      status: "error",
      message: "Não foi possível salvar a avaliação.",
    };
  }

  revalidatePath(
    target.data.mediaType === "movie"
      ? `/filmes/${target.data.tmdbId}`
      : `/series/${target.data.tmdbId}`
  );
  revalidatePath("/biblioteca");

  return {
    status: "success",
    message: "Sua avaliação foi salva.",
  };
}

export async function deleteReviewAction(
  _previousState: ReviewActionState,
  formData: FormData
): Promise<ReviewActionState> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return {
      status: "error",
      message: "Entre na sua conta para remover uma avaliação.",
    };
  }

  const target = getReviewTarget(formData);

  if (!target.success) {
    return {
      status: "error",
      message: "O filme ou a série informados são inválidos.",
    };
  }

  const media = await getMediaByTmdbId(
    target.data.tmdbId,
    target.data.mediaType
  );

  const deletedReview = media
    ? await deleteUserReview(session.user.id, media.id)
    : null;

  revalidatePath(
    target.data.mediaType === "movie"
      ? `/filmes/${target.data.tmdbId}`
      : `/series/${target.data.tmdbId}`
  );
  revalidatePath("/biblioteca");

  return {
    status: "success",
    message: deletedReview
      ? "Sua avaliação foi removida."
      : "Você não tinha uma avaliação para esse título.",
  };
}