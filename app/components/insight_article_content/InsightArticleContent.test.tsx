import {render, screen, within} from '@testing-library/react'
import type {GetInsightArticleQuery} from './graphql/useGetInsightArticleQuery.generated'
import InsightArticleContent from './InsightArticleContent'

type LatestArticle = NonNullable<
    GetInsightArticleQuery['posts']
>['nodes'][number]

const articleFixture: NonNullable<GetInsightArticleQuery['post']> = {
    __typename: 'Post',
    id: 'vibe-coded',
    title: 'What makes a project vibe-coded',
    excerpt: '<p>The speed is real, and so are the problems.</p>',
    content: '<h2>Where to start</h2><p>Start with a review.</p>',
    date: '2026-12-18T10:10:00Z',
}

// Builds one item of the latest articles as the CMS query returns it
const buildLatestArticle = (slug: string, title: string): LatestArticle => ({
    __typename: 'Post',
    id: slug,
    title,
    link: `https://api.e4digitalsolutions.com/${slug}/`,
})

describe('InsightArticleContent', () => {
    it('shows the article with its date, its links and the callout', () => {
        render(
            <InsightArticleContent
                article={articleFixture}
                latestArticles={[]}
            />,
        )

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'What makes a project vibe-coded',
            }),
        ).toBeInTheDocument()
        expect(
            screen.getByText('Insight · December 18, 2026 at 10:10 AM'),
        ).toBeInTheDocument()
        expect(
            screen.getByText('The speed is real, and so are the problems.'),
        ).toBeInTheDocument()
        expect(
            within(screen.getByRole('article')).getByText(
                'Start with a review.',
            ),
        ).toBeInTheDocument()
        expect(
            screen.getByRole('link', {name: '< Back to Insight'}),
        ).toHaveAttribute('href', '/insight')
        expect(
            screen.getByRole('link', {name: 'Book a code review'}),
        ).toHaveAttribute('href', '/code-review')
    })

    it('links to two other articles and never to the open one', () => {
        render(
            <InsightArticleContent
                article={articleFixture}
                latestArticles={[
                    buildLatestArticle('newest', 'Newest article'),
                    buildLatestArticle('vibe-coded', 'The open article'),
                    buildLatestArticle('second', 'Second article'),
                    buildLatestArticle('third', 'Third article'),
                ]}
            />,
        )

        const moreLinks = within(
            screen.getByRole('navigation', {name: 'More articles'}),
        ).getAllByRole('link')

        expect(moreLinks.map(link => link.getAttribute('href'))).toEqual([
            '/insight/newest',
            '/insight/second',
        ])
        expect(moreLinks[0]).toHaveAccessibleName('Newest article')
    })

    it('hides the list when there is no other article', () => {
        render(
            <InsightArticleContent
                article={articleFixture}
                latestArticles={[
                    buildLatestArticle('vibe-coded', 'The open article'),
                ]}
            />,
        )

        expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    })

    it('renders an article without its optional fields', () => {
        render(
            <InsightArticleContent
                article={{
                    ...articleFixture,
                    content: null,
                    date: null,
                    excerpt: null,
                    title: null,
                }}
                latestArticles={[]}
            />,
        )

        expect(
            screen.getByRole('heading', {level: 1}),
        ).toBeInTheDocument()
        expect(screen.getByRole('article')).toBeEmptyDOMElement()
    })
})
