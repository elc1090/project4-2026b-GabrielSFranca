import "server-only";

import { and, eq } from "drizzle-orm";

import { db } from "@/database";
import { userReview } from "@/database/schema";

// Dados necessários para registrar uma avaliação.
export type ReviewInput = {
  nota: number;
  titulo?: string | null;
  texto?: string | null;
};

// Valida os dados da avaliação.
function validateReview(input: ReviewInput) {
  if (
    !Number.isInteger(input.nota) ||
    input.nota < 1 ||
    input.nota > 10
  ) {
    throw new Error("A nota deve ser um número inteiro entre 1 e 10.");
  }

  const hasTitle = input.titulo != null;
  const hasText = input.texto != null;

  if (hasTitle !== hasText) {
    throw new Error(
      "Uma avaliação escrita precisa de título e texto."
    );
  }

  if (!hasTitle) {
    return {
      nota: input.nota,
      aval_titulo: null,
      aval_texto: null,
    };
  }

  const titulo = input.titulo!.trim();
  const texto = input.texto!.trim();

  if (!titulo || !texto) {
    throw new Error(
      "O título e o texto da avaliação não podem estar vazios."
    );
  }

  if (titulo.length > 160) {
    throw new Error("O título da avaliação deve ter até 160 caracteres.");
  }

  return {
    nota: input.nota,
    aval_titulo: titulo,
    aval_texto: texto,
  };
}

// Registra ou atualiza uma avaliação.
export async function saveReview(
  userId: string,
  mediaId: string,
  input: ReviewInput
) {
  const review = validateReview(input);

  const result = await db
    .insert(userReview)
    .values({
      idUsuario: userId,
      mediaId,
      fav: false,
      assistido: false,
      ...review,
    })
    .onConflictDoUpdate({
      target: [userReview.idUsuario, userReview.mediaId],
      set: {
        ...review,
        updatedAt: new Date(),
      },
    })
    .returning();

  return result[0] ?? null;
}

// Consulta a avaliação de um usuário sobre uma mídia.
export async function getUserReview(
  userId: string,
  mediaId: string
) {
  const result = await db
    .select({
      nota: userReview.nota,
      titulo: userReview.aval_titulo,
      texto: userReview.aval_texto,
      createdAt: userReview.createdAt,
      updatedAt: userReview.updatedAt,
    })
    .from(userReview)
    .where(
      and(
        eq(userReview.idUsuario, userId),
        eq(userReview.mediaId, mediaId)
      )
    )
    .limit(1);

  const review = result[0];

  // Não existe avaliação se não houver nota.
  if (!review || review.nota === null) {
    return null;
  }

  return review;
}

// Remove a avaliação, preservando favoritos e assistidos.
export async function deleteUserReview(
  userId: string,
  mediaId: string
) {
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

    if (!current || current.nota === null) {
      return null;
    }

    // Se ainda houver outras interações, preserva o registro.
    if (current.fav || current.assistido) {
      const updated = await tx
        .update(userReview)
        .set({
          nota: null,
          aval_titulo: null,
          aval_texto: null,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(userReview.idUsuario, userId),
            eq(userReview.mediaId, mediaId)
          )
        )
        .returning();

      return updated[0] ?? null;
    }

    // Sem outras interações, remove o registro.
    const deleted = await tx
      .delete(userReview)
      .where(
        and(
          eq(userReview.idUsuario, userId),
          eq(userReview.mediaId, mediaId)
        )
      )
      .returning();

    return deleted[0] ?? null;
  });
}