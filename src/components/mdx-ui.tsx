// 文章可用的 MDX 组件（样式使用本站主题变量）。
// 普通 Markdown 已自动获得同样效果：> **Tip:** 引用 = 提示框，有序列表 = 步骤，“## FAQ” 下的 ### = 问答卡片。
import type { ReactNode } from "react";
import YouTubeEmbed from "./youtube-embed"; // 点击才加载的视频，和首页视频区的隐私做法一致。
export { YouTubeEmbed };
type Kind = "tip" | "note" | "warning";
export function Callout({ children, type = "note", title }: { children: ReactNode; type?: Kind | string; title?: string }) { const kind = type === "tip" || type === "warning" ? type : "note"; return <aside className={"callout callout-" + kind}>{title && <p className="callout-title">{title}</p>}{children}</aside>; } // 提示框：tip 绿、note 琥珀、warning 红。
export function Steps({ children }: { children: ReactNode }) { return <ol className="steps">{children}</ol>; } // 编号圆点步骤列表。
export function Step({ children, title }: { children: ReactNode; title?: string }) { return <li>{title && <strong className="step-title">{title}</strong>}{children}</li>; } // 单个步骤，可带小标题。
export function FAQ({ question, children }: { question: string; children: ReactNode }) { return <div className="faq-card"><h3>{question}</h3>{children}</div>; } // 单条问答卡片。
export function CardGrid({ children }: { children: ReactNode }) { return <div className="card-grid">{children}</div>; } // 两列卡片网格（手机一列）。
export function Card({ children, title }: { children: ReactNode; title?: string }) { return <div className="mdx-card">{title && <p className="mdx-card-title">{title}</p>}{children}</div>; } // 网格里的单张卡片。
export function Checklist({ children }: { children: ReactNode }) { return <ul className="checklist">{children}</ul>; } // 打勾清单。
export function Section({ title, children }: { title: string; children: ReactNode }) { return <section className="mdx-section"><h3>{title}</h3>{children}</section>; } // 带小标题的内容块。
