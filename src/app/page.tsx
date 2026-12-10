import { redirect } from "next/navigation"; // 给中间件未运行的情况提供入口。
export default function RootPage() { redirect("/en"); } // 正常请求已由语言中间件重写，此处仅为兜底。
