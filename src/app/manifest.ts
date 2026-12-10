import type { MetadataRoute } from "next"; // 由 Next 生成 /manifest.webmanifest 并自动在页面里加 <link rel="manifest">。
import { site } from "@/lib/site-config"; // 名称、描述、颜色全部来自站点配置，不再单独维护 public/manifest.json。
export const dynamic = "force-static"; // 构建时生成静态文件。
export default function manifest(): MetadataRoute.Manifest {
  return { name: site.brand, short_name: site.shortName, description: site.description, start_url: "/", display: "standalone", background_color: site.backgroundColor, theme_color: site.themeColor,
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }, { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png", purpose: "maskable" }, { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" }] };
}
