import type {
  SearchResponse,
  TMovieResponse,
  TmdbCastMember,
  TmdbGenre,
  TmdbMovieDetails,
  TmdbTvDetails,
} from "@/app/lib/types/types";

export const BASE_URL="https://api.themoviedb.org/3";
export const IMAGEM_URL="https://image.tmdb.org/t/p/";

const IDIOMA_PORTUGUES_PADRAO="pt-BR";
// Filmes
// Series= trocar movies por tv
// Parametros importantes
// query=texto pesquisado 
// language=idioma de resposta
//   tmdb_id: tmdbID; // id
//   overview?: string; // sinopse
//     vote_average: number | null; // avaliacao media nota 1-10
//       // backdrop_path?: string | null; // nao sei oq eh
//   runtime?: number | null; // tempo de filme em horas
function obterTokenAcessoAPI(): string{
  const TOKEN_ACESSO=process.env.TMDB_ACCESS_TOKEN;
  if(!TOKEN_ACESSO){
    throw new Error("Variavel de ambiente de token nao configurada");
  }
  return TOKEN_ACESSO;
}

export async function pesquisaFilmes(term: string){
  const termoLimpo=term.trim();

  if(!termoLimpo){
    return [];
  }

  const TOKEN=obterTokenAcessoAPI();

  const url=new URL(`${BASE_URL}/search/movie`)
  url.searchParams.set("query", termoLimpo)
  url.searchParams.set("language", IDIOMA_PORTUGUES_PADRAO)

  const resposta=await fetch(url.toString(), {
    headers:{
      Authorization: `Bearer ${TOKEN}`,
      Accept: "application/json"
    },
    next: { revalidate: 300 }, // Cache de 5 minutos para buscas repetidas
  })

  if(!resposta.ok){
    throw new Error(
      `Falha na busca de filmes na TMDB (HTTPStatus ${resposta.status}`
    );
  }

  const dados: SearchResponse=await resposta.json()
  return dados.results
}

export function obterURLPoster(
  caminho: string | null, 
  tamanho="w342"
): string | null {
  if(!caminho) { return null; }

  return `${IMAGEM_URL}${tamanho}${caminho}`; 
}

export function anoLancFilme(filme: TMovieResponse): string{
    const ano=filme.release_date ? filme.release_date.split('-')[0] : "Sem ano";
    return(ano);
}

const anoLancamento=(filme: Pick<TmdbMovieDetails, "release_date">) =>{
    if(filme.release_date){
      return filme.release_date.split('-')[0];
    }
    return "Sem ano";
}

const formatDuracao = (minutos: number | null | undefined) => {
  if (!minutos){
    return null;
  }

  const hora=Math.floor(minutos/60);
  const resto=minutos%60;

  if(hora>0){
    return `${hora}h ${resto}min`;
  }

  return `${minutos}min`;
}

const duracaoHoras = (filme: Pick<TmdbMovieDetails, "runtime">) =>
  formatDuracao(filme.runtime);

export type FilmeDetalhesView = {
  id: number;
  titulo: string;
  tituloOriginal: string;
  poster: string | null;
  ano: string;
  duracao: string | null;
  nota: number;
  totalAvaliacoes: number;
  sinopse: string;
  diretor: string | null;
  generos: TmdbGenre[];
  elenco: TmdbCastMember[];
};

export const filmeObj = (filme: TmdbMovieDetails): FilmeDetalhesView => {
  return {
    id: filme.id,
    titulo: filme.title,
    tituloOriginal: filme.original_title,
    poster: obterURLPoster(filme.poster_path),
    ano: anoLancamento(filme),
    duracao: duracaoHoras(filme),
    nota: filme.vote_average,
    totalAvaliacoes: filme.vote_count,
    sinopse: filme.overview || "Sinopse indisponível.",
    diretor: filme.credits?.crew.find(
      (person) => person.job === "Director"
    )?.name ?? null,
    generos: filme.genres,
    elenco: filme.credits?.cast.slice(0, 8) ?? [],
  }
}

export type SerieDetalhesView = {
  id: number;
  titulo: string;
  tituloOriginal: string;
  poster: string | null;
  ano: string;
  duracao: string | null;
  nota: number;
  totalAvaliacoes: number;
  sinopse: string;
  criadores: string[];
  generos: TmdbGenre[];
  elenco: TmdbCastMember[];
};

export const serieObj = (serie: TmdbTvDetails): SerieDetalhesView => {
  return {
    id: serie.id,
    titulo: serie.name,
    tituloOriginal: serie.original_name,
    poster: obterURLPoster(serie.poster_path, "w500"),
    ano: serie.first_air_date?.slice(0, 4) || "Sem ano",
    duracao: formatDuracao(serie.episode_run_time[0]),
    nota: serie.vote_average,
    totalAvaliacoes: serie.vote_count,
    sinopse: serie.overview || "Sinopse indisponível.",
    criadores: serie.created_by.map((creator) => creator.name),
    generos: serie.genres,
    elenco: serie.credits?.cast.slice(0, 8) ?? [],
  };
};



// async function testPesquisaFilmes(query: string) {
//   const response = await fetch(
//     BASE_URL +
//       new URLSearchParams({
//         query,
//         language: "pt-BR",
//       }),
//     {
//       headers: {
//         Authorization: `Bearer ${TOKEN}`,
//         accept: "application/json",
//       },
//     },
//   );
//   return response;
// }