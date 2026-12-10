import Link from "next/link";
import { BookOpen, Star } from "lucide-react";
import { getLocale, getMessages } from "next-intl/server";
import type { Messages, Topic, ListSection } from "@/types/messages";
import { AdBreak } from "./ad-break"; // 版块之间的广告。
import { GuideCard, GuideListShell, type GuideEntry } from "./guide-list"; // 列表页与分类页共用的外壳和卡片。
import { getAllContent, headingId } from "@/lib/content"; // 索引链接直接来自实际文章，避免手抄清单与内容不一致。
import { localePath, type Locale } from "@/i18n/routing"; // 每种语言的索引只链接同语言页面。
export default async function GuideIndex() {
  const locale = await getLocale() as Locale;
  const m = await getMessages() as unknown as Messages;
  const rank = (slug: string) => { const i = m.home.topics.findIndex((topic: Topic) => topic.href === "/guides/" + slug + "/"); return i < 0 ? m.home.topics.length : i; }; // 与首页和菜单相同的编辑顺序。
  const articles = (await getAllContent("guides", locale)).sort((a, b) => rank(a.slug) - rank(b.slug));
  const entry = (article: (typeof articles)[number], tag: string): GuideEntry => ({ href: localePath(locale, "/guides/" + article.slug + "/"), title: article.metadata.title, description: article.metadata.description, tag, date: article.metadata.date });
  const featured = m.list.sections.flatMap((section: ListSection) => articles.filter(article => headingId(article.metadata.category) === section.id).slice(0, 1).map(article => entry(article, section.title))).slice(0, 2); // 精选取前两个分类的首篇。
  return <GuideListShell m={m} badge={m.ui.listBadge} title={m.list.title} lead={m.list.lead} about={m.list.intro}>
    <section className="list-sec list-sec-lg"><h2 className="list-h2"><Star size={32} fill="#fbbf24" color="#fbbf24" aria-hidden="true" />{m.ui.featured}</h2><div className="guide-grid-lg">{featured.map(item => <GuideCard entry={item} large brand={m.shared.brand} key={item.href} />)}</div></section>
    <AdBreak />
    {m.list.sections.map((section: ListSection) => { const list = articles.filter(article => headingId(article.metadata.category) === section.id); return list.length > 0 && <section className="list-sec list-sec-lg" key={section.id}><h2 className="list-h2" id={section.id}><BookOpen size={32} aria-hidden="true" /><Link href={localePath(locale, "/guides/category/" + section.id + "/")}>{section.title}</Link></h2><p className="sec-note">{section.body}</p><div className="guide-grid">{list.map(article => <GuideCard entry={entry(article, section.title)} brand={m.shared.brand} key={article.slug} />)}</div></section>; })}
  </GuideListShell>;
}
