export type Aba = "blogs" | "reports";

export interface AutorApi {
  name: string;
  socials?: unknown;
}

export interface PublicacaoApi {
  id: number;
  title: string;
  authors?: AutorApi[];
  url: string;
  image_url?: string | null;
  news_site: string;
  summary?: string;
  published_at: string;
  updated_at?: string;
  featured?: boolean;
  launches?: { launch_id?: string }[];
  events?: { event_id?: number }[];
}

export interface ListaApi {
  count: number;
  next: string | null;
  previous: string | null;
  results: PublicacaoApi[];
}

export interface Publicacao {
  id: number;
  titulo: string;
  autores: string[];
  url: string;
  imagem: string | null;
  fonte: string;
  resumo: string;
  publicadoEm: string;
  destaque: boolean;
  lancamentos: number;
  eventos: number;
}

export interface PaginaPublicacoes {
  publicacoes: Publicacao[];
  total: number;
  proxima: string | null;
}

export type Ordenacao = "-published_at" | "published_at" | "-updated_at";

export interface Consulta {
  aba: Aba;
  busca: string;
  fonte: string;
  ordenacao: Ordenacao;
  limite: number;
  offset: number;
}
