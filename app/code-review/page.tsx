import CodeReviewContent from '@/components/code_review_content/CodeReviewContent'
import {fetchPageContent} from '@/components/lib/getPageContent'
import {CODE_REVIEW_PAGE_ID} from '@/utils/constants'
import {notFound} from 'next/navigation'

// Loads the code review page from the CMS and renders the page body
export default async function CodeReviewPage() {
    const page = await fetchPageContent(CODE_REVIEW_PAGE_ID)
    if (!page) notFound()

    return <CodeReviewContent content={page.content} title={page.title} />
}
