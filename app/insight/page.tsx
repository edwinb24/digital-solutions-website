import {getInsightArticles} from '@/components/insight_content/graphql/useGetInsightArticlesQuery'
import InsightContent from '@/components/insight_content/InsightContent'
import {queryCms} from '@/components/lib/ApolloClient'

// Loads the latest articles from the CMS and renders the insight page body
export default async function InsightPage() {
    const data = await queryCms(getInsightArticles)

    return <InsightContent articles={data.posts?.nodes || []} />
}
