import {CHESS_PIECE, ROOK_SCENE} from '@/utils/constants'
import QueenIcon from '@/utils/icons/queenIcon'
import {render, screen} from '@testing-library/react'
import SharedPageHero from './SharedPageHero'

describe('SharedPageHero', () => {
    it('shows only the title and the home link when it gets a title', () => {
        const {container} = render(<SharedPageHero title='About E4' />)

        expect(
            screen.getByRole('heading', {level: 1, name: 'About E4'}),
        ).toBeInTheDocument()
        expect(
            screen.getByRole('link', {name: 'Return to Home >'}),
        ).toHaveAttribute('href', '/')
        expect(container).toHaveTextContent(/^Return to Home >About E4$/)
        expect(container.querySelector('svg')).not.toBeInTheDocument()
    })

    it('shows the eyebrow, the lead and the actions when it gets them', () => {
        render(
            <SharedPageHero
                eyebrow='Contact'
                lead='Tell us about your project.'
                title='Start a conversation.'
            >
                <a href='#contact-form'>Go to the form</a>
            </SharedPageHero>,
        )

        expect(screen.getByText('Contact')).toBeInTheDocument()
        expect(
            screen.getByText('Tell us about your project.'),
        ).toBeInTheDocument()
        expect(
            screen.getByRole('link', {name: 'Go to the form'}),
        ).toBeInTheDocument()
    })

    it('shows the line above the title when it gets one', () => {
        render(
            <SharedPageHero
                meta='Insight · December 18, 2026 at 10:10 AM'
                title='What makes a project vibe-coded'
            />,
        )

        expect(
            screen.getByText('Insight · December 18, 2026 at 10:10 AM'),
        ).toBeInTheDocument()
    })

    it('shows its details when the dark hero has no chess piece', () => {
        const {container} = render(
            <SharedPageHero
                details={<p>Four values</p>}
                isDark
                title='About E4'
            />,
        )

        expect(screen.getByText('Four values')).toBeInTheDocument()
        expect(container.querySelector('img, svg')).not.toBeInTheDocument()
    })

    it('draws the chess piece when it gets one', () => {
        const {container: expectedPiece} = render(<QueenIcon />)

        const {container} = render(
            <SharedPageHero
                chessPiece={CHESS_PIECE.queen}
                title='Start a conversation.'
            />,
        )

        const drawnPieces = container.querySelectorAll('svg')
        expect(drawnPieces).toHaveLength(1)
        expect(drawnPieces[0].outerHTML).toBe(expectedPiece.innerHTML)
    })

    it('shows the still picture of a chess scene when it gets one', () => {
        const {container} = render(
            <SharedPageHero
                chessScene={ROOK_SCENE}
                title='Three pieces, one strategy.'
            />,
        )

        const pictures = container.querySelectorAll('img')
        expect(pictures).toHaveLength(1)
        expect(pictures[0]).toHaveAttribute(
            'src',
            '/chess-pieces/rook/still.avif',
        )
        expect(container.querySelector('svg')).not.toBeInTheDocument()
    })

    it('replaces the home link when it gets another back link', () => {
        render(
            <SharedPageHero
                backLink={{link: '/insight', title: '< Back to Insight'}}
                title='What makes a project vibe-coded'
            />,
        )

        const heroLinks = screen.getAllByRole('link')

        expect(heroLinks).toHaveLength(1)
        expect(heroLinks[0]).toHaveTextContent('< Back to Insight')
        expect(heroLinks[0]).toHaveAttribute('href', '/insight')
    })
})
