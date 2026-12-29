import Footer from '@/components/footer/Footer'
import Header from '@/components/header/Header'
import {fetchMenuLinks} from '@/components/lib/getMenuLinks'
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

// Loads the menu links and wraps every page with the header and footer
export default async function RootLayout({
    children,
}: Readonly<{
    children: ReactNode
}>) {
    const menuLinks = await fetchMenuLinks()

    return (
        <html className={manropeFont.variable} lang='en'>
            <body>
                <Header menuLinks={menuLinks} />
                {children}
                <Footer menuLinks={menuLinks} />
            </body>
        </html>
    )
}
