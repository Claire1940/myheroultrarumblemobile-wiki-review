import createNextIntlPlugin from "next-intl/plugin"; // 加载语言路由与翻译插件。
import createMDX from "@next/mdx"; // 让文章文件直接成为 React 组件。
import remarkGfm from "remark-gfm"; // 支持文章里的 Markdown 表格。
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts"); // 指定翻译配置入口。
const withMDX = createMDX({ options: { remarkPlugins: [remarkGfm] } }); // 编译原生 MDX 及表格。
const nextConfig = { output: "standalone", trailingSlash: true, pageExtensions: ["ts", "tsx", "js", "jsx", "mdx"], skipMiddlewareUrlNormalize: true, images: { unoptimized: true }, devIndicators: false }; // 保持默认英文网址正确重写并关闭开发提示。
export default withNextIntl(withMDX(nextConfig)); // 按顺序组合语言与文章支持。
