import type {TypeHomeBanner} from '@/app/SharedTypes'
import {BOOK_CODE_REVIEW_LINK} from '@/app/utils/constants'
import {render, screen} from '@testing-library/react'
import HomeBanner from './HomeBanner'

describe('HomeBanner', () => {
    it('renders one h1, the copy and the call to action', () => {
        const homeBannerFixture: TypeHomeBanner = {
            eyebrow: 'Secure · Efficient · Built to last',
            headline: 'Think three moves ahead of your code.',
            paragraph:
                'We fix vibe-coded projects, build new applications the right way, and advise on performance, interface and security.',
        }

        render(<HomeBanner homeBanner={homeBannerFixture} />)

        const headings = screen.getAllByRole('heading', {level: 1})
        const callToAction = screen.getByRole('link', {
            name: BOOK_CODE_REVIEW_LINK.title,
        })

        expect(headings).toHaveLength(1)
        expect(headings[0]).toHaveTextContent(homeBannerFixture.headline)
        expect(screen.getByText(homeBannerFixture.eyebrow)).toBeInTheDocument()
        expect(
            screen.getByText(homeBannerFixture.paragraph),
        ).toBeInTheDocument()
        expect(callToAction).toHaveAttribute('href', BOOK_CODE_REVIEW_LINK.link)
    })

    it('renders empty text and the link when fields are empty', () => {
        const emptyHomeBanner: TypeHomeBanner = {
            eyebrow: '',
            headline: '',
            paragraph: '',
        }

        render(<HomeBanner homeBanner={emptyHomeBanner} />)

        expect(screen.getByRole('heading', {level: 1})).toBeEmptyDOMElement()
        expect(
            screen.getByRole('link', {name: BOOK_CODE_REVIEW_LINK.title}),
        ).toBeInTheDocument()
    })
})
