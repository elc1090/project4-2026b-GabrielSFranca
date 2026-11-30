import { Suspense } from "react";
import { notFound } from "next/navigation";

import {
  obterDetalhesFilme,
  TmdbApiError,
} from "@/app/lib/services/api";

import { filmeObj } from "@/app/lib/services/tmdb";
import { MovieDetails } from "@/components/mediadetails/MovieDetails";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function FilmeDetalhesContent({ params }: Props) {
  const { id } = await params;
  const movieId = Number(id);

  if (!Number.isSafeInteger(movieId) || movieId <= 0) {
    notFound();
  }

  let detalhes;

  try {
    detalhes = await obterDetalhesFilme(movieId);
  } catch (error) {
    if (error instanceof TmdbApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  return (
    <MovieDetails filme={filmeObj(detalhes)} />
  );
}

export default function FilmeDetalhesPage({ params }: Props) {
  return (
    <Suspense fallback={<p>Carregando detalhes do filme...</p>}>
      <FilmeDetalhesContent params={params} />
    </Suspense>
  );
}