import BishopIcon from '@/utils/icons/bishopIcon'
import KingIcon from '@/utils/icons/kingIcon'
import KnightIcon from '@/utils/icons/knightIcon'
import PawnIcon from '@/utils/icons/pawnIcon'
import QueenIcon from '@/utils/icons/queenIcon'
import RookIcon from '@/utils/icons/rookIcon'
import {render} from '@testing-library/react'
import ChessBoard from './ChessBoard'

describe('ChessBoard', () => {
    it('draws the configured pieces from the top rank to the bottom', () => {
        const {container: expectedPieces} = render(
            <>
                <KingIcon />
                <PawnIcon />
                <KnightIcon />
                <PawnIcon />
                <BishopIcon />
                <RookIcon />
                <QueenIcon />
            </>,
        )

        const {container} = render(<ChessBoard />)

        const drawnPieces = Array.from(container.querySelectorAll('svg'))
        expect(drawnPieces.map(piece => piece.outerHTML).join('')).toBe(
            expectedPieces.innerHTML,
        )
    })

    it('is hidden from assistive technology because it is decorative', () => {
        const {container} = render(<ChessBoard />)

        const pieceHolders = Array.from(container.querySelectorAll('svg')).map(
            piece => piece.parentElement,
        )

        expect(pieceHolders.length).toBeGreaterThan(0)
        pieceHolders.forEach(pieceHolder => {
            expect(
                pieceHolder?.closest("[aria-hidden='true']"),
            ).toBeInTheDocument()
        })
    })
})
