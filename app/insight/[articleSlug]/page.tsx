import {getInsightArticle} from '@/components/insight_article_content/graphql/useGetInsightArticleQuery'
import InsightArticleContent from '@/components/insight_article_content/InsightArticleContent'
import {queryCms} from '@/components/lib/ApolloClient'
import {notFound} from 'next/navigation'

type PageProps = {params: Promise<{articleSlug: string}>}

// Loads one article by its slug and renders the page body
export default async function InsightArticlePage({params}: PageProps) {
    const {articleSlug} = await params
    const data = await queryCms(getInsightArticle, {slug: articleSlug})
    if (!data.post) notFound()

    return (
        <InsightArticleContent
            article={data.post}
            latestArticles={data.posts?.nodes || []}
        />
    )
}
