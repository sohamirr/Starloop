import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const _geist = Geist({ subsets: ['latin'] })
const _geistMono = Geist_Mono({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'StarLoop AI — Crochet Pattern Decoder & Tapestry Grid Studio',
  description:
    'Decode crochet text, XVA shorthand, YouTube links, and chart screenshots into US stitch notation, and turn any image into a tapestry crochet color grid.',
  generator: 'v0.app',
  icons: {
  icon: '/starloop.png?v=2',
  apple: '/starloop.png?v=2',
},
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#181825',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className="antialiased">
        {children}
        <Toaster position="bottom-right" />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
