import {
  obterDetalhesFilme,
  TmdbApiError,
} from "@/app/lib/services/tmdb";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(
  _request: Request,
  { params }: Context
) {
  const { id } = await params;
  const movieId = Number(id);

  if (!Number.isSafeInteger(movieId) || movieId <= 0) {
    return Response.json(
      { error: "ID de filme inválido." },
      { status: 400 }
    );
  }

  try {
    const filme = await obterDetalhesFilme(movieId);

    return Response.json(filme);
  } catch (error) {
    if (
      error instanceof TmdbApiError &&
      error.status === 404
    ) {
      return Response.json(
        { error: "Filme não encontrado." },
        { status: 404 }
      );
    }

    console.error("Erro ao consultar filme:", error);

    return Response.json(
      { error: "Não foi possível consultar o filme." },
      { status: 502 }
    );
  }
}