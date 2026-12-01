import type { SerieDetalhesView } from "@/app/lib/services/tmdb";
import { MediaDetails } from "@/components/mediadetails/MediaDetails";

type Props = {
  serie: SerieDetalhesView;
};

export function TvDetails({ serie }: Props) {
  return (
    <MediaDetails
      mediaType="tv"
      tmdbId={serie.id}
      title={serie.titulo}
      originalTitle={serie.tituloOriginal}
      poster={serie.poster}
      year={serie.ano}
      duration={serie.duracao}
      rating={serie.nota}
      voteCount={serie.totalAvaliacoes}
      overview={serie.sinopse}
      creators={serie.criadores}
      genres={serie.generos}
      cast={serie.elenco}
    />
  );
}
