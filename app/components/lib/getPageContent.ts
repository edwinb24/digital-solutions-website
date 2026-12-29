import {queryCms} from './ApolloClient'
import {getPageContent} from './graphql/useGetPageContentQuery'

export type PageContent = {
    title: string
    content: string
    featuredImageUrl: string
    altText: string
    heroEyebrow: string
    heroLead: string
}

// Loads the title, content, image and hero text of a CMS page, or null without
// content
export const fetchPageContent = async (
    id: string,
): Promise<PageContent | null> => {
    const data = await queryCms(getPageContent, {id})
    const page = data.page
    if (!page?.title || !page.content) return null

    return {
        title: page.title,
        content: page.content,
        featuredImageUrl: page.featuredImage?.node?.sourceUrl || '',
        altText: page.featuredImage?.node?.altText || '',
        heroEyebrow: page.pageFields?.heroEyebrow || '',
        heroLead: page.pageFields?.heroLead || '',
    }
}
