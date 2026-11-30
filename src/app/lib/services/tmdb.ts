import {TMovieResponse, SearchResponse, TMovieDetails, MovieDetails, Movie} from "@/app/lib/types/types";
import { min } from "drizzle-orm";
import { StyledString } from "next/dist/build/swc/types";
import { continueDynamicHTMLResumeNode } from "next/dist/server/app-render/stream-ops.node";

export const BASE_URL="https://api.themoviedb.org/3";
export const TOKEN=process.env.TMDB_ACCESS_TOKEN;
export const IMAGEM_URL="https://image.tmdb.org/t/p/";

const IDIOMA_PORTUGUES_PADRAO="pt-BR";
const filmePTBR= "https://api.themoviedb.org/3/movie/550?language=pt-BR";
const appendToResponse=  "https://api.themoviedb.org/3/movie/550?append_to_response=videos,images,credits";
// Filmes
// Series= trocar movies por tv
const CACHE_REVALIDATE = 300;
const movies="https://api.themoviedb.org/3/movie/popular";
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


const obterUrlPoster= (path: string | null, tamanho="w342") =>{
  if(!path){
    return null;
  }

  return `${IMAGEM_URL}${tamanho}${path}`; 
}

const anoLancamento=(filme: MovieDetails) =>{
      // const ano=filme.release_date ? filme.release_date.split('-')[0] : "Sem ano";
    if(filme.release_date){
      return filme.release_date.split('-')[0];
    }
    return "Sem ano";
}

const duracaoHoras = (filme: MovieDetails) => {
  const minutos=filme.runtime;
  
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


export function anoLancFilme(filme: TMovieResponse): string{
    const ano=filme.release_date ? filme.release_date.split('-')[0] : "Sem ano";
    return(ano);
}


function horas(minutos: number | null |undefined){
  if(!minutos) return null;

  const hora=Math.floor(minutos/60)
  const restante=minutos%60

  if(hora>0)
    return `${hora}h ${restante}min`
  return `${minutos}min`
}


export const filmeObj = (filme: MovieDetails) => {
  return {
    titulo: filme.title,
    poster: obterUrlPoster(filme.poster_path),
    ano: anoLancamento(filme),
    duracao: duracaoHoras(filme),
    notaGeral: ` · ★ ${filme.vote_average.toFixed(1)}/10`,
    sinopse: filme.overview || "Sinopse indisponivel",
    
  }
}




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