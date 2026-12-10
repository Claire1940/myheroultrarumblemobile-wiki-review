import type { Topic } from "@/types/messages";

const normalizeHref = (href: string) => href.replace(/\/$/, "");

function getOrderedArticles(topics: Topic[]): Topic[] {
  const seen = new Set<string>();
  const unique: Topic[] = [];
  const groupOrder: string[] = [];
  for (const topic of topics) {
    const href = normalizeHref(topic.href);
    if (!topic.article || seen.has(href)) continue;
    seen.add(href);
    unique.push(topic);
    if (!groupOrder.includes(topic.group)) groupOrder.push(topic.group);
  }
  return groupOrder.flatMap(group => unique.filter(topic => topic.group === group));
}

export function getAdjacentGuides(topics: Topic[], currentHref = ""): { prev: Topic | null; next: Topic | null } {
  const current = normalizeHref(currentHref);
  const ordered = getOrderedArticles(topics);
  const idx = ordered.findIndex(topic => normalizeHref(topic.href) === current);
  if (idx === -1 || ordered.length < 2) return { prev: null, next: null };
  const prev = idx > 0 ? ordered[idx - 1] : null;
  const next = idx < ordered.length - 1 ? ordered[idx + 1] : (ordered.length > 2 ? ordered[0] : null);
  return { prev, next };
}

export function getRecommendations(topics: Topic[], currentHref = "", excludeHrefs: string[] = []): Topic[] {
  const seen = new Set<string>();
  const current = normalizeHref(currentHref);
  const excluded = new Set(excludeHrefs.map(normalizeHref));
  const group = topics.find(topic => normalizeHref(topic.href) === current)?.group; // 当前文章所在分类：同类文章排在前面，读者更可能继续读。
  const ordered = group ? [...topics.filter(topic => topic.group === group), ...topics.filter(topic => topic.group !== group)] : topics;
  const candidates = ordered.filter(topic => {
    const href = normalizeHref(topic.href);
    if (!topic.article || href === current || seen.has(href)) return false;
    seen.add(href);
    return true;
  });
  if (!excluded.size) return candidates.slice(0, 4);
  const fresh = candidates.filter(topic => !excluded.has(normalizeHref(topic.href)));
  return (fresh.length >= 3 ? fresh : [...fresh, ...candidates.filter(topic => excluded.has(normalizeHref(topic.href)))]).slice(0, 4);
}
