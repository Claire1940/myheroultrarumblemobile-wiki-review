import Script from "next/script"; // GA4 与 Clarity 跟踪代码；ID 在构建时由 GitHub Secret 注入。
import { previewMode } from "@/lib/seo"; // 预览/CI 构建不发统计，避免把测试流量算进正式数据。
const ga = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID?.trim(); // 形如 G-XXXXXXX；缺失时不输出 GA。
const clarity = process.env.NEXT_PUBLIC_MICROSOFT_CLARITY_ID?.trim(); // Clarity 项目 ID；缺失时不输出 Clarity。
export default function Analytics() {
  if (previewMode) return null; // 只有正式域名的生产构建才加载统计。
  return <>
    {ga && /^G-[A-Z0-9]+$/.test(ga) && <><Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive"/><Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","${ga}");`}</Script></>}
    {clarity && /^[a-z0-9]+$/.test(clarity) && <Script id="ms-clarity" strategy="afterInteractive">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarity}");`}</Script>}
  </>;
} // ID 格式不对时宁可不输出，也不往页面里写入可疑脚本。
