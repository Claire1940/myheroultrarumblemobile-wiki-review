import { getAdjacentGuides, getRecommendations } from "@/lib/recommendations"; // 复用按参考顺序排序、过滤当前页和重复地址的推荐规则。
import AdSlot from "@/components/ad-slot"; // 文章结尾的广告位。
import { InArticleAds } from "@/components/ad-break"; // 文章中段的广告位。
import { ads } from "@/lib/ads";
import Link from "next/link"; // 面包屑链接返回真实首页与内容索引。
import { ArrowRight, Calendar, ChevronDown, ChevronLeft, ChevronRight, Clock, Info, User } from "lucide-react"; // 文章头部、导航和提示框图标。
import { getLocale, getMessages } from "next-intl/server"; // 读取当前语言、列表和文章共享标签。
import type { Messages, Topic } from "@/types/messages"; // 推导共享界面文案类型。
import { localePath } from "@/i18n/routing"; // 站内链接留在当前语言。
import SiteSidebar from "@/components/site-sidebar"; // 右侧吸附侧栏。

const RELATED_COUNT = 3; // 文末相关文章数量。
const SEQ_LABELS: Record<string, { nav: string; prev: string; next: string; quickTitle: string }> = {
  en: { nav: "Guide navigation", prev: "Previous guide", next: "Next guide", quickTitle: "Related guides" },
  es: { nav: "Navegación de guías", prev: "Guía anterior", next: "Siguiente guía", quickTitle: "Guías relacionadas" },
  fr: { nav: "Navigation des guides", prev: "Guide précédent", next: "Guide suivant", quickTitle: "Guides associés" },
  ja: { nav: "ガイド移動", prev: "前のガイド", next: "次のガイド", quickTitle: "関連ガイド" },
};
// 2026-11-28 学竞对（lint R78）：快速答案要点里的 **粗体** 标签按粗体显示，Markdown 链接只留文字；来源分节显示网址的域名。
const inlineBold = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").split(/\*\*(.+?)\*\*/g).map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part);
const hostOf = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };

export async function ArticleFrame({ title, description, date, headings = [], quickAnswer, sources = [], image, imageAlt, intro, children, legal = false, currentHref = "", updated, readingMinutes }: { updated?: string; readingMinutes?: number; title: string; description: string; date: string; headings?: { id: string; text: string }[]; quickAnswer?: string | string[]; sources?: { title: string; url: string }[]; image?: string; imageAlt?: string; intro?: string; children: React.ReactNode; legal?: boolean; currentHref?: string }) {
  const locale = await getLocale();
  const L = (path: string) => localePath(locale, path);
  const m = await getMessages() as unknown as Messages;
  if (legal) return <div className="legal-page"><section className="art-hero legal-hero"><div className="art-hero-in"><h1>{title}</h1><p className="art-lead">{description}</p></div></section><div className="art-body"><article className="prose">{intro && <p>{intro}</p>}{children}</article></div></div>; // 法律页保持单栏。
  const seqText = SEQ_LABELS[locale] ?? SEQ_LABELS.en;
  const adjacent = getAdjacentGuides(m.home.topics, currentHref);
  const prev = adjacent.prev ? { ...adjacent.prev, href: L(adjacent.prev.href) } : null;
  const next = adjacent.next ? { ...adjacent.next, href: L(adjacent.next.href) } : null;
  const excludeHrefs = [adjacent.prev?.href, adjacent.next?.href].filter((href): href is string => Boolean(href));
  const related = getRecommendations(m.home.topics, currentHref, excludeHrefs).map((topic: Topic) => ({ ...topic, href: L(topic.href) })).slice(0, RELATED_COUNT);
  const quickRelated = getRecommendations(m.home.topics, currentHref).map((topic: Topic) => ({ ...topic, href: L(topic.href) })).slice(0, RELATED_COUNT);
  const currentTopic = m.home.topics.find((topic: Topic) => topic.href.replace(/\/$/, "") === currentHref.replace(/\/$/, ""));
  const sectionLabel = currentTopic?.tag || m.shared.guides;
  return <div className="article-page page-grid">
    <div className="art-main">
      <nav className="crumb" aria-label={m.shared.breadcrumb}><Link href={L("/")}>{m.shared.home}</Link><ChevronRight size={14} aria-hidden="true" /><Link href={L(currentTopic ? "/guides/category/" + currentTopic.group + "/" : "/guides/")}>{sectionLabel}</Link><ChevronRight size={14} aria-hidden="true" /><span>{title}</span></nav>
      <h1>{title}</h1>
      <p className="art-lead">{description}</p>
      <div className="art-meta"><span><Calendar size={16} aria-hidden="true" />{updated || date}</span>{readingMinutes ? <span><Clock size={16} aria-hidden="true" />{readingMinutes} {m.shared.minRead}</span> : null}<span><User size={16} aria-hidden="true" />{m.shared.brand}</span></div>
      {headings.length > 0 && <details className="mobile-toc"><summary>{m.shared.onThisPage}<ChevronDown size={16} aria-hidden="true" /></summary><nav aria-label={m.shared.onThisPage}>{headings.map(heading => <a href={"#" + heading.id} key={heading.id}>{heading.text}</a>)}</nav></details>}
      {quickAnswer && quickAnswer.length > 0 && <div className="quick-answer"><strong><Info size={20} aria-hidden="true" />{m.shared.quickAnswer}</strong>{Array.isArray(quickAnswer) ? <ul>{quickAnswer.map((item, i) => <li key={i}>{inlineBold(item)}</li>)}</ul> : <p>{quickAnswer}</p>}</div>}
      {quickRelated.length > 0 && <nav className="art-quick-links" aria-label={seqText.quickTitle}><span className="art-quick-label">{seqText.quickTitle}</span><div className="art-quick-grid">{quickRelated.map(topic => <Link className="art-quick-item" href={topic.href} key={topic.href}><span>{topic.title}</span><ArrowRight size={14} aria-hidden="true" /></Link>)}</div></nav>}
      {image && <figure className="art-figure"><img className="zoom" src={image} alt={imageAlt || m.shared.articleImageAlt} loading="lazy" decoding="async" /><em>{m.shared.imageCredit}</em></figure>}
      <InArticleAds />
      <article className="prose">{intro && <p>{intro}</p>}{children}</article>
      {headings.length < 4 && <AdSlot ad={ads.native} className="ad-in-article" />}
      {(prev || next) && <nav className={prev && next ? "seq-nav" : "seq-nav seq-nav-one"} aria-label={seqText.nav}>{prev && <Link className="seq-card seq-prev" href={prev.href} rel="prev"><span className="seq-kicker"><ChevronLeft size={16} aria-hidden="true" />{seqText.prev}</span><strong>{prev.title}</strong></Link>}{next && <Link className="seq-card seq-next" href={next.href} rel="next"><span className="seq-kicker">{seqText.next}<ChevronRight size={16} aria-hidden="true" /></span><strong>{next.title}</strong></Link>}</nav>}
      <div className="related"><h2>{m.shared.nextGuides}</h2><div className="related-grid">{related.map((topic: Topic) => <Link className="rel-card" href={topic.href} key={topic.href}><h3>{topic.title}</h3><p>{topic.description}</p><span>{m.shared.read}</span></Link>)}</div></div>
      <div className="more-row"><Link className="btn-blue" href={L("/guides/")}>{m.shared.allGuides}</Link></div>
      {sources.length > 0 && <section className="art-sources"><h2>{m.shared.sources}</h2><p>{m.shared.sourcesNote}</p><ol>{sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="nofollow noopener noreferrer">{source.title}</a><span>{hostOf(source.url)}</span></li>)}</ol></section>}
      <aside className="notice"><p><strong>{m.shared.betaTitle}</strong>{m.shared.betaNotice}</p></aside>
    </div>
    <SiteSidebar />
  </div>;
} // 手机目录默认折叠 + 重点答案下前置3条相关攻略 + 文末顺序上下篇与相关文章上提（不动任何广告位）。
