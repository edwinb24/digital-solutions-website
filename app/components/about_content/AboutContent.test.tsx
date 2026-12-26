import type {PageContent} from '@/components/lib/getPageContent'
import {render, screen} from '@testing-library/react'
import AboutContent from './AboutContent'

const aboutPageFixture: PageContent = {
    title: 'About E4 Digital Solutions',
    content:
        '<p>We are a small software studio.</p><h2>What we stand for</h2><ul><li><strong>Security first.</strong> We close the holes.</li></ul>',
    featuredImageUrl: 'https://api.e4digitalsolutions.com/about.webp',
    altText: 'A smiling man in front of a stone wall',
}

describe('AboutContent', () => {
    it('shows the CMS title, text and image', () => {
        render(<AboutContent {...aboutPageFixture} />)

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'About E4 Digital Solutions',
            }),
        ).toBeInTheDocument()
        expect(
            screen.getByText('We are a small software studio.'),
        ).toBeInTheDocument()
        expect(
            screen.getByRole('heading', {level: 2, name: 'What we stand for'}),
        ).toBeInTheDocument()
        expect(screen.getByRole('listitem')).toHaveTextContent(
            'Security first. We close the holes.',
        )
        expect(
            screen.getByRole('img', {
                name: 'A smiling man in front of a stone wall',
            }),
        ).toHaveAttribute(
            'src',
            'https://api.e4digitalsolutions.com/about.webp',
        )
    })

    it('shows no image when the page has none', () => {
        render(<AboutContent {...aboutPageFixture} featuredImageUrl='' />)

        expect(screen.queryByRole('img')).not.toBeInTheDocument()
    })
})
