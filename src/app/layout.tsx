import "./globals.css"; // 在最外层统一加载站点样式。
export default function RootLayout({ children }: { children: React.ReactNode }) { return children; } // 实际语言布局负责唯一的 html 与 body。
