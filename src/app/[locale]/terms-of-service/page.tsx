import LegalPage, { legalPages } from "@/components/legal-page"; // 复用同一份英文法律文案，避免不同入口内容分叉。
import { setRequestLocale } from "next-intl/server"; // 设置本页语言，让页面在构建时静态生成（否则 Cloudflare 上按请求渲染、拿不到 SITE_PREVIEW 而输出 noindex）。
import { pageMetadata } from "@/lib/seo"; // 为本页提供独立标题、说明与绝对规范网址。
import { site } from "@/lib/site-config"; // 标题里的站名统一引用站点品牌，避免写死旧站名。
const page = legalPages["terms-of-service"]; // 选择当前物理页面对应的英文内容。
export const metadata = pageMetadata(page.title + " | " + site.brand, page.description, "/terms-of-service/"); // 规范网址与站点尾斜杠策略保持一致。
export default async function TermsOfServicePage({ params }: { params: Promise<{ locale: string }> }) { const { locale } = await params; setRequestLocale(locale); return <LegalPage slug="terms-of-service" />; } // 由真实 App Router 文件呈现法律页面。
