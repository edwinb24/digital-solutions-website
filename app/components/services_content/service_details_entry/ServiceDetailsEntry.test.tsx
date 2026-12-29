import type {TypeServiceDetailsEntry} from '@/SharedTypes'
import {CHESS_PIECE} from '@/utils/constants'
import {render, screen} from '@testing-library/react'
import ServiceDetailsEntry from './ServiceDetailsEntry'

const serviceFixture: TypeServiceDetailsEntry = {
    slug: 'ai-integration',
    numberLabel: '01 — INTEGRATE',
    title: 'AI Integration',
    description: 'Connect your business to the latest AI models.',
    details: '<h3>What we do</h3><ul><li>Build a secure API.</li></ul>',
    chessPiece: CHESS_PIECE.rook,
}

describe('ServiceDetailsEntry', () => {
    it('shows the service text and its CMS details with a hidden icon', () => {
        render(<ServiceDetailsEntry {...serviceFixture} />)

        const service = screen.getByRole('article')

        expect(service).toHaveAttribute('id', 'ai-integration')
        expect(
            screen.getByRole('heading', {level: 2, name: 'AI Integration'}),
        ).toBeInTheDocument()
        expect(screen.getByText('01 — INTEGRATE')).toBeInTheDocument()
        expect(
            screen.getByText('Connect your business to the latest AI models.'),
        ).toBeInTheDocument()
        expect(
            screen.getByRole('heading', {level: 3, name: 'What we do'}),
        ).toBeInTheDocument()
        expect(screen.getByRole('listitem')).toHaveTextContent(
            'Build a secure API.',
        )
        expect(service.querySelector('svg')).toHaveAttribute(
            'aria-hidden',
            'true',
        )
    })

    it('links to the code review page from Code Doctors', () => {
        render(<ServiceDetailsEntry {...serviceFixture} slug='code-doctors' />)

        expect(
            screen.getByRole('link', {name: 'Start with a code review'}),
        ).toHaveAttribute('href', '/code-review')
    })

    it('shows no code review link on another service', () => {
        render(<ServiceDetailsEntry {...serviceFixture} />)

        expect(screen.queryByRole('link')).not.toBeInTheDocument()
    })
})
