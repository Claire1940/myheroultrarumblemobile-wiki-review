"use client"; // 搜索框需要键盘快捷键、输入和弹层，全部在浏览器完成。
import Link from "next/link"; // 结果是真实站内链接。
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom"; // 弹层挂到 body，避免被顶栏的定位和模糊效果限制。
import { useRouter } from "next/navigation"; // 回车跳转。
import { useLocale, useMessages } from "next-intl"; // 当前语言和文章清单。
import { Search } from "lucide-react";
import { localePath } from "@/i18n/routing"; // 结果留在当前语言。
import type { HomeGroup, Messages, Topic } from "@/types/messages";

export const SEARCH_OPEN_EVENT = "site-search:open"; // 侧栏搜索框通过这个事件打开同一个弹层。
const RECOMMENDED = 9; // 未输入时推荐的文章数，按编辑顺序取前几篇。
const normalize = (text: string) => text.normalize("NFKC").toLowerCase(); // 全半角和大小写都不影响匹配。

export default function SiteSearch() {
  const m = useMessages() as unknown as Messages;
  const locale = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0); // 键盘选中的结果序号。
  const [shortcut, setShortcut] = useState("Ctrl K"); // 挂载后按系统改成 ⌘K。
  const input = useRef<HTMLInputElement>(null);
  const previous = useRef<HTMLElement | null>(null); // 关闭后把焦点还给打开前的元素。
  const articles = useMemo(() => m.home.topics.filter((topic: Topic) => topic.article), [m]);
  const groupName = (id: string) => m.home.groups.find((group: HomeGroup) => group.id === id)?.overline;
  const results = useMemo(() => {
    const tokens = normalize(query).split(/\s+/).filter(Boolean);
    if (!tokens.length) return articles.slice(0, RECOMMENDED);
    const score = (topic: Topic) => { const title = normalize(topic.title); const rest = normalize(topic.tag + " " + topic.description); if (!tokens.every(token => title.includes(token) || rest.includes(token))) return 0; return tokens.reduce((sum, token) => sum + (title.includes(token) ? 3 : 1), 0) + (title.startsWith(tokens[0]) ? 1 : 0); }; // 标题命中优先于简介。
    return articles.map((topic: Topic) => ({ topic, value: score(topic) })).filter(item => item.value > 0).sort((a, b) => b.value - a.value).map(item => item.topic);
  }, [articles, query]);
  const close = () => { setOpen(false); setQuery(""); setActive(0); };
  useEffect(() => {
    if (/mac|iphone|ipad/i.test(navigator.platform)) setShortcut("⌘K");
    const toggle = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setOpen(current => { if (!current) previous.current = document.activeElement as HTMLElement; return !current; }); setQuery(""); setActive(0); } };
    const openWith = (event: Event) => { previous.current = document.activeElement as HTMLElement; setQuery(String((event as CustomEvent).detail ?? "")); setActive(0); setOpen(true); };
    document.addEventListener("keydown", toggle);
    window.addEventListener(SEARCH_OPEN_EVENT, openWith);
    return () => { document.removeEventListener("keydown", toggle); window.removeEventListener(SEARCH_OPEN_EVENT, openWith); };
  }, []);
  useEffect(() => { // 打开时锁定背景滚动并聚焦输入框，关闭时还原。
    if (!open) return;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    input.current?.focus();
    return () => { document.documentElement.style.overflow = overflow; previous.current?.focus(); };
  }, [open]);
  useEffect(() => { if (open) document.getElementById("site-search-option-" + active)?.scrollIntoView({ block: "nearest" }); }, [active, open]);
  const onKey = (event: ReactKeyboardEvent) => {
    if (event.key === "Escape") { event.preventDefault(); close(); }
    else if (event.key === "Tab") { event.preventDefault(); input.current?.focus(); }
    else if (event.key === "ArrowDown" && results.length) { event.preventDefault(); setActive((active + 1) % results.length); }
    else if (event.key === "ArrowUp" && results.length) { event.preventDefault(); setActive((active - 1 + results.length) % results.length); }
    else if (event.key === "Enter" && results[active]) { event.preventDefault(); const href = localePath(locale, results[active].href); close(); router.push(href); }
  };
  return <>
    <button type="button" className="site-search-btn" aria-label={m.shared.searchLabel} aria-haspopup="dialog" onClick={() => { previous.current = document.activeElement as HTMLElement; setOpen(true); }}><Search size={16} aria-hidden="true" /><span className="site-search-text">{m.shared.searchLabel}</span><kbd className="site-search-kbd">{shortcut}</kbd></button>
    {open && createPortal(<div className="site-search-overlay" onMouseDown={event => { if (event.target === event.currentTarget) close(); }}><div className="site-search-panel" role="dialog" aria-modal="true" aria-label={m.shared.searchLabel} onKeyDown={onKey}>
      <div className="site-search-head"><Search size={18} aria-hidden="true" /><input ref={input} type="text" role="combobox" aria-expanded="true" aria-controls="site-search-list" aria-activedescendant={results[active] ? "site-search-option-" + active : undefined} aria-label={m.shared.searchLabel} autoComplete="off" spellCheck={false} placeholder={m.shared.searchPlaceholder} value={query} onChange={event => { setQuery(event.target.value); setActive(0); }} /><button type="button" className="site-search-esc" aria-label={m.shared.searchClose} onClick={close}>Esc</button></div>
      <div className="site-search-list" id="site-search-list" role="listbox" aria-label={m.shared.searchLabel}>{results.map((topic: Topic, index: number) => { const group = groupName(topic.group); return <Link className="site-search-item" id={"site-search-option-" + index} role="option" aria-selected={index === active} data-active={index === active} href={localePath(locale, topic.href)} onMouseEnter={() => setActive(index)} onClick={close} key={topic.href}><span className="site-search-item-text"><strong>{topic.title}</strong><small>{group && group !== topic.tag ? topic.tag + " · " + group : topic.tag}</small></span><span className="site-search-type">{m.shared.guides}</span></Link>; })}{results.length === 0 && <p className="site-search-empty">{m.shared.searchEmpty}</p>}</div>
    </div></div>, document.body)}
  </>;
}
