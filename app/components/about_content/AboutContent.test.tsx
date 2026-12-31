import {render, screen, within} from '@testing-library/react'
import AboutContent from './AboutContent'

const aboutPageFixture = {
    title: 'About E4 Digital Solutions',
    content:
        '<p>We are a small software studio.</p><h2>What we stand for</h2><ul><li><strong>Security first.</strong> We close the holes.</li></ul>',
    featuredImageUrl: 'https://api.e4digitalsolutions.com/about.webp',
    altText: 'A smiling man in front of a stone wall',
    heroEyebrow: 'About',
    heroLead: '',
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
            screen.getByRole('img', {
                name: 'A smiling man in front of a stone wall',
            }),
        ).toHaveAttribute(
            'src',
            'https://api.e4digitalsolutions.com/about.webp',
        )
    })

    it('shows the values of the CMS list once, with their code labels', () => {
        render(<AboutContent {...aboutPageFixture} />)

        const valueList = screen.getByRole('list', {name: 'What we stand for'})

        expect(within(valueList).getByRole('listitem')).toHaveTextContent(
            /^Security\.tsx✓ holes closed\s*We close the holes\.$/,
        )
        expect(screen.getAllByText('We close the holes.')).toHaveLength(1)
    })

    it('shows the title of a value when it has no code label', () => {
        render(
            <AboutContent
                {...aboutPageFixture}
                content='<ul><li><strong>Kindness.</strong> We help.</li></ul>'
            />,
        )

        expect(screen.getByRole('listitem')).toHaveTextContent(
            /^Kindness\s*We help\.$/,
        )
    })

    it('shows the text without values when the page has no list', () => {
        render(<AboutContent {...aboutPageFixture} content='<p>Text.</p>' />)

        expect(screen.getByText('Text.')).toBeInTheDocument()
        expect(screen.queryByRole('list')).not.toBeInTheDocument()
    })

    it('shows no image when the page has none', () => {
        render(<AboutContent {...aboutPageFixture} featuredImageUrl='' />)

        expect(screen.queryByRole('img')).not.toBeInTheDocument()
    })
})
