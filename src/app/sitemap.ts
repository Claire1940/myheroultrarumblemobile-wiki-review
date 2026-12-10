import type { MetadataRoute } from "next";
import { getAllContent, headingId } from "@/lib/content";
import { siteUrl, previewMode, alternatesFor } from "@/lib/seo";
import { legalPages } from "@/components/legal-page";
import { routing, localePath } from "@/i18n/routing";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (previewMode || !siteUrl) return [];
  const origin = siteUrl;
  const byLocale = await Promise.all(routing.locales.map(async locale => ({ locale, articles: await getAllContent("guides", locale) })));
  const withContent = byLocale.filter(entry => entry.articles.length).map(entry => entry.locale);
  const entry = (path: string, locales: readonly string[], lastModified?: string) => locales.map(locale => ({ url: origin + localePath(locale, path), ...(lastModified ? { lastModified } : {}), alternates: { languages: Object.fromEntries(Object.entries(alternatesFor(path, locales)).map(([key, value]) => [key, origin + value])) } }));
  const categories = [...new Set(byLocale.flatMap(item => item.articles.map(article => headingId(article.metadata.category))))];
  const slugs = [...new Set(byLocale.flatMap(item => item.articles.map(article => article.slug)))];
  return [
    ...entry("/", routing.locales), ...entry("/guides/", withContent),
    ...categories.flatMap(category => entry("/guides/category/" + category + "/", byLocale.filter(item => item.articles.some(article => headingId(article.metadata.category) === category)).map(item => item.locale))),
    ...slugs.flatMap(slug => entry("/guides/" + slug + "/", byLocale.filter(item => item.articles.some(article => article.slug === slug)).map(item => item.locale), (byLocale[0].articles.find(article => article.slug === slug)?.metadata.lastModified ?? byLocale[0].articles.find(article => article.slug === slug)?.metadata.date))),
    ...Object.keys(legalPages).map(slug => ({ url: origin + "/" + slug + "/" })),
  ]; // 四语首页、索引、分类和文章都列出并互相标注语言版本；法律页只有英语。
}
