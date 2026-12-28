import { vi } from "vitest";
import type { PublicacaoApi } from "../types/espaco";

function pub(id: number, title: string, news_site: string, published_at: string, extra: Partial<PublicacaoApi> = {}): PublicacaoApi {
  return {
    id,
    title,
    authors: [{ name: news_site }],
    url: `https://www.example.com/${id}`,
    image_url: `https://img.example.com/${id}.jpg`,
    news_site,
    summary: `Resumo da publicação ${id} sobre exploração espacial e missões.`,
    published_at,
    featured: false,
    launches: [],
    events: [],
    ...extra,
  };
}

export const blogs: PublicacaoApi[] = [
  pub(1, "Spacewalkers Install Spare Pump Module", "NASA", "2026-12-27T18:56:46Z", { launches: [{ launch_id: "a" }] }),
  pub(2, "Crew Preps for Computer Upgrades", "NASA", "2026-12-27T12:21:42Z"),
  pub(3, "ULA Vulcan Launch Blog", "United Launch Alliance", "2026-12-26T10:00:00Z", { image_url: null }),
  pub(4, "Planetary Society Advocacy Update", "Planetary Society", "2026-12-20T10:00:00Z", { authors: [] }),
];

export const reports: PublicacaoApi[] = [
  pub(11, "Starliner arrives safely back on Earth", "Boeing", "2024-09-07T05:00:00Z"),
  pub(12, "NASA Technical Report on Artemis", "NASA", "2025-01-10T05:00:00Z"),
];

interface Opcoes {
  falhar?: boolean;
  vazio?: boolean;
  semMais?: boolean;
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

export function mockSpaceflight(opcoes: Opcoes = {}) {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = decodeURIComponent(String(input)).replace(/\+/g, " ");
    if (opcoes.falhar) return json({}, 502);
    if (url.includes("offset=24")) {
      return json({ count: 6, next: null, previous: null, results: [pub(5, "Segunda página", "NASA", "2026-12-01T10:00:00Z")] });
    }
    if (url.includes("/reports/")) {
      return json({ count: 1415, next: null, previous: null, results: opcoes.vazio ? [] : reports });
    }
    let results = opcoes.vazio ? [] : blogs;
    if (url.includes("news_site=United Launch Alliance")) results = results.filter((r) => r.news_site === "United Launch Alliance");
    if (url.includes("search=zzz")) results = [];
    else if (url.includes("search=crew")) results = results.filter((r) => /crew/i.test(r.title));
    if (url.includes("ordering=published_at")) results = [...results].reverse();
    return json({
      count: 2258,
      next: opcoes.semMais ? null : "https://api.spaceflightnewsapi.net/v4/blogs/?limit=24&offset=24",
      previous: null,
      results,
    });
  });
}
