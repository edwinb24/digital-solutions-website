import {getHomePageContent} from '@/components/home_content/graphql/useGetHomePageContentQuery'
import HomeContent from '@/components/home_content/HomeContent'
import {queryCms} from '@/components/lib/ApolloClient'
import {HOME_PAGE_ID} from '@/utils/constants'

// Loads the home page content from the CMS and renders the page body
export default async function HomePage() {
    const data = await queryCms(getHomePageContent, {id: HOME_PAGE_ID})
    if (!data.page?.homePageFields) {
        throw new Error('The home page fields are missing in the CMS.')
    }

    return <HomeContent homePageData={data} />
}
