import type { site } from "@/lib/site-config"; // 复用本站配置的字段类型，避免重复维护视频信息。
type VideoConfig = typeof site.communityVideo; // 让组件只接收本站定义的完整视频资料。
// 2026-11-14 用户定：首页视频打开页面就静音自动播放，不用点（浏览器只允许静音自动播放，有声的会被拦）；读者在播放器里点喇叭开声音。
export default function VideoModule({ video }: { video: VideoConfig }) { // 接收来源与文案配置，输出 Hero 里的视频。
  if (!/^[A-Za-z0-9_-]{11}$/.test(video.id)) return null; // 没有有效视频 ID 时整块不显示，避免空播放器和空链接。
  const src = "https://www.youtube.com/embed/" + video.id + "?autoplay=1&mute=1&playsinline=1&rel=0"; // mute=1 才能自动播放；playsinline 让手机在页面内播放而不是全屏。
  return <div className="community-video" aria-labelledby="community-video-title" role="group"><h2 id="community-video-title" className="sr-only">{video.heading}</h2><div className="community-video-frame" data-loaded="true"><iframe src={src} title={video.playerTitle} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div><p id="community-video-notice" className="community-video-notice">{video.notice}</p></div>; // 播放器加载前框里先显示 video-cover.webp 封面（见 globals.css）。
} // 结束视频组件。
