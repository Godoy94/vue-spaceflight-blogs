import { API_URL, LIMITE } from "../config";
import type { Consulta, ListaApi, PaginaPublicacoes } from "../types/espaco";
import { mapearPublicacao } from "../utils/espaco";
import { ApiError, fetchJson } from "./http";

export function urlPublicacoes(c: Consulta): string {
  const params = new URLSearchParams({
    limit: String(c.limite || LIMITE),
    offset: String(c.offset || 0),
    ordering: c.ordenacao,
  });
  if (c.busca.trim()) params.set("search", c.busca.trim());
  if (c.fonte) params.set("news_site", c.fonte);
  return `${API_URL}/${c.aba}/?${params.toString()}`;
}

function ehLista(data: unknown): data is ListaApi {
  return typeof data === "object" && data !== null && Array.isArray((data as ListaApi).results);
}

async function ler(url: string, signal?: AbortSignal): Promise<PaginaPublicacoes> {
  const data = await fetchJson(url, "Spaceflight News API", signal);
  if (!ehLista(data)) throw new ApiError("A Spaceflight News API devolveu uma lista em formato inesperado.");
  return {
    publicacoes: data.results.map(mapearPublicacao),
    total: data.count ?? data.results.length,
    proxima: data.next ?? null,
  };
}

export function buscarPublicacoes(c: Consulta, signal?: AbortSignal): Promise<PaginaPublicacoes> {
  return ler(urlPublicacoes(c), signal);
}

export function buscarProximaPagina(url: string, signal?: AbortSignal): Promise<PaginaPublicacoes> {
  return ler(url, signal);
}
