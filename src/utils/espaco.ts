import type { Publicacao, PublicacaoApi } from "../types/espaco";

export function mapearPublicacao(p: PublicacaoApi): Publicacao {
  return {
    id: p.id,
    titulo: p.title?.trim() || "Sem título",
    autores: (p.authors ?? []).map((a) => a?.name).filter((n): n is string => Boolean(n)),
    url: p.url,
    imagem: p.image_url || null,
    fonte: p.news_site || "Fonte desconhecida",
    resumo: (p.summary ?? "").replace(/\s+/g, " ").trim(),
    publicadoEm: p.published_at,
    destaque: Boolean(p.featured),
    lancamentos: p.launches?.length ?? 0,
    eventos: p.events?.length ?? 0,
  };
}

export function formatarData(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Data desconhecida";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(d);
}

export function formatarDataHora(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Data desconhecida";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(d) + " (UTC)";
}

export function tempoRelativo(iso: string, agora: Date = new Date()): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const diffMin = Math.round((d.getTime() - agora.getTime()) / 60000);
  const rtf = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
  const abs = Math.abs(diffMin);
  if (abs < 60) return rtf.format(diffMin, "minute");
  const horas = Math.round(diffMin / 60);
  if (Math.abs(horas) < 24) return rtf.format(horas, "hour");
  const dias = Math.round(horas / 24);
  if (Math.abs(dias) < 30) return rtf.format(dias, "day");
  const meses = Math.round(dias / 30);
  if (Math.abs(meses) < 12) return rtf.format(meses, "month");
  return rtf.format(Math.round(meses / 12), "year");
}

export function tempoLeitura(texto: string): number {
  const palavras = texto.trim() ? texto.trim().split(/\s+/).length : 0;
  return Math.max(1, Math.ceil(palavras / 40));
}

export function dominio(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function filtrarLocal(lista: Publicacao[], texto: string, somenteDestaques: boolean): Publicacao[] {
  const termo = normalizar(texto);
  return lista.filter((p) => {
    if (somenteDestaques && !p.destaque) return false;
    if (termo && !normalizar(`${p.titulo} ${p.resumo} ${p.fonte} ${p.autores.join(" ")}`).includes(termo)) return false;
    return true;
  });
}

export function contarPorFonte(lista: Publicacao[]): { fonte: string; total: number }[] {
  const contagem = new Map<string, number>();
  for (const p of lista) contagem.set(p.fonte, (contagem.get(p.fonte) ?? 0) + 1);
  return [...contagem.entries()]
    .map(([fonte, total]) => ({ fonte, total }))
    .sort((a, b) => b.total - a.total || a.fonte.localeCompare(b.fonte, "pt-BR"));
}

export function chavePublicacao(aba: string, p: Pick<Publicacao, "id">): string {
  return `${aba}:${p.id}`;
}

export function formatarNumero(n: number): string {
  return new Intl.NumberFormat("pt-BR").format(n);
}
