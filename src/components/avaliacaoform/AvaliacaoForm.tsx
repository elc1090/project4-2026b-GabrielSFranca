"use client";

import Link from "next/link";
import { useActionState } from "react";

import {
  deleteReviewAction,
  saveReviewAction,
} from "@/app/actions/reviews";
import type { ReviewActionState } from "@/app/lib/schemas/avaliacao";

import styles from "./AvaliacaoForm.module.css";

type Props = {
  tmdbId: number;
  mediaType: "movie" | "tv";
  authenticated: boolean;
  initialReview: {
    nota: number;
    titulo: string;
    texto: string;
    updatedAt: string;
  } | null;
};

const initialState: ReviewActionState = {
  status: "idle",
  message: "",
};

export function AvaliacaoForm({
  tmdbId,
  mediaType,
  authenticated,
  initialReview,
}: Props) {
  const [saveState, saveAction, isSaving] = useActionState(
    saveReviewAction,
    initialState
  );
  const [deleteState, deleteAction, isDeleting] = useActionState(
    deleteReviewAction,
    initialState
  );

  if (!authenticated) {
    return (
      <div className={styles.loginPrompt}>
        <p>Entre na sua conta para avaliar este título.</p>
        <Link href="/login">Entrar</Link>
      </div>
    );
  }

  const isPending = isSaving || isDeleting;
  const fieldErrors = saveState.fieldErrors;

  return (
    <div className={styles.container}>
      <form
        key={initialReview?.updatedAt ?? "new-review"}
        action={saveAction}
        className={styles.form}
      >
        <input type="hidden" name="tmdbId" value={tmdbId} />
        <input type="hidden" name="mediaType" value={mediaType} />

        <div className={styles.campo}>
          <label htmlFor="review-nota">Nota de 1 a 10</label>
          <input
            type="number"
            name="nota"
            id="review-nota"
            min={1}
            max={10}
            step={1}
            defaultValue={initialReview?.nota ?? ""}
            required
            aria-invalid={Boolean(fieldErrors?.nota?.length)}
            aria-describedby={fieldErrors?.nota?.length ? "review-nota-error" : undefined}
          />
          {fieldErrors?.nota?.[0] && (
            <p id="review-nota-error" className={styles.error}>
              {fieldErrors.nota[0]}
            </p>
          )}
        </div>

        <div className={styles.campo}>
          <label htmlFor="review-titulo">Título da avaliação</label>
          <input
            type="text"
            name="titulo"
            id="review-titulo"
            maxLength={120}
            defaultValue={initialReview?.titulo ?? ""}
            placeholder="Resuma sua opinião em uma frase"
            className={styles.titulo}
            required
            aria-invalid={Boolean(fieldErrors?.titulo?.length)}
            aria-describedby={fieldErrors?.titulo?.length ? "review-titulo-error" : undefined}
          />
          {fieldErrors?.titulo?.[0] && (
            <p id="review-titulo-error" className={styles.error}>
              {fieldErrors.titulo[0]}
            </p>
          )}
        </div>

        <div className={styles.campo}>
          <label htmlFor="review-texto">Conteúdo</label>
          <textarea
            name="texto"
            id="review-texto"
            rows={5}
            maxLength={2000}
            defaultValue={initialReview?.texto ?? ""}
            placeholder="Escreva o que achou do título"
            className={styles.texto}
            required
            aria-invalid={Boolean(fieldErrors?.texto?.length)}
            aria-describedby={fieldErrors?.texto?.length ? "review-texto-error" : undefined}
          />
          {fieldErrors?.texto?.[0] && (
            <p id="review-texto-error" className={styles.error}>
              {fieldErrors.texto[0]}
            </p>
          )}
        </div>

        <button type="submit" className={styles.btn} disabled={isPending}>
          {isSaving
            ? "Salvando..."
            : initialReview
              ? "Atualizar avaliação"
              : "Publicar avaliação"}
        </button>

        {saveState.message && (
          <p
            className={
              saveState.status === "error" ? styles.error : styles.feedback
            }
            role={saveState.status === "error" ? "alert" : "status"}
            aria-live="polite"
          >
            {saveState.message}
          </p>
        )}
      </form>

      {initialReview && (
        <form action={deleteAction} className={styles.deleteForm}>
          <input type="hidden" name="tmdbId" value={tmdbId} />
          <input type="hidden" name="mediaType" value={mediaType} />
          <button
            type="submit"
            className={styles.deleteBtn}
            disabled={isPending}
          >
            {isDeleting ? "Removendo..." : "Remover avaliação"}
          </button>
        </form>
      )}

      {deleteState.message && (
        <p
          className={
            deleteState.status === "error" ? styles.error : styles.feedback
          }
          role={deleteState.status === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {deleteState.message}
        </p>
      )}
    </div>
  );
}