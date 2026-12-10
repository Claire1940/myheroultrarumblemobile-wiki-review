"use client";
// 来源：《Gen-B-直挂DOM广告方案.md》§3.6，原样照抄。
// 唯一改动：脚本地址按方案"格式与容器必须成对匹配、以后台 GET CODE 为准"——本账号后台 Native GET CODE 实际是
// <script async data-cfasync="false" src="https://<AD_HOST>/21/<key>"></script><div id="container-<key>"></div>（2026-11 截图核对），
// 不是示例里的老格式 pl<id>.<域>/<key>/invoke.js。域名取本站 src/lib/ads.ts 的 AD_HOST（账号级，key 每站唯一，不会串账）。

import { useEffect, useRef } from "react";
import { AD_HOST } from "@/lib/ads";
import { useDeferredAdSlot } from "./useDeferredAdSlot";

interface NativeBannerAdProps {
  adKey: string;
  className?: string;
}

/** 原生横幅：4:1 自适应，不限制高度 */
export function NativeBannerAd({ adKey, className = "" }: NativeBannerAdProps) {
  const { ref: containerRef, isActive } = useDeferredAdSlot<HTMLDivElement>({
    enabled: Boolean(adKey && adKey !== "0"),
    delayMs: 600,
  });
  const scriptLoadedRef = useRef(false);

  useEffect(() => {
    if (!adKey || adKey === "0" || !isActive || scriptLoadedRef.current || !containerRef.current)
      return;

    const container = containerRef.current;

    const host = AD_HOST;
    if (!host) {
      console.warn("[NativeBannerAd] AD_HOST not set, skip");
      return;
    }

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    script.src = `${host}/21/${adKey}`;
    script.onload = () => console.log("[NativeBannerAd] Loaded");
    script.onerror = (error) => console.error("[NativeBannerAd] Failed to load", error);

    container.appendChild(script);
    scriptLoadedRef.current = true;

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
      scriptLoadedRef.current = false;
    };
  }, [adKey, containerRef, isActive]);

  if (!adKey || adKey === "0") return null;

  return (
    <div className={`w-full flex justify-center my-8 ${className}`}>
      <div className="w-full max-w-4xl">
        <div ref={containerRef} className="min-h-[120px] overflow-hidden rounded-2xl">
          <div id={`container-${adKey}`} />
        </div>
      </div>
    </div>
  );
}
