"use client"

import { usePathname } from "next/navigation"
import PageLoader from "@/components/PageLoader"
import ScrollProgressBar from "@/components/ScrollProgressBar"
import MusicDrawer from "@/components/MusicDrawer"
import type { MusicContent } from "@/lib/site-content"

export default function PublicChrome({ music }: { music: MusicContent }) {
  const pathname = usePathname()

  if (pathname?.startsWith("/admin")) {
    return null
  }

  return (
    <>
      <PageLoader />
      <ScrollProgressBar />
      {music.enabled && <MusicDrawer tracks={music.tracks} />}
    </>
  )
}

