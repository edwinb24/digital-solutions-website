import Footer from '@/components/footer/Footer'
import Header from '@/components/header/Header'
import {COMPANY_NAME} from '@/utils/constants'
import type {Metadata} from 'next'
import {Manrope} from 'next/font/google'
import type {ReactNode} from 'react'
import './reset.css'
import './globals.css'

const manropeFont = Manrope({
    display: 'swap',
    subsets: ['latin'],
    variable: '--manrope-font',
})

export const revalidate = 60

export const metadata: Metadata = {title: COMPANY_NAME}

// Wraps every page in the body grid with the header, footer and brand font
export default function RootLayout({
    children,
}: Readonly<{
    children: ReactNode
}>) {
    return (
        <html className={manropeFont.variable} lang='en'>
            <body>
                <Header />
                {children}
                <Footer />
            </body>
        </html>
    )
}
