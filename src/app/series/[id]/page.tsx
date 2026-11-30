import { notFound } from "next/navigation";

import {
  obterDetalhesSerie,
  TmdbApiError,
} from "@/app/lib/services/api";
import { serieObj } from "@/app/lib/services/tmdb";
import { TvDetails } from "@/components/mediadetails/TvDetails";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function SerieDetalhesPage({ params }: Props) {
  const { id } = await params;
  const serieId = Number(id);

  if (!Number.isSafeInteger(serieId) || serieId <= 0) {
    notFound();
  }

  let detalhes;

  try {
    detalhes = await obterDetalhesSerie(serieId);
  } catch (error) {
    if (error instanceof TmdbApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  return <TvDetails serie={serieObj(detalhes)} />;
}
