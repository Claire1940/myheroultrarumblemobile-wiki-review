"use client"; // 正文内广告要等文章渲染后才能定位。
import { useEffect, useState } from "react"; // 记录插入到正文里的广告容器。
import { createPortal } from "react-dom"; // 把广告放进 MDX 正文，不改文章内容。
import AdSlot from "./ad-slot"; // 广告加载和沙箱都由 AdSlot 负责。
import { ads, type AdSlotConfig } from "@/lib/ads";

export function AdBreak() { // 版块之间的广告：桌面 728x90，手机换成 300x250，避免横幅被裁切。
  return <><AdSlot ad={ads.banner728} className="ad-slot-desktop" /><AdSlot ad={ads.banner300} className="ad-slot-mobile" /></>;
}

// 2026-11-30 优化：正文第 2 个二级标题前只放 1 次 300x250（减少同页重复 key），第 4 个二级标题前上提原生广告提高可见率。
const IN_ARTICLE_SLOTS: Array<{ index: number; ad: AdSlotConfig }> = [
  { index: 1, ad: ads.banner300 },
  { index: 3, ad: ads.native },
];

export function InArticleAds() { // 正文中段广告（不改文章 MDX 与标题结构）。
  const [slots, setSlots] = useState<Array<{ holder: HTMLElement; ad: AdSlotConfig; key: string }>>([]);
  useEffect(() => {
    const article = document.querySelector("article.prose");
    if (!article) return;
    const rows = [...article.querySelectorAll(":scope > .h2-row")];
    const created: Array<{ holder: HTMLElement; ad: AdSlotConfig; key: string }> = [];
    for (const item of IN_ARTICLE_SLOTS) {
      const row = rows[item.index];
      if (!row || !item.ad.key) continue;
      const holder = document.createElement("div");
      article.insertBefore(holder, row);
      created.push({ holder, ad: item.ad, key: `${item.index}-${item.ad.name}` });
    }
    setSlots(created);
    return () => created.forEach(entry => entry.holder.remove());
  }, []);
  return <>{slots.map(entry => createPortal(<AdSlot ad={entry.ad} className="ad-in-article" />, entry.holder, entry.key))}</>;
}
