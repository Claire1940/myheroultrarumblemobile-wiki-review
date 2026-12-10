import { defineRouting } from "next-intl/routing"; // 复用已安装语言框架的统一路由定义。
export const routing = defineRouting({ locales: ["en", "es", "fr", "ja"], defaultLocale: "en", localePrefix: "as-needed", localeDetection: false }); // 明确四语首页；无前缀永远按英语处理，避免语言偏好cookie把英语文章转去不存在的译文。
export type Locale = (typeof routing.locales)[number]; // 文章读取函数仍只能接收这四种准确语言代码。
export function localePath(locale: string, path: string): string { return locale === routing.defaultLocale ? path : "/" + locale + path; } // 与 as-needed 前缀一致：英语无前缀，其余语言加前缀。
