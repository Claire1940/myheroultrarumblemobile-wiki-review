import { getRequestConfig } from "next-intl/server"; // 在服务器根据请求选择对应界面文案。
import { hasLocale } from "next-intl"; // 验证语言是否属于已配置的四种。
import { routing } from "./routing"; // 沿用同一个路由真源。
import en from "@/locales/en.json"; // 英语界面和现有英文内容数据。
import es from "@/locales/es.json"; // 西语导航和明确标注英语内容的消息。
import fr from "@/locales/fr.json"; // 法语导航和界面消息。
import ja from "@/locales/ja.json"; // 日语导航和界面消息。
const catalogs = { en, es, fr, ja }; // 显式绑定四语消息，不把西语、法语或日语请求暗中回退成英语目录。
export default getRequestConfig(async ({ requestLocale }) => { const requested = await requestLocale; const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale; return { locale, messages: catalogs[locale] }; }); // 无语言时默认英语；有效语言始终读取自己的界面消息。
