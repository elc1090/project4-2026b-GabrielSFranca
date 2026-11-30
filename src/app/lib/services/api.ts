import "server-only";

import type {
  TmdbMovieSummary,
  TmdbTvSummary,
  TmdbMovieDetails,
  TmdbTvDetails,
  Resposta,
  TmdbMultiSearchResult
} from "../types/types";

export const BASE_URL = "https://api.themoviedb.org/3";
export const IMAGEM_URL = "https://image.tmdb.org/t/p/";
const IDIOMA_PADRAO = "pt-BR";
const CACHE_REVALIDATE = 300;

export class TmdbApiError extends Error {
  constructor(
    readonly status: number,
    statusText: string
  ) {
    super(`Erro na TMDB: HTTP ${status} - ${statusText}`);
    this.name = "TmdbApiError";
  }
}

// Obtém o token privado da TMDB.
function obterTokenAcessoAPI(): string {
  const token = process.env.TMDB_ACCESS_TOKEN;

  if (!token) {
    throw new Error(
      "A variável TMDB_ACCESS_TOKEN não foi configurada."
    );
  }

  return token;
}

// Função central para realizar requisições à TMDB.
async function requisicaoTMDB<T>(
  endpoint: string,
  parametros: Record<string, string | number | boolean> = {}
): Promise<T> {
  const token = obterTokenAcessoAPI();

  const url = new URL(`${BASE_URL}${endpoint}`);

  url.searchParams.set("language", IDIOMA_PADRAO);

  for (const [chave, valor] of Object.entries(parametros)) {
    url.searchParams.set(chave, String(valor));
  }

  const resposta = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
    next: {
      revalidate: CACHE_REVALIDATE,
    },
  });

  if (!resposta.ok) {
    throw new TmdbApiError(resposta.status, resposta.statusText);
  }

  return resposta.json() as Promise<T>;
}

// Pesquisa filmes.
export async function pesquisaCatalogo(
  termo: string,
  pagina = 1
) {
  const query = termo.trim();

  if (!query) {
    return {
      filmes: [],
      series: [],
      page: 1,
      totalPages: 0,
    };
  }

  const dados = await requisicaoTMDB<
    Resposta<TmdbMultiSearchResult>
  >("/search/multi", {
    query,
    page: pagina,
    include_adult: false,
  });

  const filmes = dados.results.filter(
    (item) => item.media_type === "movie"
  );

  const series = dados.results.filter(
    (item) => item.media_type === "tv"
  );

  return {
    filmes,
    series,
    page: dados.page,
    totalPages: dados.total_pages,
  };
}

// Lista filmes populares.
export async function listarFilmesPopulares(
  pagina = 1
): Promise<Resposta<TmdbMovieSummary>> {
  return requisicaoTMDB("/movie/popular", {
    page: pagina,
  });
}

// Lista séries populares.
export async function listarSeriesPopulares(
  pagina = 1
): Promise<Resposta<TmdbTvSummary>> {
  return requisicaoTMDB("/tv/popular", {
    page: pagina,
  });
}

// Consulta detalhes de um filme.
export async function obterDetalhesFilme(
  id: number
): Promise<TmdbMovieDetails> {
  return requisicaoTMDB(`/movie/${id}`, {
    append_to_response: "videos,images,credits",
  });
}

// Consulta detalhes de uma série.
export async function obterDetalhesSerie(
  id: number
): Promise<TmdbTvDetails> {
  return requisicaoTMDB(`/tv/${id}`, {
    append_to_response: "videos,images,credits",
  });
}

// Monta a URL de uma imagem.
export function obterURLImagem(
  caminho: string | null,
  tamanho = "w500"
): string | null {
  if (!caminho) return null;

  return `${IMAGEM_URL}${tamanho}${caminho}`;
}

// URL do pôster.
export function obterURLPoster(
  caminho: string | null,
  tamanho = "w342"
): string | null {
  return obterURLImagem(caminho, tamanho);
}

// URL da imagem de fundo.
export function obterURLBackdrop(
  caminho: string | null,
  tamanho = "w1280"
): string | null {
  return obterURLImagem(caminho, tamanho);
}

// Extrai o ano de lançamento de um filme.
export function anoLancFilme(
  filme: Pick<TmdbMovieSummary, "release_date">
): string {
  return filme.release_date?.slice(0, 4) || "Sem ano";
}

// Extrai o ano de lançamento de uma série.
export function anoLancSerie(
  serie: Pick<TmdbTvSummary, "first_air_date">
): string {
  return serie.first_air_date?.slice(0, 4) || "Sem ano";
}