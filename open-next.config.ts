import { defineCloudflareConfig } from "@opennextjs/cloudflare"; // OpenNext 的 Cloudflare 适配配置。
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache"; // 全站页面都在构建时预渲染，直接从静态资源读取缓存，不需要 R2/KV。
export default defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache, enableCacheInterception: true }); // 命中预渲染页面时跳过 Next 服务端渲染。
