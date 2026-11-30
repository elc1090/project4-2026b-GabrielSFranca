import { pesquisaCatalogo } from "@/app/lib/services/api";
import { MediaCard } from "@/components/mediacard/MediaCard";
import {Card} from "@/components/card/Card"
import styles from "./page.module.css";

type HomePageProps = {
  searchParams: Promise<{
    query?: string;
  }>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const { query } = await searchParams;
  const termo = query?.trim() ?? "";
  const resultado = termo ? await pesquisaCatalogo(termo) : null;
  const hasResults =
    resultado !== null &&
    (resultado.filmes.length > 0 || resultado.series.length > 0);

  return (
    <div className={styles.main}>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>SUA PRÓXIMA HISTÓRIA COMEÇA AQUI</p>
        <h1>Encontre seu próximo filme ou série</h1>
        <p>Use a barra de pesquisa acima para explorar o catálogo.</p>
      </section>

      {termo && resultado && (
        <section className={styles.results}>
          <h2>Resultados para &ldquo;{termo}&rdquo;</h2>

          {!hasResults && (
            <p className={styles.empty}>
              Nenhum filme ou série encontrado.
            </p>
          )}

          {resultado.filmes.length > 0 && (
            <section>
              <h3>Filmes</h3>
              <div className={styles.moviegrid}>
                {resultado.filmes.map((filme) => (
                  <Card
                    key={filme.id}
                    item={filme}
                    tipo="movie"
                  />
                ))}
              </div>
            </section>
          )}

          {resultado.series.length > 0 && (
            <section>
              <h3>Séries</h3>
              <div className={styles.moviegrid}>
                {resultado.series.map((serie) => (
                  <Card
                    key={serie.id}
                    item={serie}
                    tipo="tv"
                  />
                ))}
              </div>
            </section>
          )}
        </section>
      )}
    </div>
  );
}

// export default function Home() {
//   const [query, setQuery] = useState<string>("");
//   const [movies, setMovies] = useState<TMovieResponse[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string>("");
//   const [termoPesquisado, setTermoPesquisado] = useState<string>("");

//   async function pesquisa(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     const term = query.trim();

//     if (!term) {
//       setMovies([]);
//       setTermoPesquisado("");
//       setError("Digite o nome de um filme para pesquisar.");
//       return;
//     }

//     setLoading(true);
//     setError("");
//     setMovies([]);
//     setTermoPesquisado(term);

//     try {
//       const response = await fetch(
//         `/api/tmdb/search?query=${encodeURIComponent(term)}`,
//       );
//       const data: unknown = await response.json();

//       if (!response.ok) {
//         const message =
//           typeof data === "object" &&
//           data !== null &&
//           "error" in data &&
//           typeof data.error === "string"
//             ? data.error
//             : "Não foi possível pesquisar filmes.";
//         throw new Error(message);
//       }

//       if (!Array.isArray(data)) {
//         throw new Error("A resposta da pesquisa está em um formato inválido.");
//       }

//       setMovies(data);
//     } catch (cause) {
//       setError(
//         cause instanceof Error
//           ? cause.message
//           : "Não foi possível pesquisar filmes.",
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <section className={styles.main}>
//       <section className={styles.hero}>
//         <p className={styles.eyebrow}>SUA PRÓXIMA HISTÓRIA COMEÇA AQUI</p>
//         <h1>Que filme você está procurando?</h1>
//         <p>Pesquise no catálogo e monte sua biblioteca pessoal.</p>
//         <BarraPesquisa
//           termo={query}
//           carregando={loading}
//           onQueryChange={setQuery}
//           onSubmit={pesquisa}
//         />
//       </section>

//       {error && (
//         <p className={styles.error} role="alert">
//           {error}
//         </p>
//       )}

//       {loading && (
//         <p className={styles.empty} role="status" aria-live="polite">
//           Pesquisando filmes...
//         </p>
//       )}

//       {!loading && movies.length > 0 && (
//         <section className={styles.results}>
//           <h2>Resultados para &ldquo;{termoPesquisado}&rdquo;</h2>
//           <p className={styles.meta} role="status" aria-live="polite">
//             {movies.length}{" "}
//             {movies.length === 1 ? "filme encontrado" : "filmes encontrados"}
//           </p>
//           <div className={styles.moviegrid}>
//             {movies.map((movie) => (
//               <MovieCard
//                 key={movie.id}
//                 movie={movie}
//                 href={`/movie/${movie.id}`}
//               />
//             ))}
//           </div>
//         </section>
//       )}

//       {!loading && !error && termoPesquisado && movies.length === 0 && (
//         <p className={styles.empty} role="status">
//           Nenhum filme encontrado para &ldquo;{termoPesquisado}&rdquo;.
//         </p>
//       )}

//       {!loading && !error && !termoPesquisado && (
//         <p className={styles.empty}>
//           Digite um título acima para começar a pesquisa.
//         </p>
//       )}
//     </section>
//   );
// }

// import Link from 'next/link';
// import { Suspense } from 'react';
// import { SearchBar } from '@/components/searchbar/SearchBar';
// import { obterURLPoster, pesquisaFilmes } from "./lib/services/tmdb"
// interface HomePageProps {
//   searchParams: Promise<{ query?: string }>;
// }

// export default async function HomePage({ searchParams }: HomePageProps) {
//   const resolvedParams = await searchParams;
//   const query = resolvedParams.query?.trim() ?? '';
//   const movies = query ? await pesquisaFilmes(query) : [];

//   return (
//     <main style={{ maxWidth: 960, margin: '2rem auto', padding: '0 1rem' }}>
//       <h1>Explorar Filmes</h1>
//       <p>Busque títulos na TMDB e acesse os detalhes para salvar na sua biblioteca.</p>

//       <div style={{ marginTop: '1rem', marginBottom: '2rem' }}>
//         <Suspense fallback={<p>Carregando busca...</p>}>
//           <SearchBar />
//         </Suspense>
//       </div>

//       {!query ? (
//         <p style={{ color: '#555' }}>Digite o nome de um filme para começar a busca.</p>
//       ) : movies.length === 0 ? (
//         <p style={{ color: '#555' }}>
//           Nenhum filme encontrado para <strong>&ldquo;{query}&rdquo;</strong>.
//         </p>
//       ) : (
//         <section
//           aria-label="Resultados da busca"
//           style={{
//             display: 'grid',
//             gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
//             gap: '1.25rem',
//           }}
//         >
//           {movies.map((movie) => {
//             const poster = obterURLPoster(movie.poster_path);
//             const year = movie.release_date ? movie.release_date.slice(0, 4) : '—';

//             return (
//               <Link
//                 key={movie.id}
//                 href={`/filmes/${movie.id}`}
//                 style={{
//                   display: 'flex',
//                   flexDirection: 'column',
//                   gap: '0.5rem',
//                   textDecoration: 'none',
//                   color: 'inherit',
//                   border: '1px solid #e2e2e2',
//                   borderRadius: 8,
//                   padding: '0.75rem',
//                 }}
//               >
//                 {poster ? (
//                   <img
//                     src={poster}
//                     alt={movie.title}
//                     style={{ width: '100%', aspectRatio: '2 / 3', objectFit: 'cover', borderRadius: 6 }}
//                   />
//                 ) : (
//                   <div
//                     style={{
//                       width: '100%',
//                       aspectRatio: '2 / 3',
//                       borderRadius: 6,
//                       background: '#f0f0f0',
//                       display: 'grid',
//                       placeItems: 'center',
//                       fontSize: '0.85rem',
//                       color: '#666',
//                     }}
//                   >
//                     Sem pôster
//                   </div>
//                 )}

//                 <strong style={{ fontSize: '1rem' }}>{movie.title}</strong>
//                 <span style={{ fontSize: '0.85rem', color: '#666' }}>
//                    {year} • ★{/* {movie.vote_avarage.toFixed(1)} */}
//                 </span>
//               </Link>
//             );
//           })}
//         </section>
//       )}
//     </main>
//   );
// }



// // import { alterarEstado, listarTarefas } from './actions/tarefa';
// // import { TarefaItem  } from '@/components/tarefaitem/TarefaItem';

// // export default async function HomePage() {
// //   const tarefas = await listarTarefas();

// //   return (
// //     <main style={{ maxWidth: 640, margin: '2rem auto', padding: '0 1rem' }}>
// //       <h1>Minhas Tarefas</h1>
// //       <p>Exemplo full stack com Next.js, React, TypeScript e Server Actions.</p>

// //       <TarefaItem />

// //       <ul style={{ listStyle: 'none', padding: 0, marginTop: '1.5rem', display: 'grid', gap: '0.5rem' }}>
// //         {tarefas.map((tarefa) => {
// //           const toggleAction = alterarEstado.bind(null, tarefa.id);

// //           return (
// //             <li
// //               key={tarefa.id}
// //               style={{
// //                 display: 'flex',
// //                 justifyContent: 'space-between',
// //                 alignItems: 'center',
// //                 padding: '0.75rem',
// //                 border: '1px solid #ddd',
// //                 borderRadius: 6,
// //               }}
// //             >
// //               <span style={{ textDecoration: tarefa.concluida ? 'line-through' : 'none' }}>
// //                 {tarefa.titulo}
// //               </span>

// //               <form action={toggleAction}>
// //                 <button type="submit" style={{ cursor: 'pointer' }}>
// //                   {tarefa.concluida ? 'Reabrir' : 'Concluir'}
// //                 </button>
// //               </form>
// //             </li>
// //           );
// //         })}
// //       </ul>
// //     </main>
// //   );
// // }