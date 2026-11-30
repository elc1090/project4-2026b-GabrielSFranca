import { pesquisaCatalogo } from "@/app/lib/services/api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const query = searchParams.get("query")?.trim();
  const pageParam = searchParams.get("page") ?? "1";
  const page = Number(pageParam);

  // Validar os parâmetros.
  if (!query) {
    return Response.json(
      { error: "Informe um termo para pesquisar." },
      { status: 400 }
    );
  }

  if (!Number.isSafeInteger(page) || page < 1) {
    return Response.json(
      { error: "Número de página inválido." },
      { status: 400 }
    );
  }

  try {
    const resultado = await pesquisaCatalogo(query, page);

    return Response.json(resultado);
  } catch (error) {
    console.error("Erro na pesquisa TMDB:", error);

    return Response.json(
      { error: "Não foi possível realizar a pesquisa." },
      { status: 502 }
    );
  }
}