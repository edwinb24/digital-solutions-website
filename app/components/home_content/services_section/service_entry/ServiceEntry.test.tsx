import type {TypeServiceEntry} from '@/app/SharedTypes'
import {CHESS_PIECE} from '@/app/utils/constants'
import BishopIcon from '@/app/utils/icons/bishopIcon'
import KingIcon from '@/app/utils/icons/kingIcon'
import KnightIcon from '@/app/utils/icons/knightIcon'
import PawnIcon from '@/app/utils/icons/pawnIcon'
import QueenIcon from '@/app/utils/icons/queenIcon'
import RookIcon from '@/app/utils/icons/rookIcon'
import {render, screen} from '@testing-library/react'
import ServiceEntry from './ServiceEntry'

describe('ServiceEntry', () => {
    it('renders the label, title and description with a hidden icon', () => {
        const serviceFixture: TypeServiceEntry = {
            id: 'code-doctors',
            numberLabel: '02 — FIX',
            title: 'Code Doctors',
            description: 'We correct bugs and refactor your codebase.',
            chessPiece: CHESS_PIECE.knight,
        }

        const {container} = render(
            <ul>
                <ServiceEntry {...serviceFixture} />
            </ul>,
        )

        expect(
            screen.getByRole('heading', {name: serviceFixture.title}),
        ).toBeInTheDocument()
        expect(
            screen.getByText(serviceFixture.numberLabel),
        ).toBeInTheDocument()
        expect(
            screen.getByText(serviceFixture.description),
        ).toBeInTheDocument()
        expect(container.querySelector('svg')).toHaveAttribute(
            'aria-hidden',
            'true',
        )
    })

    it.each([
        [CHESS_PIECE.bishop, BishopIcon],
        [CHESS_PIECE.king, KingIcon],
        [CHESS_PIECE.knight, KnightIcon],
        [CHESS_PIECE.pawn, PawnIcon],
        [CHESS_PIECE.queen, QueenIcon],
        [CHESS_PIECE.rook, RookIcon],
    ])('shows the %s icon when it is the chess piece', (chessPiece, Icon) => {
        const {container: expectedIcon} = render(<Icon />)

        const {container} = render(
            <ul>
                <ServiceEntry
                    id='code-doctors'
                    numberLabel='02 — FIX'
                    title='Code Doctors'
                    description='We correct bugs and refactor your codebase.'
                    chessPiece={chessPiece}
                />
            </ul>,
        )

        const shownIcons = container.querySelectorAll('svg')
        expect(shownIcons).toHaveLength(1)
        expect(shownIcons[0].outerHTML).toBe(expectedIcon.innerHTML)
    })

    it('renders no icon when the chess piece is null', () => {
        const serviceWithoutPieceFixture: TypeServiceEntry = {
            id: 'code-doctors',
            numberLabel: '02 — FIX',
            title: 'Code Doctors',
            description: 'We correct bugs and refactor your codebase.',
            chessPiece: null,
        }

        const {container} = render(
            <ul>
                <ServiceEntry {...serviceWithoutPieceFixture} />
            </ul>,
        )

        expect(
            screen.getByRole('heading', {
                name: serviceWithoutPieceFixture.title,
            }),
        ).toBeInTheDocument()
        expect(container.querySelector('svg')).not.toBeInTheDocument()
        expect(container.querySelector('span')).not.toBeInTheDocument()
    })
})
