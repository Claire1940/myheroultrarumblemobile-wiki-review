"use client"; // 关闭状态记在浏览器里，只能在客户端判断。
import { useEffect, useState } from "react"; // 挂载后读取用户之前的关闭记录。
import AdSlot from "@/components/ad-slot"; // 真正的广告加载仍由 AdSlot 负责。
import type { AdSlotConfig } from "@/lib/ads";
const HIDE_MS = 24 * 60 * 60 * 1000; // 用户关闭后 24 小时内不再显示这个广告位。
export default function DismissibleAd({ ad, className, label = "Close ad" }: { ad: AdSlotConfig; className: string; label?: string }) { // 常驻/粘性广告统一带关闭按钮（×）。
  const storeKey = "ad-closed:" + ad.name;
  const [state, setState] = useState<"pending" | "open" | "closed">("pending"); // pending 时先不加载，避免已关闭的用户刷新后又产生一次展示。
  useEffect(() => {
    let closedAt = 0;
    try { closedAt = Number(localStorage.getItem(storeKey)) || 0; } catch { /* 隐私模式等读不到存储时按未关闭处理 */ }
    setState(closedAt && Date.now() - closedAt < HIDE_MS ? "closed" : "open");
  }, [storeKey]);
  if (!ad.key || state === "closed") return null;
  const close = () => { setState("closed"); try { localStorage.setItem(storeKey, String(Date.now())); } catch { /* 存不下也照样关闭本次 */ } };
  return <div className={"ad-dismissible " + className}><button type="button" className="ad-close" aria-label={label} onClick={close}>×</button>{state === "open" ? <AdSlot ad={ad} eager /> : <div className="ad-slot ad-slot-banner" data-ad-slot={ad.name} data-ad-key={ad.key} style={{ width: ad.width, height: ad.height }} />}</div>; // 服务端 HTML 里保留 data-ad-slot 标记，deploy-ads.sh 首页终验照常通过。
}
