"use client"; // 下拉菜单、主题切换和移动端菜单都需要浏览器交互。
import { useEffect, useRef, useState } from "react"; // 记录展开状态，并在点击外部时收起。
import { usePathname } from "next/navigation"; // 读取当前地址以标记活动菜单和切换语言。
import { useLocale, useMessages } from "next-intl"; // 当前语言和文案。
import { BookOpen, Check, ChevronDown, ChevronRight, Globe, Megaphone, Menu, MessagesSquare, Moon, Package, Settings, Skull, Star, Sun, Users, X, type LucideIcon } from "lucide-react"; // 导航统一使用 lucide 图标。
import { routing, localePath } from "@/i18n/routing"; // 语言清单和前缀规则。
import SiteSearch from "./site-search"; // 顶栏站内搜索。
import { site } from "@/lib/site-config"; // 品牌字母和短名称跟随站点配置。
import type { Messages, NavGroup } from "@/types/messages"; // 导航数据结构。

const initials = site.gameName.split(/\s+/).map(word => word.charAt(0)).join("").slice(0, 3).toUpperCase(); // 手机顶栏的缩写，由站点 gameName 动态生成。
const CROWDED_GROUPS = 5; // 分类超过这个数时顶栏收紧排布。
const MENU_LIMIT = 5; // 下拉只列前五篇，其余由底部入口进入分类页。
const LANG_MENU = -1; // 语言菜单使用独立的展开编号。
const groupIcons: LucideIcon[] = [BookOpen, Megaphone, Users, Package, Skull, Settings, MessagesSquare, Star]; // 分类图标按顺序取用，新站分类名不用登记。
const plain = (href: string) => href.replace(/^\/(?:en|es|fr|ja)(?=\/|$)/, "").replace(/\/$/, ""); // 比较时去掉语言前缀和结尾斜杠。

function ThemeToggle({ dark, label, onToggle }: { dark: boolean; label: string; onToggle: () => void }) { // 桌面端和移动端共用的主题按钮。
  return <button type="button" className="tool-btn" aria-label={label} title={label} onClick={onToggle}>{dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}</button>;
}

export default function SiteNav({ groups }: { groups: NavGroup[] }) {
  const pathname = plain(usePathname());
  const locale = useLocale();
  const m = useMessages() as unknown as Messages;
  const L = (path: string) => localePath(locale, path);
  const [open, setOpen] = useState<number | null>(null); // 同一时刻只展开一个菜单。
  const [mobile, setMobile] = useState(false); // 移动端菜单开关。
  const [mobileGroup, setMobileGroup] = useState<number | null>(null); // 移动端展开的分类。
  const [dark, setDark] = useState(true); // 默认暗色，挂载后与页面实际主题同步。
  const root = useRef<HTMLElement>(null);
  useEffect(() => { setDark(!document.documentElement.classList.contains("light")); }, []); // 主题已由 head 内脚本提前应用。
  useEffect(() => {
    const outside = (event: MouseEvent) => { if (!root.current?.contains(event.target as Node)) { setOpen(null); setMobile(false); } };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(null); setMobile(false); } };
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", outside); document.removeEventListener("keydown", escape); };
  }, []);
  const toggleTheme = () => {
    const next = !dark;
    const html = document.documentElement;
    html.classList.toggle("dark", next);
    html.classList.toggle("light", !next);
    setDark(next);
    try { localStorage.setItem("theme", next ? "dark" : "light"); } catch { /* 隐私模式存不下时只影响本页 */ }
  };
  const activeGroup = groups.findIndex(group => plain(group.href) === pathname || group.links.some(link => plain(link.href) === pathname)); // 分类页或其文章打开时高亮该分类。
  const switchTarget = (candidate: string) => pathname === "" || pathname.startsWith("/guides") ? localePath(candidate, pathname + "/") : localePath(candidate, "/"); // 指南四语齐全时切到同页，其他页面回到该语言首页。
  const themeLabel = dark ? m.ui.lightMode : m.ui.darkMode;
  const brandLabel = site.shortName + " Wiki"; // 单行显示和无障碍名称共用完整品牌，省略时仍能读到全名。
  const langMenu = <div className="nav-item" data-open={open === LANG_MENU}><button type="button" className="tool-btn" aria-label={m.language.label} aria-expanded={open === LANG_MENU} aria-controls="nav-languages" onClick={() => setOpen(open === LANG_MENU ? null : LANG_MENU)}><Globe size={16} aria-hidden="true" /><span className="nav-item-lang-label">{(m.language.names as Record<string, string>)[locale]}</span><ChevronDown className="chev" size={12} aria-hidden="true" /></button><div className="lang-menu" id="nav-languages">{routing.locales.map(candidate => <a key={candidate} href={switchTarget(candidate)} hrefLang={candidate} lang={candidate} aria-current={locale === candidate ? "true" : undefined}><span>{m.language.names[candidate]}</span>{locale === candidate && <Check size={16} aria-hidden="true" />}</a>)}</div></div>;
  return <nav className="site-nav" aria-label={m.shared.mainNavigation} ref={root}><div className="nav-in">
    <div className="nav-row" data-crowded={groups.length > CROWDED_GROUPS}>
      <a className="brand" href={L("/")} title={brandLabel} aria-label={brandLabel}><span className="brand-mark" aria-hidden="true">{site.gameName.charAt(0).toUpperCase()}</span><span className="brand-full">{brandLabel}</span><span className="brand-mini">{initials}</span></a> {/* 完整名保持单行；小屏沿用原缩写，title与可访问名称仍保留全名。 */}
      <div className="nav-desktop">{groups.map((group, index) => { const Icon = groupIcons[index % groupIcons.length]; return <div className="nav-item" data-open={open === index} data-active={index === activeGroup} key={group.href}><button type="button" className="nav-btn" aria-expanded={open === index} aria-controls={"nav-group-" + index} onClick={() => setOpen(open === index ? null : index)}><Icon size={16} aria-hidden="true" /><span>{group.label}</span><ChevronDown className="chev" size={12} aria-hidden="true" /></button><div className="nav-menu" id={"nav-group-" + index}>{group.links.slice(0, MENU_LIMIT).map(link => <a className="nav-link" href={L(link.href)} hrefLang={locale} key={link.href}><ChevronRight size={12} aria-hidden="true" /><span>{link.label}</span></a>)}<a className="nav-more" href={L(group.href)} hrefLang={locale}>{m.ui.readMore}</a></div></div>; })}</div>
      <div className="nav-tools"><SiteSearch /><ThemeToggle dark={dark} label={themeLabel} onToggle={toggleTheme} />{langMenu}<button type="button" className="nav-burger" aria-label={mobile ? m.ui.closeMenu : m.ui.openMenu} aria-expanded={mobile} onClick={() => setMobile(!mobile)}>{mobile ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}</button></div>
    </div>
    {locale !== "en" && m.language.notice && <p className="lang-notice" role="status">{m.language.notice}</p>}
    {mobile && <div className="nav-mobile">{groups.map((group, index) => { const Icon = groupIcons[index % groupIcons.length]; return <div className="m-group" data-open={mobileGroup === index} key={group.href}><button type="button" aria-expanded={mobileGroup === index} onClick={() => setMobileGroup(mobileGroup === index ? null : index)}><Icon size={20} aria-hidden="true" /><span>{group.label}</span><ChevronDown className="chev" size={16} aria-hidden="true" /></button>{mobileGroup === index && <div className="m-links" id={"m-nav-group-" + index}>{group.links.slice(0, MENU_LIMIT).map(link => <a href={L(link.href)} hrefLang={locale} key={link.href}>{link.label}</a>)}<a className="m-all" href={L(group.href)} hrefLang={locale}>{m.ui.readMore}</a></div>}</div>; })}</div>}
  </div></nav>;
}
