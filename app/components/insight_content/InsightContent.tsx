import SharedClosingBand from '@/shared_components/closing_band/SharedClosingBand'
import SharedPageHero from '@/shared_components/page_hero/SharedPageHero'
import sharedClasses from '@/sharedStyles.module.css'
import {CHESS_PIECE, START_CONVERSATION_LINK} from '@/utils/constants'
import {normalizeDate} from '@/utils/dateHandler'
import BishopIcon from '@/utils/icons/bishopIcon'
import {getHrefFromLink} from '@/utils/linkHandler'
import Link from 'next/link'
import type {GetInsightArticlesQuery} from './graphql/useGetInsightArticlesQuery.generated'
import InsightEntry from './insight_entry/InsightEntry'
import classes from './InsightContent.module.css'

type ArticleNode = NonNullable<
    GetInsightArticlesQuery['posts']
>['nodes'][number]

// Renders the insight page with the latest articles or an empty message
export default function InsightContent({
    articles,
}: {
    articles: Array<ArticleNode>
}) {
    const insightEntries = articles.map(article => (
        <InsightEntry
            key={article.id}
            date={normalizeDate(article.date || '')}
            excerpt={article.excerpt || ''}
            link={getHrefFromLink(article.link, '/insight')}
            title={article.title || ''}
        />
    ))

    const articleList =
        insightEntries.length > 0 ? (
            <ul className={classes.insightList}>{insightEntries}</ul>
        ) : (
            <div className={classes.insightEmpty}>
                <BishopIcon className={classes.insightEmptyIcon} />
                <div>
                    <p className={classes.insightEmptyTitle}>
                        No articles yet.
                    </p>
                    <p className={classes.insightEmptyText}>
                        We are writing our first notes. Until then,{' '}
                        <Link
                            className={sharedClasses.textLink}
                            href={START_CONVERSATION_LINK.link}
                        >
                            start a conversation
                        </Link>{' '}
                        and ask us directly.
                    </p>
                </div>
            </div>
        )

    return (
        <main>
            <SharedPageHero
                chessPiece={CHESS_PIECE.bishop}
                eyebrow='Insight'
                lead='Short, practical articles on building software that lasts: security, performance and the sensible use of AI.'
                title='Notes from the board.'
            />
            <section className={sharedClasses.pageSection}>
                <div className={sharedClasses.pageWideWrapper}>
                    <h2 className={sharedClasses.sectionTitle}>
                        Latest articles
                    </h2>
                    {articleList}
                </div>
            </section>
            <SharedClosingBand />
        </main>
    )
}
