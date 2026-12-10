import createMiddleware from "next-intl/middleware"; // 复用官方语言路由中间件。
import { routing } from "./i18n/routing"; // 导入默认英文与前缀规则。
export default createMiddleware(routing); // 将无前缀英文网址内部映射到英文页面。
export const config = { matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"] }; // 排除接口、框架资源与带扩展名的静态文件。
