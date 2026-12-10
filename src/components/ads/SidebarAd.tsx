"use client";
// 来源：《Gen-B-直挂DOM广告方案.md》§3.4：与 AdBanner 完全同构——AD_CONFIGS 换成 sidebar-160x600 / sidebar-160x300、
// delayMs: 300、日志 tag [SidebarAd]、容器样式固定宽度不设 maxWidth。与 AdBanner 共用同一个全局加载队列。

import { useEffect, useRef } from "react";
import { AD_HOST } from "@/lib/ads";
import { enqueueHighPerformanceAdLoad } from "./AdBanner";
import { useDeferredAdSlot } from "./useDeferredAdSlot";

export type SidebarAdType = "sidebar-160x600" | "sidebar-160x300";

export const SIDEBAR_AD_CONFIGS: Record<SidebarAdType, { width: number; height: number }> = {
  "sidebar-160x600": { width: 160, height: 600 },
  "sidebar-160x300": { width: 160, height: 300 },
};

interface SidebarAdProps {
  type: SidebarAdType;
  className?: string;
  /** 广告 key；为空或 "0" 时整位不渲染 */
  adKey?: string;
}

const AD_LOAD_TIMEOUT_MS = 8000;

export function SidebarAd({ type, className = "", adKey }: SidebarAdProps) {
  const slotEnabled = Boolean(adKey && adKey !== "0");
  const { ref: containerRef, isActive } = useDeferredAdSlot<HTMLDivElement>({
    enabled: slotEnabled,
    delayMs: 300,
  });
  const scriptLoadedRef = useRef(false);

  useEffect(() => {
    if (!adKey || adKey === "0" || !isActive || scriptLoadedRef.current || !containerRef.current) {
      return;
    }

    const container = containerRef.current;
    const config = SIDEBAR_AD_CONFIGS[type];

    enqueueHighPerformanceAdLoad(async () => {
      return new Promise<void>((resolve, reject) => {
        const timeoutId = setTimeout(() => {
          console.warn(`[SidebarAd] Load timeout for ${type}`);
          reject(new Error("Ad load timeout"));
        }, AD_LOAD_TIMEOUT_MS);

        try {
          const w = window as Window & { atOptions?: unknown };
          w.atOptions = {
            key: adKey,
            format: "iframe",
            height: config.height,
            width: config.width,
            params: {},
          };

          const invokeScript = document.createElement("script");
          invokeScript.type = "text/javascript";
          invokeScript.src = `${AD_HOST}/22/${adKey}`;
          invokeScript.async = true;

          invokeScript.onload = () => {
            clearTimeout(timeoutId);
            console.log(`[SidebarAd] Loaded: ${type}`);
            resolve();
          };

          invokeScript.onerror = (error) => {
            clearTimeout(timeoutId);
            console.error(`[SidebarAd] Failed to load: ${type}`, error);
            reject(error);
          };

          container.appendChild(invokeScript);
        } catch (error) {
          clearTimeout(timeoutId);
          reject(error);
        }
      });
    });

    scriptLoadedRef.current = true;

    return () => {
      const scripts = container.querySelectorAll("script");
      scripts.forEach((script) => {
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
      });
      scriptLoadedRef.current = false;
    };
  }, [adKey, containerRef, isActive, type]);

  if (!adKey || adKey === "0") {
    return null;
  }

  const config = SIDEBAR_AD_CONFIGS[type];

  return (
    <div className={`flex justify-center ${className}`}>
      <div
        ref={containerRef}
        className="overflow-hidden rounded-xl"
        style={{
          width: `${config.width}px`,
          minHeight: `${config.height}px`,
        }}
      />
    </div>
  );
}
