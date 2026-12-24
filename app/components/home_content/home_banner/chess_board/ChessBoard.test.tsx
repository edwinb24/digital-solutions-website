import BishopIcon from '@/app/utils/icons/bishopIcon'
import KingIcon from '@/app/utils/icons/kingIcon'
import KnightIcon from '@/app/utils/icons/knightIcon'
import PawnIcon from '@/app/utils/icons/pawnIcon'
import QueenIcon from '@/app/utils/icons/queenIcon'
import RookIcon from '@/app/utils/icons/rookIcon'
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
