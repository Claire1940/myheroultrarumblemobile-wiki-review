"use client"; // 兑换码复制按钮需要浏览器剪贴板。
import Link from "next/link"; // 模块标题的站内链接。
import { Fragment, useState } from "react"; // 记录刚复制的兑换码。
import { Check, ChevronDown, ChevronRight, Copy } from "lucide-react"; // 统一使用 lucide 图标，不用 emoji。
import type { AboutGame, ExploreHighlight, ExploreModule, HomeFaq, HomeStart, ExploreTable } from "@/types/messages"; // 模块数据结构。

const gridClass = (count: number) => count === 2 ? "grid-2" : count % 3 === 0 ? "grid-3" : count === 1 ? "grid-1" : "grid-2"; // 列数跟随条目数，避免留空洞。

export function homeHref(href: string | undefined, L: (path: string) => string): string | undefined { // 只有合法的非空链接才成为可点击入口。
  const value = href?.trim(); // 去掉内容配置意外输入的首尾空白。
  if (!value || value === "#") return undefined; // 没有目标时保持普通文字，避免空链接。
  if (value.startsWith("#")) return value; // 同页锚点不加语言前缀。
  if (value.startsWith("/") && !value.startsWith("//")) return L(value); // 站内路径沿用当前语言，路径中的锚点原样保留。
  return /^https?:\/\//i.test(value) ? value : undefined; // 允许明确网页来源，拒绝脚本协议及其它无效目标。
} // 链接解析不会改动全站路由规则。

function HighlightLink({ item, text, L }: { item: ExploreHighlight; text: string; L: (path: string) => string }) { // 只链接一段文字，不把按钮或其它链接套在锚点里。
  const href = homeHref(item.href, L); // 旧预览行没有href时得到undefined。
  return href ? <Link className="preview-link" href={href}>{text}</Link> : <>{text}</>; // 无链接时保留旧版纯文字输出。
} // 四种旧预览复用同一安全解析。

export function StartCards({ start, L = path => path }: { start: HomeStart; L?: (path: string) => string }) { // 新手路线保留原props，新增可选语言链接解析。
  return <div><p className="eyebrow">{start.eyebrow}</p><h2 className="home-h2">{start.title}</h2><ol className="journey-grid">{start.cards.map(card => { const href = homeHref(card.href, L); return <li className="journey-card" key={card.number}><span className="num-dot" aria-hidden="true">{card.number}</span><h3>{href ? <Link className="preview-link" href={href}>{card.title}</Link> : card.title}</h3><p>{card.description}</p></li>; })}</ol></div>; // 没有href的旧四张卡不变；有效标题链接直接到答案。
} // 不再假设每张卡都必须有文章。

export function AnswerTable({ table, fallbackHeading, L }: { table: ExploreTable; fallbackHeading: string; L: (path: string) => string }) { // 在Explore内部展示少量多字段答案，不创建独立实体系统。
  if (!table.columns?.length || !table.rows?.length) return null; // 空列或空行整张表隐藏，由模块回退到旧预览。
  return <div className="answer-table-wrap" role="region" aria-label={table.caption || fallbackHeading} tabIndex={0}><table className="answer-table">{table.caption && <caption>{table.caption}</caption>}<thead><tr><th scope="col">{table.labelHeading || fallbackHeading}</th>{table.columns.map(column => <th scope="col" key={column.key}>{column.label}</th>)}</tr></thead><tbody>{table.rows.map((row, index) => { const href = homeHref(row.href, L); return <tr key={row.label + index}><th scope="row">{href ? <Link className="preview-link" href={href}>{row.label}</Link> : row.label}</th>{table.columns.map(column => <td key={column.key}>{row.values?.[column.key] || "—"}</td>)}</tr>; })}</tbody></table></div>; // 列标题与行标题保持语义，缺值显示破折号，窄屏仅表内可滚动。
} // 行链接与单元格文字不嵌套交互控件。

export function AboutGameSection({ about, href }: { about: AboutGame; href: string }) { // 游戏介绍和数据卡片。
  return <section className="about-card"><div><h2 className="home-h2">{about.title}</h2>{about.paragraphs.map(text => <p className="about-text" key={text}>{text}</p>)}<Link className="btn btn-invert" href={href}>{about.cta}</Link></div><dl className="about-stats">{about.stats.map(stat => <div className="about-stat" key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}</dl></section>;
}

function CodeItems({ items, copyLabel, copiedLabel, L }: { items: ExploreHighlight[]; copyLabel: string; copiedLabel: string; L: (path: string) => string }) { // 兑换码：码 + 奖励 + 状态，可一键复制。
  const [copied, setCopied] = useState<string | null>(null); // 只标记最近复制的那一个码。
  const copy = async (code: string) => { try { await navigator.clipboard.writeText(code); setCopied(code); window.setTimeout(() => setCopied(current => current === code ? null : current), 1600); } catch { setCopied(null); } }; // 剪贴板不可用时静默失败。
  return <ul className={"mod-grid " + gridClass(items.length)}>{items.map(item => <li className="mod-item mod-code" key={item.label}><code>{item.label}</code>{item.badge && <span className={/expired/i.test(item.badge) ? "tag tag-plain" : "tag"}>{item.badge}</span>}<span className="mod-detail"><HighlightLink item={item} text={item.detail} L={L} /></span><button type="button" className="copy-btn" onClick={() => copy(item.label)} aria-label={(copied === item.label ? copiedLabel : copyLabel) + ": " + item.label}>{copied === item.label ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}<span>{copied === item.label ? copiedLabel : copyLabel}</span></button></li>)}</ul>;
}

function StepItems({ items, L }: { items: ExploreHighlight[]; L: (path: string) => string }) { // 步骤：编号圆点 + 说明，两列排布。
  return <ol className="mod-steps">{items.map(item => <li key={item.label + item.detail}><span className="num-dot num-dot-sm" aria-hidden="true">{item.label}</span><span><HighlightLink item={item} text={item.detail} L={L} /></span></li>)}</ol>;
}

function TierItems({ items, L }: { items: ExploreHighlight[]; L: (path: string) => string }) { // 等级表：同一等级的条目归到一格。
  const tiers = [...new Set(items.map(item => item.label))]; // 等级顺序按数据出现顺序。
  return <ul className={"mod-grid " + gridClass(tiers.length)}>{tiers.map(tier => <li className="mod-item" key={tier}><span className="mod-label">{tier}</span><span className="mod-detail">{items.filter(item => item.label === tier).map((item, index) => <Fragment key={item.detail + index}>{index > 0 && ", "}<HighlightLink item={item} text={item.detail} L={L} /></Fragment>)}</span></li>)}</ul>;
}

function CardItems({ items, L }: { items: ExploreHighlight[]; L: (path: string) => string }) { // 小卡片：短标题 + 说明。
  return <ul className={"mod-grid " + gridClass(items.length)}>{items.map(item => <li className="mod-item" key={item.label + item.detail}><span className="mod-label"><HighlightLink item={item} text={item.label} L={L} /></span><span className="mod-detail">{item.detail}</span></li>)}</ul>;
}

export function ModuleCard({ module, readLabel, copyLabel, copiedLabel, L }: { module: ExploreModule; readLabel: string; copyLabel: string; copiedLabel: string; L: (path: string) => string }) { // 单个内容模块：表头 + 预览 + 可选链接。模块名用 H2（2026-11-14 用户批准，学竞对每个主题一个 H2，lint R60）。
  const preview = module.displayType === "code-cards" ? <CodeItems items={module.highlights} copyLabel={copyLabel} copiedLabel={copiedLabel} L={L} /> : module.displayType === "step-by-step" ? <StepItems items={module.highlights} L={L} /> : module.displayType === "tier-grid" ? <TierItems items={module.highlights} L={L} /> : <CardItems items={module.highlights} L={L} />; // 四种数据类型对应不同呈现。
  const href = homeHref(module.href, L); // 模块入口也统一解析，兼容同页锚点与省略href。
  const hasTable = Boolean(module.table?.columns?.length && module.table?.rows?.length); // 只有非空表才替换旧highlights预览。
  return <div className="mod-card" id={"module-" + module.order}><div className="mod-head"><h2>{href ? <Link className="preview-link" href={href}>{module.name}</Link> : module.name}</h2><p>{module.description}</p></div><div className="mod-body">{hasTable && module.table ? <AnswerTable table={module.table} fallbackHeading={module.name} L={L} /> : preview}{href && <Link className="mod-more" href={href}>{readLabel}<ChevronRight size={16} aria-hidden="true" /></Link>}</div></div>;
}

export function FaqAccordion({ faq }: { faq: HomeFaq }) { // 问答手风琴：原生 details，键盘和读屏可用，答案保留在页面源码中。
  return <section><h2 className="home-h2">{faq.title}</h2><p className="home-lead">{faq.description}</p><div className="faq-list">{faq.items.map(item => <details className="faq-row" key={item.question}><summary><span>{item.question}</span><ChevronDown size={16} aria-hidden="true" /></summary><p>{item.answer}</p></details>)}</div></section>;
}
