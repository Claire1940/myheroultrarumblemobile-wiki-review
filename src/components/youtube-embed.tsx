"use client"; // 需要响应点击。
import { useState } from "react"; // 记录读者是否选择加载视频。
export default function YouTubeEmbed({ videoId, title = "YouTube video" }: { videoId: string; title?: string }) {
  const [loaded, setLoaded] = useState(false); // 默认不连接 YouTube（隐私政策写明点击前不请求 YouTube，连缩略图也不预取）。
  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return null; // 无效 ID 不渲染空播放器。
  return <div className="mdx-video">{loaded ? <iframe src={"https://www.youtube.com/embed/" + videoId + "?autoplay=1&rel=0"} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> : <button type="button" className="mdx-video-load" onClick={() => setLoaded(true)}><span aria-hidden="true">▶</span><span>{title}</span></button>}</div>; // 点击后才加载播放器，不自动播放。
}
