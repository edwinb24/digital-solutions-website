import {getInsightArticles} from '@/components/insight_content/graphql/useGetInsightArticlesQuery'
import InsightContent from '@/components/insight_content/InsightContent'
import {queryCms} from '@/components/lib/ApolloClient'
import {INSIGHT_PAGE_ID} from '@/utils/constants'
import {notFound} from 'next/navigation'

// Loads the insight page and its latest articles and renders the page body
export default async function InsightPage() {
    const data = await queryCms(getInsightArticles, {id: INSIGHT_PAGE_ID})
    if (!data.page?.title) notFound()

    return <InsightContent insightPageData={data} />
}
