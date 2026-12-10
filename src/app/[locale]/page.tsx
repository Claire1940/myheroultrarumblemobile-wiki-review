import { setRequestLocale, getMessages } from "next-intl/server"; // 让首页服务器读取对应语言文案。
import { pageMetadata, alternatesFor, siteUrl } from "@/lib/seo"; // 为首页生成独立分享、规范网址与语言互链。
import { routing, localePath } from "@/i18n/routing"; // 每种语言首页的规范网址是它自己的地址。
import { site } from "@/lib/site-config"; // WebSite / VideoGame / VideoObject 结构化数据使用统一站点资料。
import HomePageClient from "./HomePageClient"; // 将首页交互和呈现交给客户端组件。
import type { Messages } from "@/types/messages"; // 使用文案文件的准确类型。
type HomeProps = { params: Promise<{ locale: string }> }; // Next 15 的路由参数需要异步读取。
export async function generateMetadata({ params }: HomeProps) { const { locale } = await params; const m = await getMessages() as unknown as Messages; return pageMetadata(m.home.metaTitle, m.home.metaDescription, localePath(locale, "/"), undefined, alternatesFor("/", routing.locales)); } // 四语首页各自规范，并互相标注语言版本。
export default async function HomePage({ params }: HomeProps) { // 首页结构化数据：WebSite + VideoGame（+ 有上传日期时 VideoObject），2026-11-14 用户批准，lint R60。
  const { locale } = await params; setRequestLocale(locale); // 静态生成每种语言首页。
  if (!siteUrl) return <HomePageClient />; // 没有正式域名时不输出无绝对网址的结构化数据。
  const m = await getMessages() as unknown as Messages; // 读取本语言文案，描述用本语言。
  const home = siteUrl + localePath(locale, "/"); // 本语言首页绝对地址。
  const video = { ...site.communityVideo, ...(m.home.video ?? {}) }; // 和首页视频组件同一份资料。
  const org = (name: string) => name ? { "@type": "Organization", name } : undefined; // 空名字不输出。
  const graph: Record<string, unknown>[] = [{ "@type": "WebSite", "@id": home + "#website", name: site.brand, url: home, inLanguage: locale }]; // 原有 WebSite 保留。
  graph.push({ "@type": "VideoGame", "@id": home + "#game", name: site.gameName, url: home, description: m.home.aboutGame?.paragraphs?.[0] || m.home.metaDescription, image: siteUrl + "/images/hero.webp", genre: site.genre || undefined, gamePlatform: site.platforms.length ? site.platforms : undefined, author: org(site.developer), publisher: org(site.publisher), sameAs: /^https?:\/\//.test(site.officialUrl) && !site.officialUrl.includes("example.com") ? site.officialUrl : undefined }); // 告诉谷歌这个站讲的是哪款游戏。
  if (/^[A-Za-z0-9_-]{11}$/.test(video.id) && /^\d{4}-\d{2}-\d{2}$/.test(site.communityVideo.uploadDate)) graph.push({ "@type": "VideoObject", "@id": home + "#trailer", name: video.playerTitle, description: video.scope, thumbnailUrl: siteUrl + "/images/video-cover.webp", uploadDate: site.communityVideo.uploadDate, embedUrl: "https://www.youtube.com/embed/" + video.id, contentUrl: "https://www.youtube.com/watch?v=" + video.id }); // 谷歌要求 uploadDate，没有真实日期就不输出。
  const ld = { "@context": "https://schema.org", "@graph": graph }; // 一个脚本里放全部实体。
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /><HomePageClient /></>; // 客户端首页不变。
}
