// 站点唯一配置：新站只改这里（以及各语言 JSON 的 shared.brand）。法律页、清单描述、结构化数据都从这里读取。
export const site = {
  gameName: "MY HERO ULTRA RUMBLE Mobile", // 游戏全名（与 00基础信息.md 一致）。法律页、清单描述等处自动引用。
  brand: "MY HERO ULTRA RUMBLE Mobile Wiki", // 站点品牌名 = 游戏全名 + " Wiki"，与 en.json 的 shared.brand 保持一致，用于 og:siteName 等分享元数据。
  shortName: "MY HERO U.R.", // 手机主屏幕图标下的短名称（PWA short_name），≤ 15 字符。
  description: "MY HERO ULTRA RUMBLE Mobile wiki with beginner guides, tier lists, codes and walkthroughs for the 24-player anime battle royale.", // PWA 清单描述。
  developer: "Byking", // 开发商，法律页“非官方声明”引用。
  publisher: "Bandai Namco Entertainment", // 发行商；与开发商相同时填同一个名字。
  genre: "Anime Battle Royale", // 游戏类型（英文，如 "Survival crafting"），首页 VideoGame 结构化数据用；不确定就留空。
  platforms: ["Android", "iOS"] as string[], // 已核实的平台（英文，如 ["PC", "PlayStation 5"]），首页 VideoGame 结构化数据用；未确认的不写。
  themeColor: "#f97015", // 浏览器地址栏/PWA 主题色，与 globals.css 的 --nav-theme 一致（24 95% 53%）。
  backgroundColor: "#05070a", // PWA 启动底色，与 globals.css 的 --background 一致。
  reviewedDate: "2026-12-01", // 本次内容核对日期（法律页显示的更新日期）。
  operator: "beixiao", // 运营者署名，关于页、联系页显示（用户 2026-11-13 定）。
  contactEmail: "", // 留空 = 自动用 contact@<站点域名>（从 NEXT_PUBLIC_SITE_URL 推出，去掉 www.）；只有特殊情况才手填。
  officialUrl: "https://mhaur.bn-ent.net/mobile/en/", // 官方游戏页面。
  supportUrl: "https://bnfaq.channel.or.jp/title/3389", // 官方支持页；没有时填官方商店页。
  // 只列出已核实的官方入口；未确认的 Discord / Reddit / X 不填写推测链接。
  socialLinks: [
    { label: "Official site", url: "https://mhaur.bn-ent.net/mobile/en/" },
    { label: "X", url: "https://x.com/MyHeroUR_mb" },
    { label: "YouTube", url: "https://www.youtube.com/@bne-mobilegames" },
  ],
  communityVideo: { // 首页视频资料集中配置；id 不是 11 位有效 YouTube ID 时整个视频区不显示。
    id: "uiFesJDEC9k", // 官方预告片的 YouTube ID（用 oembed 核实频道 author_name 后再填）。
    uploadDate: "", // 视频上传日期 YYYY-MM-DD；只填有据可查的真实日期，空着时首页不输出 VideoObject 结构化数据（谷歌要求必须有）。
    eyebrow: "Official teaser trailer",
    heading: "Watch the MY HERO ULTRA RUMBLE Mobile teaser trailer",
    scope: "This official teaser trailer previews MY HERO ULTRA RUMBLE Mobile. It is promotional footage and does not document every mechanic.",
    playerTitle: "MY HERO ULTRA RUMBLE Mobile official teaser trailer",
    notice: "The trailer plays muted. Turn on sound in the player. The player is provided by YouTube, which processes information under its own privacy policy.",
    sourceUrl: "https://www.youtube.com/watch?v=uiFesJDEC9k", // https://www.youtube.com/watch?v=<id>
    sourceLabel: "Source: official teaser trailer — watch on YouTube",
  },
};
