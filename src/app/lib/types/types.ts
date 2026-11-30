export type Genero={
  id: number;
  name: string;
}

export type MembroElenco={
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

// dados do filme na The Movie DataBase API
export type TMovieResponse={
  id: number; // id
  title: string; // titulo
  release_date?: string | null; // data lancamento
  poster_path: string; // caminho da imagem do poster
}

// dados do filme na The Movie DataBase API
export type Title={
  id: number; // id
  overview: string;
  poster_path: string | null;
}

// dados do filme na The Movie DataBase API
export type Movie= Title & {
  title: string; // titulo
  release_date: string; // data lancamento
  // poster_path: string; // caminho da imagem do poster
}

// dados do filme na The Movie DataBase API
export type Tv= Title & {
  // id: number;
  name: string;
  first_air_date: string;
}


export type MovieDetails=Movie &{
  original_title: string;
  original_language: string;
  overview: string; // sinopse
  vote_average: number; // avaliacao media nota 1-10
  runtime?: number | null; // tempo de filme em horas
  adult: boolean;
  genres: Genero[];
  credits?: {
    cast: MembroElenco[];
  } 
}

export type TMovieDetails = TMovieResponse & {
  original_title: string;
  original_language: string;
  overview: string; // sinopse
  vote_average: number; // avaliacao media nota 1-10
  runtime?: number | null; // tempo de filme em horas
  adult: boolean;
  genres: Genero[];
  credits?: {
    cast: MembroElenco[];
  }
}

export type SearchResponse={
  results: TMovieResponse[];
  page: number;
  total_pages: number;
  total_results: number;
}

export type Resenha={
    titulo: string;
    conteudo: string;
}

export type Estado={
    tMovieID: number;
    fav: boolean;
    assistido: boolean;
    nota?: number | null;
    avaliado: boolean;
    resenha: Resenha;
}


export type TmdbMediaType = "movie" | "tv";

export interface TmdbMovieSummary {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  original_language: string;
}

export interface TmdbTvSummary {
  id: number;
  name: string;
  original_name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  original_language: string;
}

export interface Resposta<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface TmdbCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface TmdbCrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface TmdbCredits {
  cast: TmdbCastMember[];
  crew: TmdbCrewMember[];
}

export interface TmdbVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface TmdbImage {
  file_path: string;
  width: number;
  height: number;
}

export interface TmdbMovieDetails extends TmdbMovieSummary {
  runtime: number | null;
  budget: number;
  revenue: number;
  status: string;
  tagline: string;
  genres: TmdbGenre[];
  credits?: TmdbCredits;
  videos?: {
    results: TmdbVideo[];
  };
  images?: {
    posters: TmdbImage[];
    backdrops: TmdbImage[];
  };
}

export interface TmdbTvDetails extends TmdbTvSummary {
  created_by: TmdbTvCreator[];
  last_air_date: string;
  number_of_seasons: number;
  number_of_episodes: number;
  episode_run_time: number[];
  status: string;
  genres: TmdbGenre[];
  credits?: TmdbCredits;
  videos?: {
    results: TmdbVideo[];
  };
  images?: {
    posters: TmdbImage[];
    backdrops: TmdbImage[];
  };
}

export interface TmdbTvCreator {
  id: number;
  name: string;
  profile_path: string | null;
}


export type TmdbMultiSearchResult =
  | (TmdbMovieSummary & {
      media_type: "movie";
    })
  | (TmdbTvSummary & {
      media_type: "tv";
    })
  | {
      id: number;
      media_type: "person";
      name: string;
      profile_path: string | null;
    };


  //     id: number;
  // name: string;
  // original_name: string;
  // overview: string;
  // poster_path: string | null;
  // backdrop_path: string | null;
  // first_air_date: string;
  // vote_average: number;
  // vote_count: number;
  // genre_ids: number[];
  // original_language: string;


  //   id: number;
  // title: string;
  // original_title: string;
  // overview: string;
  // poster_path: string | null;
  // backdrop_path: string | null;
  // release_date: string;
  // vote_average: number;
  // vote_count: number;
  // genre_ids: number[];
  // original_language: string;