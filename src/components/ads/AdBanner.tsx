"use client";
// 来源：《Gen-B-直挂DOM广告方案.md》§3.3，原样照抄。
// 唯一改动：投放域名按方案要求"按各站后台 GET CODE 实际给的域填"，取本站 src/lib/ads.ts 的 AD_HOST（北骁1 = bicea.org，北骁2 = otelev.com），/22/ 段号与后台代码一致。

import { useEffect, useRef } from "react";
import { AD_HOST } from "@/lib/ads";
import { AD_CONFIGS, type BannerAdType } from "./mobileAdConfigs";
import { useDeferredAdSlot } from "./useDeferredAdSlot";

interface AdBannerProps {
  type: BannerAdType;
  className?: string;
  eager?: boolean;
  /** 广告 key；为空或 "0" 时整位不渲染 */
  adKey?: string;
}

const AD_LOAD_TIMEOUT_MS = 8000;

interface HighPerformanceWindow extends Window {
  __highPerformanceAdQueue?: Promise<void>;
  atOptions?: {
    key: string;
    format: string;
    height: number;
    width: number;
    params: Record<string, unknown>;
  };
}

/** 队列化广告加载任务：同一时刻只允许一个单元占用 window.atOptions */
export function enqueueHighPerformanceAdLoad(task: () => Promise<void>) {
  const w = window as HighPerformanceWindow;
  const queue = w.__highPerformanceAdQueue ?? Promise.resolve();
  const next = queue.then(task, task);
  w.__highPerformanceAdQueue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

export function AdBanner({ type, className = "", adKey, eager = false }: AdBannerProps) {
  const slotEnabled = Boolean(adKey && adKey !== "0");
  const { ref: containerRef, isActive: isDeferredActive } =
    useDeferredAdSlot<HTMLDivElement>({
      enabled: slotEnabled && !eager,
      delayMs: type === "banner-320x50" ? 1200 : 400,
    });
  const isActive = eager ? slotEnabled : isDeferredActive;
  const scriptLoadedRef = useRef(false);

  useEffect(() => {
    if (!adKey || adKey === "0" || !isActive || scriptLoadedRef.current || !containerRef.current) {
      return;
    }

    const container = containerRef.current;
    const config = AD_CONFIGS[type];

    enqueueHighPerformanceAdLoad(async () => {
      return new Promise<void>((resolve, reject) => {
        const timeoutId = setTimeout(() => {
          console.warn(`[AdBanner] Load timeout for ${type}`);
          reject(new Error("Ad load timeout"));
        }, AD_LOAD_TIMEOUT_MS);

        try {
          const w = window as HighPerformanceWindow;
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
            console.log(`[AdBanner] Loaded: ${type}`);
            resolve();
          };

          invokeScript.onerror = (error) => {
            clearTimeout(timeoutId);
            console.error(`[AdBanner] Failed to load: ${type}`, error);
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

  const config = AD_CONFIGS[type];

  return (
    <div className={`flex justify-center ${className}`}>
      <div
        ref={containerRef}
        className="overflow-hidden rounded-xl"
        style={{
          maxWidth: `${config.width}px`,
          width: "100%",
          minHeight: `${config.height}px`,
        }}
      />
    </div>
  );
}
