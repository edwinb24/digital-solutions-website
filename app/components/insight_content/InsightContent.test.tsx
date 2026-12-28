import {render, screen, within} from '@testing-library/react'
import type {GetInsightArticlesQuery} from './graphql/useGetInsightArticlesQuery.generated'
import InsightContent from './InsightContent'

type ArticleNode = NonNullable<
    GetInsightArticlesQuery['posts']
>['nodes'][number]

const articleFixtures: Array<ArticleNode> = [
    {
        __typename: 'Post',
        id: 'newest-article',
        title: 'What makes a project vibe-coded',
        excerpt: '<p>AI tools can&#8217;t replace a review.</p>',
        date: '2026-12-18T10:10:00Z',
        link: 'https://api.e4digitalsolutions.com/vibe-coded/',
    },
    {
        __typename: 'Post',
        id: 'older-article',
        title: 'Five security checks',
        excerpt: null,
        date: '2026-12-11T09:05:00Z',
        link: 'https://api.e4digitalsolutions.com/five-checks/',
    },
]

describe('InsightContent', () => {
    it('lists the articles in the order the CMS returns them', () => {
        render(<InsightContent articles={articleFixtures} />)

        const [newestEntry, olderEntry] = screen.getAllByRole('listitem')

        expect(screen.getAllByRole('listitem')).toHaveLength(2)
        expect(
            within(newestEntry).getByText('December 18, 2026 at 10:10 AM'),
        ).toBeInTheDocument()
        expect(
            within(newestEntry).getByText('AI tools can’t replace a review.'),
        ).toBeInTheDocument()
        expect(
            within(newestEntry).getByRole('link', {
                name: 'What makes a project vibe-coded',
            }),
        ).toHaveAttribute('href', '/insight/vibe-coded')
        expect(
            within(newestEntry).getByText('Read →'),
        ).toHaveAttribute('href', '/insight/vibe-coded')
        expect(
            within(olderEntry).getByRole('link', {
                name: 'Five security checks',
            }),
        ).toHaveAttribute('href', '/insight/five-checks')
        expect(screen.queryByText('No articles yet.')).not.toBeInTheDocument()
    })

    it('lists an article without its optional fields', () => {
        render(
            <InsightContent
                articles={[
                    {
                        ...articleFixtures[0],
                        date: null,
                        excerpt: null,
                        title: null,
                    },
                ]}
            />,
        )

        expect(
            within(screen.getByRole('listitem')).getByText('Read →'),
        ).toHaveAttribute('href', '/insight/vibe-coded')
    })

    it('shows a message with the contact link when there is no article', () => {
        render(<InsightContent articles={[]} />)

        expect(screen.getByText('No articles yet.')).toBeInTheDocument()
        expect(
            screen.getByRole('link', {name: 'start a conversation'}),
        ).toHaveAttribute('href', '/contact')
        expect(screen.queryByRole('list')).not.toBeInTheDocument()
    })
})
