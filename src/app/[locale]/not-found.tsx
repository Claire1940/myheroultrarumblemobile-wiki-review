import Link from "next/link"; // 为不存在的页面提供真实返回入口。
import { getMessages } from "next-intl/server"; // 从共享语言文件读取 404 文案。
import type { Messages } from "@/types/messages"; // 保持消息结构一致。
export default async function NotFound() { const m = await getMessages() as unknown as Messages; return <div className="not-found"><h1>{m.shared.notFoundTitle}</h1><p>{m.shared.notFoundBody}</p><Link className="btn btn-primary" href="/guides/">{m.shared.notFoundLink}</Link></div>; } // 只链接已实现的内容索引。
