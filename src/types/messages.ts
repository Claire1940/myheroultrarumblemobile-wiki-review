import en from "@/locales/en.json"; // 以唯一英文文件为界面数据的结构来源。
export type NavGroup = { label: string; href: string; allLabel: string; links: { label: string; href: string }[] }; // 导航分组结构写明，en.json 导航清空时类型不会变成 never。
export type JourneyCard = { number: string; title: string; description: string; href?: string }; // 新手路线可选真实链接；旧数据没有href时仍显示说明。
export type HomeStart = { eyebrow: string; title: string; cards: JourneyCard[] }; // 首页"从这里开始"四张卡。
export type AboutGame = { title: string; paragraphs: string[]; stats: { label: string; value: string }[]; cta: string }; // 游戏介绍两段文字加数据卡片。
export type ExploreHighlight = { label: string; detail: string; badge?: string; href?: string }; // 预览行可选深入链接；没有href时保持原来文字显示。
export type ExploreTable = { caption?: string; labelHeading?: string; columns: { key: string; label: string }[]; rows: { label: string; values: Record<string, string>; href?: string }[] }; // 可选紧凑表：列key对应每行values，行名可链接到真实答案。
export type DisplayType = "code-cards" | "step-by-step" | "tier-grid" | "card-list"; // 四种预览渲染方式。
export type ExploreModule = { order: number; name: string; description: string; href?: string; displayType: DisplayType; highlights: ExploreHighlight[]; table?: ExploreTable }; // 可选表有数据时优先展示；省略或空表仍用原highlights。
export type HomeExplore = { eyebrow?: string; title: string; description?: string; copyLabel?: string; copiedLabel?: string; modules: ExploreModule[] }; // 内容模块区标题和模块列表。
export type HomeFaq = { title: string; description: string; items: { question: string; answer: string }[] }; // 首页问答手风琴。
export type HomeGroup = { id: string; overline?: string; heading?: string }; // 首页文章分组定义，避免空数组变成 never[]。
type HomeModules = { journey?: HomeStart; aboutGame?: AboutGame; explore?: HomeExplore; faq?: HomeFaq }; // 四个可选模块：语言文件里没有就不渲染。
export type Messages = Omit<typeof en, "nav" | "home"> & { nav: { groups: NavGroup[] }; home: Omit<typeof en.home, keyof HomeModules | "groups"> & HomeModules & { groups: HomeGroup[] } }; // 组件直接复用结构，避免重复定义文案字段。
export type Topic = { tag: string; title: string; description: string; image: string; alt: string; href: string; article: boolean; id: string; group: string }; // 卡片组件使用首页主题项的类型。
export type ListSection = { id: string; title: string; body: string; notes: string[]; pageTitle: string; metaTitle: string; metaDescription: string }; // 列表页分类定义，避免空数组变成 never[]。
