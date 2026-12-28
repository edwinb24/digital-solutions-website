import SharedPageHero from '@/shared_components/page_hero/SharedPageHero'
import sharedClasses from '@/sharedStyles.module.css'
import {
    BACK_TO_INSIGHT_LINK,
    BOOK_CODE_REVIEW_LINK,
    MORE_ARTICLES_COUNT,
} from '@/utils/constants'
import {normalizeDate} from '@/utils/dateHandler'
import {parseCmsHtml} from '@/utils/htmlHandler'
import {getHrefFromLink} from '@/utils/linkHandler'
import Link from 'next/link'
import type {GetInsightArticleQuery} from './graphql/useGetInsightArticleQuery.generated'
import classes from './InsightArticleContent.module.css'

// Renders one article with the code review callout and more articles
export default function InsightArticleContent({
    article,
    latestArticles,
}: {
    article: NonNullable<GetInsightArticleQuery['post']>
    latestArticles: NonNullable<GetInsightArticleQuery['posts']>['nodes']
}) {
    const otherArticles = latestArticles
        .filter(latestArticle => latestArticle.id !== article.id)
        .slice(0, MORE_ARTICLES_COUNT)

    const moreArticleLinks = otherArticles.map(otherArticle => (
        <li key={otherArticle.id}>
            <Link
                className={classes.moreArticlesLink}
                href={getHrefFromLink(otherArticle.link, '/insight')}
            >
                {otherArticle.title}{' '}
                <span aria-hidden='true'>{'→'}</span>
            </Link>
        </li>
    ))

    return (
        <main>
            <SharedPageHero
                backLink={BACK_TO_INSIGHT_LINK}
                lead={article.excerpt && parseCmsHtml(article.excerpt)}
                meta={`Insight · ${normalizeDate(article.date || '')}`}
                title={article.title || ''}
            />
            <div
                className={`${sharedClasses.pageNarrowWrapper} ${classes.articleLayout}`}
            >
                <article className={classes.articleContent}>
                    {parseCmsHtml(article.content)}
                </article>
                <section className={classes.articleCallout}>
                    <div>
                        <h2 className={classes.articleCalloutTitle}>
                            Want a second pair of eyes on your code?
                        </h2>
                        <p className={classes.articleCalloutText}>
                            We read it, rank the problems by risk and send you a
                            written report.
                        </p>
                    </div>
                    <Link
                        className={sharedClasses.primaryButton}
                        href={BOOK_CODE_REVIEW_LINK.link}
                    >
                        {BOOK_CODE_REVIEW_LINK.title}
                    </Link>
                </section>
                {otherArticles.length > 0 && (
                    <nav
                        aria-label='More articles'
                        className={classes.moreArticles}
                    >
                        <h2 className={classes.moreArticlesTitle}>
                            More from Insight
                        </h2>
                        <ul className={classes.moreArticlesList}>
                            {moreArticleLinks}
                        </ul>
                    </nav>
                )}
            </div>
        </main>
    )
}
