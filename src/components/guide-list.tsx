import Link from "next/link"; // 卡片指向真实文章。
import type { ReactNode } from "react";
import { Calendar, MapPin, Sparkles, User } from "lucide-react"; // 列表页卡片图标。
import type { Messages } from "@/types/messages"; // 共享文案类型。
import { site } from "@/lib/site-config"; // 从标题里去掉当前游戏名。

export type GuideEntry = { href: string; title: string; description: string; tag: string; date: string }; // 列表卡片需要的字段。
const gamePrefix = new RegExp("^" + site.gameName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*", "i"); // 标题开头的游戏名不重复显示。
export const shortTitle = (title: string) => { const [head, tail] = title.replace(/\([^)]*\)/g, "").split(/[:：]/).map(part => part.trim()); return head.replace(gamePrefix, "") || tail || head; }; // 缩略图和标题背景使用的短标题。
const thumbHue = (text: string) => [...text].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 5; // 同一篇文章始终使用同一底色。

export function GuideCard({ entry, large = false, brand }: { entry: GuideEntry; large?: boolean; brand: string }) { // 文章卡片：渐变缩略图、分类标签、标题和简介。
  return <Link className={large ? "guide-card guide-card-lg" : "guide-card"} href={entry.href}><div className="guide-thumb"><div className="guide-thumb-in" data-hue={thumbHue(entry.title)} aria-hidden="true">{shortTitle(entry.title)}</div></div><div className="guide-body"><span className="guide-tag">{entry.tag}</span><h3>{entry.title}</h3><p>{entry.description}</p>{large && <div className="guide-meta"><span><Calendar size={14} aria-hidden="true" />{entry.date}</span><span><User size={14} aria-hidden="true" />{brand}</span></div>}</div></Link>;
}

export function GuideListShell({ m, badge, title, lead, about, children }: { m: Messages; badge: string; title: string; lead: string; about: string; children: ReactNode }) { // 列表页外壳：头部、两张说明卡和文章区。
  const reasons = [{ title: m.ui.whyOneTitle, body: m.ui.whyOneBody }, { title: m.ui.whyTwoTitle, body: m.ui.whyTwoBody }, { title: m.ui.whyThreeTitle, body: m.ui.whyThreeBody }];
  return <div className="list-page">
    <section className="list-hero"><div className="list-hero-in"><div className="list-badge">{badge}</div><h1>{title}</h1><p>{lead}</p></div></section>
    <section className="list-sec"><div className="intro-grid">
      <div className="intro-card"><div className="intro-head"><span className="intro-icon" aria-hidden="true"><Sparkles size={20} /></span><h2>{m.ui.aboutSection}</h2></div><p>{about}</p></div>
      <div className="intro-card"><div className="intro-head"><span className="intro-icon intro-icon-ok" aria-hidden="true"><MapPin size={20} /></span><h2>{m.ui.whyTitle}</h2></div><ol className="why">{reasons.map((reason, index) => <li key={reason.title}><span className="why-num" aria-hidden="true">{index + 1}</span><div><h3>{reason.title}</h3><p>{reason.body}</p></div></li>)}</ol></div>
    </div></section>
    {children}
  </div>;
}
