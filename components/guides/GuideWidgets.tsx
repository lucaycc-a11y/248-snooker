'use client'

import Script from 'next/script'

type IxWindow = Window & { IX?: { go: () => void } }

// Loads the interactive-diagram runtime once and mounts every `.ix` host on the page.
// onReady fires on first load and on every later mount, so client-side navigation re-mounts too.
export default function GuideWidgets() {
  return (
    <Script
      src="/blog-assets/widgets.js"
      strategy="afterInteractive"
      onReady={() => {
        ;(window as IxWindow).IX?.go()
      }}
    />
  )
}
