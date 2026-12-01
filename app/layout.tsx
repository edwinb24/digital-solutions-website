import {ApolloWrapper} from '@/app/components/lib/ApolloWrapper'
import {COMPANY_NAME} from '@/app/utils/constants'
import type {Metadata} from 'next'
import {Manrope} from 'next/font/google'
import SiteFooter from './components/footer/SiteFooter'
import SiteHeader from './components/header/SiteHeader'
import './globals.css'
import './reset.css'

const manropeFont = Manrope({
    display: 'swap',
    subsets: ['latin'],
    variable: '--manrope-font',
})

export const metadata: Metadata = {
    title: COMPANY_NAME,
}

// Wraps every page in the body grid with the header, footer and brand font
export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html className={manropeFont.variable} lang='en'>
            <body>
                <ApolloWrapper>
                    <SiteHeader />
                    {children}
                    <SiteFooter />
                </ApolloWrapper>
            </body>
        </html>
    )
}
