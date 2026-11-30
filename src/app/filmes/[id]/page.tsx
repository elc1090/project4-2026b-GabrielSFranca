import { notFound } from "next/navigation";

import {
  obterDetalhesFilme,
} from "@/app/lib/services/api";

import { MediaDetails } from "@/components/mediadetails/MediaDetails";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function FilmeDetalhesPage({
  params,
}: Props) {
  const { id } = await params;
  const movieId = Number(id);

  if (!Number.isSafeInteger(movieId) || movieId <= 0) {
    notFound();
  }

  const filme = await obterDetalhesFilme(movieId);

  return (
    <MediaDetails
      mediaType="movie"
      data={filme}
    />
  );
}