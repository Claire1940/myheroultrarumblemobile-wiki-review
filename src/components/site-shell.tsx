import SiteNav from "./nav-groups";
import Link from "next/link";
import { getLocale, getMessages } from "next-intl/server";
import { localePath } from "@/i18n/routing";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site-config"; // 页脚社群链接来自统一的站点配置。
import type { Messages } from "@/types/messages";

export async function SiteHeader() {
  const m = await getMessages() as unknown as Messages;
  return <><a className="skip" href="#main">{m.shared.skip}</a><SiteNav groups={m.nav.groups} /></>;
}
export async function SiteFooter() {
  const m = await getMessages() as unknown as Messages;
  const locale = await getLocale();
  return <footer className="foot"><div className="foot-in">
    <div className="foot-card"><strong>{site.shortName}</strong><p>{m.ui.footerTagline.replace("{game}", site.gameName)}</p><a href={site.officialUrl} target="_blank" rel="noopener noreferrer">{m.ui.ctaForums}<ArrowUpRight size={14} aria-hidden="true" /></a></div>
    <p className="foot-fan">{m.shared.ribbon}</p>
    <div className="foot-grid">
      <div className="foot-about"><h3>{m.shared.brand}</h3><p>{m.shared.disclaimer}</p></div>
      <div><h4>{m.ui.footerCommunity}</h4><ul>{site.socialLinks.map(social => <li key={social.url}><a href={social.url} target="_blank" rel="noopener noreferrer">{social.label}</a></li>)}<li><a href={m.shared.imageSourceUrl} target="_blank" rel="noopener noreferrer">{m.shared.imageSourceName}</a></li></ul></div>
      <div><h4>{m.ui.footerLegal}</h4><ul><li><Link href={localePath(locale, "/guides/")}>{m.shared.allGuidesLabel}</Link></li><li><Link href="/about/">{m.shared.about}</Link></li><li><Link href="/contact/">{m.shared.contact}</Link></li><li><Link href="/privacy-policy/">{m.shared.privacy}</Link></li><li><Link href="/terms-of-service/">{m.shared.terms}</Link></li><li><Link href="/copyright/">{m.shared.copyright}</Link></li></ul></div>
    </div>
    <p className="foot-small">{m.shared.footerNote}</p>
  </div></footer>;
}
