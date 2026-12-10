"use client";
// Adsterra Social Bar（2026-11-27 用户定：按规则先在 escape 试）。后台 GET CODE 原样为
// <script data-cfasync="false" src="https://<AD_HOST>/14/<key>"></script>，无容器、不包 iframe、不加 sandbox。
import { useEffect } from "react";
import { AD_HOST, adsAllowedHere, socialBarKey } from "@/lib/ads";

export default function SocialBarAd() {
  useEffect(() => {
    if (!socialBarKey || !adsAllowedHere()) return;
    const script = document.createElement("script");
    script.setAttribute("data-cfasync", "false");
    script.src = `${AD_HOST}/14/${socialBarKey}`;
    document.body.appendChild(script);
    return () => {
      if (script.parentNode) script.parentNode.removeChild(script);
    };
  }, []);
  return null;
}
