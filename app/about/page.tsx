import AboutContent from '@/components/about_content/AboutContent'
import {fetchPageContent} from '@/components/lib/getPageContent'
import {ABOUT_PAGE_ID} from '@/utils/constants'
import {notFound} from 'next/navigation'

// Loads the about page from the CMS and renders the page body
export default async function AboutPage() {
    const page = await fetchPageContent(ABOUT_PAGE_ID)
    if (!page) notFound()

    return <AboutContent {...page} />
}
