"use client"; // 图片放大需要在浏览器响应点击与键盘。
import { useEffect, useRef, useState } from "react"; // 保存当前图片并在关闭时恢复焦点。
import { X } from "lucide-react"; // 使用统一图标库提供关闭图标。
import { Button } from "@/components/ui/button"; // 复用 shadcn 按钮以保留键盘操作支持。
import { useTranslations } from "next-intl"; // 从语言文件读取辅助阅读文案。
export default function Lightbox() { // 为所有带 zoom 类的真实图片提供同一放大层。
  const [image, setImage] = useState<{ src: string; alt: string } | null>(null); const previous = useRef<HTMLElement | null>(null); const closeButton = useRef<HTMLButtonElement>(null); const t = useTranslations("shared"); // 保存图片、先前焦点和关闭按钮。
  useEffect(() => { const open = (event: MouseEvent) => { const target = event.target; if (!(target instanceof Element)) return; const img = target.closest<HTMLImageElement>("img.zoom"); if (img) { previous.current = document.activeElement as HTMLElement; setImage({ src: img.dataset.lg || img.src, alt: img.alt }); } }; document.addEventListener("click", open); return () => document.removeEventListener("click", open); }, []); // 使用委托事件覆盖首页与动态文章中的图片。
  useEffect(() => { if (!image) return; const overflow = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden"; closeButton.current?.focus(); const key = (event: KeyboardEvent) => { if (event.key === "Escape") setImage(null); if (event.key === "Tab") { event.preventDefault(); closeButton.current?.focus(); } }; document.addEventListener("keydown", key); return () => { document.documentElement.style.overflow = overflow; document.removeEventListener("keydown", key); previous.current?.focus(); }; }, [image]); // 打开后锁定背景滚动，支持 Escape 和键盘焦点。
  if (!image) return null; // 没有选中图片时不渲染遮罩。
  return <div className="lightbox" role="dialog" aria-modal="true" aria-label={t("imagePreview")} onClick={() => setImage(null)}><Button ref={closeButton} className="lightbox-close" aria-label={t("closeImage")} onClick={() => setImage(null)}><X aria-hidden="true" size={24} /></Button><img src={image.src} alt={image.alt} /></div>; // 遵循参考行为：点击背景、图片或关闭按钮均关闭放大层。
} // 结束图片查看组件。
