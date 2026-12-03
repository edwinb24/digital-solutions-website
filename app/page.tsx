import {getHomePageContent} from '@/app/components/home_content/graphql/useGetHomePageContentQuery'
import type {GetHomePageContentQuery} from '@/app/components/home_content/graphql/useGetHomePageContentQuery.generated'
import {getClient} from '@/app/components/lib/ApolloClient'
import {
    HOME_PAGE_CACHE_TAG,
    HOME_PAGE_ID,
    HOME_PAGE_LIST_LIMIT,
} from '@/app/utils/constants'
import {cacheLife, cacheTag} from 'next/cache'
import HomeContent from './components/home_content/HomeContent'

type HomePageLoadResult = {
    data: GetHomePageContentQuery | null
    hasError: boolean
}

// Loads the home page content from the CMS and caches the plain result
async function loadHomePageData(): Promise<HomePageLoadResult> {
    'use cache'
    cacheLife('hours')
    cacheTag(HOME_PAGE_CACHE_TAG)

    try {
        const {data, error} = await getClient().query({
            query: getHomePageContent,
            variables: {id: HOME_PAGE_ID, first: HOME_PAGE_LIST_LIMIT},
        })

        return {data: data ?? null, hasError: Boolean(error)}
    } catch (e) {
        console.error(e)
        return {data: null, hasError: true}
    }
}

// Loads the home page content from the CMS and renders the page body
export default async function HomePage() {
    const {data, hasError} = await loadHomePageData()

    if (hasError) return <p>Error Loading this Element</p>
    if (
        !data ||
        !data.page?.homePageFields ||
        !data.services?.nodes ||
        !data.approachSteps?.nodes
    ) {
        return <p>Element Failed to Load</p>
    }

    return <HomeContent homePageData={data} />
}
