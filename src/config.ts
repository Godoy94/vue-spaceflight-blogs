import type { Aba } from "./types/espaco";

export const API_URL = "https://api.spaceflightnewsapi.net/v4";
export const LIMITE = 24;
export const CHAVE_LEITURA = "vue-spaceflight-blogs:leitura";

export const ABAS: { valor: Aba; rotulo: string; descricao: string }[] = [
  { valor: "blogs", rotulo: "Blogs", descricao: "Posts de blogs de agências e veículos espaciais" },
  { valor: "reports", rotulo: "Relatórios", descricao: "Relatórios técnicos e atualizações de missões" },
];

/** Fontes conhecidas por aba (levantadas na API). */
export const FONTES: Record<Aba, string[]> = {
  blogs: ["NASA", "Planetary Society", "United Launch Alliance", "SpacePolicyOnline.com", "European Spaceflight"],
  reports: ["NASA", "Boeing"],
};
