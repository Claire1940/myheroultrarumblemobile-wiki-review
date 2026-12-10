export function normalizeAdsenseClient(value) { // 将后台发布商ID或广告客户端ID统一为脚本需要的ca-pub形式。
  const raw = typeof value === "string" ? value.trim() : ""; // 缺值或非文本输入保持关闭，不输出配置原值。
  const publisher = raw.replace(/^ca-/, ""); // ads.txt使用pub形式，脚本使用ca-pub形式，两者必须来自同一个输入。
  return /^pub-[0-9]{16}$/.test(publisher) && publisher !== "pub-0000000000000000" ? `ca-${publisher}` : ""; // 只接受合法的十六位发布商编号，拒绝常见占位值。
} // 统一规范化规则供站点和正式构建共用。
