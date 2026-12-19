export interface Track {
  id: string
  title: string
  artist: string
  /** Path relatif dari folder `public/`, contoh: "/audio/track-1.mp3" */
  src: string
  /** Durasi tampilan di daftar putar (opsional) */
  duration?: string
  /** Label genre / mood singkat (opsional) */
  tag?: string
}

/**
 * Daftar lagu untuk Music Drawer di pinggir halaman.
 *
 * Cara menambahkan / mengganti lagu:
 * 1. Taruh file audio (.mp3 / .wav / .ogg / .m4a) ke folder `public/audio/`.
 * 2. Sesuaikan properti `title`, `artist`, `src`, dan `duration` di bawah ini.
 */
export const PLAYLIST: Track[] = [
  {
    id: "love-me-harder",
    title: "Love Me Harder",
    artist: "Ariana Grande ft. The Weeknd",
    src: "/audio/track-1.mp3",
    duration: "3:53",
    tag: "R&B Pop",
  },
  {
    id: "blank-space",
    title: "Blank Space",
    artist: "Taylor Swift",
    src: "/audio/track-2.mp3",
    duration: "4:32",
    tag: "Pop",
  },
  {
    id: "stuck",
    title: "Stuck",
    artist: "LANY",
    src: "/audio/track-3.mp3",
    duration: "3:50",
    tag: "Synth Pop",
  },
  {
    id: "rude",
    title: "Rude",
    artist: "MAGIC!",
    src: "/audio/track-4.mp3",
    duration: "3:45",
    tag: "Reggae Pop",
  },
  {
    id: "night-changes",
    title: "Night Changes",
    artist: "One Direction",
    src: "/audio/track-5.mp3",
    duration: "4:00",
    tag: "Pop",
  },
  {
    id: "aint-in-la",
    title: "Ain't In LA",
    artist: "ADÉLA, The Weeknd",
    src: "/audio/track-6.mp3",
    duration: "6:25",
    tag: "Chill",
  },
  {
    id: "merry-christmas-please-dont-call",
    title: "Merry Christmas, Please Don't Call",
    artist: "Bleachers",
    src: "/audio/track-7.mp3",
    duration: "3:22",
    tag: "Indie",
  },
  {
    id: "about-you",
    title: "About You",
    artist: "The 1975",
    src: "/audio/track-8.mp3",
    duration: "5:27",
    tag: "Dream Pop",
  },
]
