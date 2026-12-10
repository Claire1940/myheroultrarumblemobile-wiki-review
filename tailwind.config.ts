import type { Config } from "tailwindcss"; // 导入样式配置类型以检查字段。
const config: Config = { content: ["./src/**/*.{ts,tsx,mdx}", "./content/**/*.mdx"], theme: { extend: {} }, plugins: [] }; // 只扫描本项目实际组件与文章。
export default config; // 提供 Tailwind 配置。
