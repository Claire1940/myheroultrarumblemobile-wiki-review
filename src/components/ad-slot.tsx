"use client"; // 广告只在浏览器里加载。
// 2026-11-22 用户定：广告严格按《Gen-B-直挂DOM广告方案.md》实现，实际加载全部由 src/components/ads/ 里方案原文组件完成（lint R66，incidents.md ads-genb-direct）。
// 本文件只做转接：页面上原有的广告位置不变，按尺寸交给方案组件——横幅 → AdBanner，侧栏 160 宽 → SidebarAd，Native → NativeBannerAd。
// 外层 div 保留 data-ad-slot / data-ad-key，发布脚本靠它核对 7 个广告 key。
// 2026-11-29 用户定：没广告就收起来，有广告再显示（空框影响观感）。外层先带 ad-empty（零高度、不可见、不占位，方案组件照常懒加载），
// 位里真的出现广告画面（有尺寸的 iframe/图片，或 Native 的 container-<key> 被填出高度）才换成 ad-filled 显示。只看结果，不改方案组件（lint R81，incidents.md ad-empty-collapse）。
// 2026-11-30 优化：挂载前校验当前视口下自身及祖先是否被媒体查询 display:none，彻底杜绝桌面请求 mobile320 / 手机请求桌面横幅等“不可见曝光”。
import { useEffect, useRef, useState } from "react";
import { adsAllowedHere, type AdSlotConfig } from "@/lib/ads";
import { AdBanner, NativeBannerAd, SidebarAd } from "@/components/ads";
import type { BannerAdType } from "@/components/ads/mobileAdConfigs";
import type { SidebarAdType } from "@/components/ads/SidebarAd";

let hostWarned = false; // 方案红线 4：域名守卫失败必须打日志，不许静默 return。
const FILL_WATCH_MS = 10 * 60 * 1000; // 懒加载的位可能滚动很久才请求，最多盯 10 分钟，之后仍为空就一直收起。

function slotVisibleForViewport(box: HTMLElement | null) {
  if (!box) return false;
  for (let el: HTMLElement | null = box; el; el = el.parentElement) {
    if (window.getComputedStyle(el).display === "none") return false;
  }
  return true;
}

function hasCreative(box: HTMLElement) { // 2026-11-29 美国 IP 实测：没填充时方案脚本 onload 照常打 Loaded，但位里不会出现任何 iframe，Native 容器高度为 0。
  const shown = (el: Element) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  if ([...box.querySelectorAll("iframe, img, ins, video")].some(shown)) return true;
  return [...box.querySelectorAll('[id^="container-"]')].some(el => el.childElementCount > 0 && shown(el));
}

export default function AdSlot({ ad, className = "", eager = false }: { ad: AdSlotConfig; className?: string; eager?: boolean; priority?: number }) {
  const [allowed, setAllowed] = useState(false);
  const [filled, setFilled] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!adsAllowedHere()) {
      if (!hostWarned) { hostWarned = true; console.warn(`[AdSlot] hostname guard failed: ${window.location.hostname} is not the configured site host, ads skipped`); }
      return;
    }
    const sync = () => {
      if (slotVisibleForViewport(boxRef.current)) {
        setAllowed(true);
        window.removeEventListener("resize", sync);
      }
    };
    sync();
    window.addEventListener("resize", sync, { passive: true });
    return () => window.removeEventListener("resize", sync);
  }, []);
  useEffect(() => {
    const box = boxRef.current;
    if (!allowed || filled || !box) return;
    if (hasCreative(box)) { setFilled(true); return; }
    const check = () => { if (hasCreative(box)) setFilled(true); };
    const observer = new MutationObserver(check); // 广告脚本插入 iframe / Native 内容时立即判断。
    observer.observe(box, { childList: true, subtree: true, attributes: true });
    const timer = window.setInterval(check, 1000); // Native 有时先插节点后撑高度，补一个轻量定时检查。
    const stop = window.setTimeout(() => { observer.disconnect(); window.clearInterval(timer); }, FILL_WATCH_MS);
    return () => { observer.disconnect(); window.clearInterval(timer); window.clearTimeout(stop); };
  }, [allowed, filled]);
  if (!ad.key) return null;
  const size = `${ad.width}x${ad.height}`;
  let unit = null;
  if (allowed) {
    if (ad.kind === "native") unit = <NativeBannerAd adKey={ad.key} />;
    else if (ad.width === 160) unit = <SidebarAd type={`sidebar-${size}` as SidebarAdType} adKey={ad.key} />;
    else unit = <AdBanner type={`banner-${size}` as BannerAdType} adKey={ad.key} eager={eager} />;
  }
  return <div ref={boxRef} className={["ad-slot", "ad-slot-" + ad.kind, filled ? "ad-filled" : "ad-empty", className].filter(Boolean).join(" ")} data-ad-slot={ad.name} data-ad-key={ad.key}>{unit && <div className="w-full">{unit}</div>}</div>; // 站点 CSS 的 .ad-slot 是 flex，套一层 w-full 让方案组件按满宽排版（否则宽度缩成 0）。
}
