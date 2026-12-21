import {getHomePageContent} from '@/app/components/home_content/graphql/useGetHomePageContentQuery'
import {queryCms} from '@/app/components/lib/ApolloClient'
import {HOME_PAGE_ID, HOME_PAGE_LIST_LIMIT} from '@/app/utils/constants'
import HomeContent from './components/home_content/HomeContent'

export const instant = false

// Loads the home page content from the CMS and renders the page body
export default async function HomePage() {
    const data = await queryCms(getHomePageContent, {
        id: HOME_PAGE_ID,
        first: HOME_PAGE_LIST_LIMIT,
    })

    if (!data.page?.homePageFields) {
        throw new Error('The home page fields are missing in the CMS.')
    }

    return <HomeContent homePageData={data} />
}
