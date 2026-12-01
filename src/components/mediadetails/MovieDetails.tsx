import type { FilmeDetalhesView } from "@/app/lib/services/tmdb";
import { MediaDetails } from "@/components/mediadetails/MediaDetails";

type Props = {
  filme: FilmeDetalhesView;
};

export function MovieDetails({ filme }: Props) {
  return (
    <MediaDetails
      mediaType="movie"
      tmdbId={filme.id}
      title={filme.titulo}
      originalTitle={filme.tituloOriginal}
      poster={filme.poster}
      year={filme.ano}
      duration={filme.duracao}
      rating={filme.nota}
      voteCount={filme.totalAvaliacoes}
      overview={filme.sinopse}
      director={filme.diretor}
      genres={filme.generos}
      cast={filme.elenco}
    />
  );
}
