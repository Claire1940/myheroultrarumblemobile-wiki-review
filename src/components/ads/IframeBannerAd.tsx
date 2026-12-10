'use client'
// 来源：《Gen-B-直挂DOM广告方案.md》§3.5，原样照抄；投放域名取本站后台 GET CODE 的 AD_HOST。

import { useEffect, useRef } from 'react'
import { AD_HOST } from '@/lib/ads'

interface IframeBannerAdProps {
  adKey: string
  width: number
  height: number
  className?: string
}

/**
 * 横幅广告组件（直挂变体）
 * 注意：组件名沿用历史命名，实际不创建任何 iframe 元素；
 * atOptions 以内联 config script 形式与投放脚本成对 append 到主文档容器。
 */
export function IframeBannerAd({ adKey, width, height, className = '' }: IframeBannerAdProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const scriptLoadedRef = useRef(false)

  useEffect(() => {
    if (!adKey || scriptLoadedRef.current || !containerRef.current) return

    const container = containerRef.current

    // 创建 atOptions 配置脚本
    const configScript = document.createElement('script')
    configScript.type = 'text/javascript'
    configScript.text = `
      atOptions = {
        'key' : '${adKey}',
        'format' : 'iframe',
        'height' : ${height},
        'width' : ${width},
        'params' : {}
      };
    `

    // 创建广告加载脚本
    const adScript = document.createElement('script')
    adScript.type = 'text/javascript'
    adScript.src = `${AD_HOST}/22/${adKey}`

    container.appendChild(configScript)
    container.appendChild(adScript)
    scriptLoadedRef.current = true

    return () => {
      if (configScript.parentNode) {
        configScript.parentNode.removeChild(configScript)
      }
      if (adScript.parentNode) {
        adScript.parentNode.removeChild(adScript)
      }
      scriptLoadedRef.current = false
    }
  }, [adKey, width, height])

  if (!adKey) return null

  return (
    <div className={`w-full flex justify-center ${className}`}>
      <div
        ref={containerRef}
        style={{
          maxWidth: '100%',
          width: `${width}px`,
          height: `${height}px`,
        }}
      />
    </div>
  )
}
