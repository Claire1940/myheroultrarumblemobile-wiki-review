"use client"; // 只有实际浏览器能核对当前访问域名，预览或镜像不应发出广告请求。
import { useEffect } from "react"; // 挂载后检查允许条件，再加载外部广告脚本。
export default function AdsenseScript({ client, origin, enabled }: { client: string; origin: string; enabled: boolean }) { // 输入由服务端规范化，组件本身不读取或打印凭据。
  useEffect(() => { // 只在浏览器挂载时决定是否加载广告。
    if (!enabled || !/^ca-pub-[0-9]{16}$/.test(client) || window.location.origin !== origin) return; // 预览、无效配置和非正式来源全部关闭。
    if (document.querySelector('script[data-site-adsense="true"]')) return; // 多语言切页和重复挂载不重复请求AdSense脚本。
    const script = document.createElement("script"); // 动态创建脚本，允许先核对真实来源。
    script.async = true; // 广告加载不阻塞文章阅读。
    script.crossOrigin = "anonymous"; // 使用Google官方代码要求的匿名跨来源模式。
    script.dataset.siteAdsense = "true"; // 用专属标记防止重复插入。
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`; // 同一客户端编号与构建生成的ads.txt对应。
    document.head.appendChild(script); // 仅通过全部门槛后才发出正式广告脚本请求。
  }, [client, origin, enabled]); // 配置变化时重新核对，已有脚本标记避免重复加载。
  return null; // 不创建假广告框，也不把脚本请求当作创意填充证明。
} // 页面卸载保留单例脚本，避免客户端切页重复初始化。
