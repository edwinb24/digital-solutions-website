import type {TypeServiceEntry} from '@/app/SharedTypes'
import {CHESS_PIECE, EMPTY_SERVICES_MESSAGE} from '@/app/utils/constants'
import {render, screen} from '@testing-library/react'
import ServicesSection from './ServicesSection'

describe('ServicesSection', () => {
    it('renders the heading and the services in the given order', () => {
        const serviceEntriesFixture: Array<TypeServiceEntry> = [
            {
                id: 'ai-integration',
                numberLabel: '01 — INTEGRATE',
                title: 'AI Integration',
                description: 'Connect your business to the latest AI models.',
                chessPiece: CHESS_PIECE.rook,
            },
            {
                id: 'code-doctors',
                numberLabel: '02 — FIX',
                title: 'Code Doctors',
                description: 'We correct bugs and refactor your codebase.',
                chessPiece: null,
            },
        ]

        render(
            <ServicesSection
                servicesSectionTitle='Services'
                serviceEntries={serviceEntriesFixture}
            />,
        )

        const serviceTitles = screen.getAllByRole('heading', {level: 3})

        expect(
            screen.getByRole('heading', {level: 2, name: 'Services'}),
        ).toBeInTheDocument()
        expect(screen.getAllByRole('listitem')).toHaveLength(2)
        expect(serviceTitles.map(title => title.textContent)).toEqual([
            'AI Integration',
            'Code Doctors',
        ])
        expect(
            screen.queryByText(EMPTY_SERVICES_MESSAGE),
        ).not.toBeInTheDocument()
    })

    it('renders the empty message and heading with no services', () => {
        render(
            <ServicesSection
                servicesSectionTitle='Services'
                serviceEntries={[]}
            />,
        )

        expect(screen.getByText(EMPTY_SERVICES_MESSAGE)).toBeInTheDocument()
        expect(screen.queryByRole('list')).not.toBeInTheDocument()
        expect(
            screen.getByRole('heading', {level: 2, name: 'Services'}),
        ).toBeInTheDocument()
    })
})
