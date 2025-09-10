// layout.tsx
import './globals.css'
import Header from './components/header'
import type { ReactNode } from 'react'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      {/* same diagonal gradient as the header’s base */}
      <body className="min-h-screen bg-[linear-gradient(135deg,var(--m-green-900)_0%,var(--m-green-700)_55%,var(--m-green-500)_100%)]">
        <Header />
        <main>{children}</main>
      </body>
    </html>
  )
}
