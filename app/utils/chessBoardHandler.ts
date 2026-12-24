import type {
    TypeChessBoardPiece,
    TypeChessBoardSquare,
} from '@/app/SharedTypes'
import {CHESS_BOARD_FILES, CHESS_BOARD_RANKS} from '@/app/utils/constants'

// Lists the 64 board squares from a8 to h1 with their color and piece
export const buildChessBoardSquares = (
    boardPieces: Array<TypeChessBoardPiece>,
): Array<TypeChessBoardSquare> =>
    CHESS_BOARD_RANKS.flatMap(rank =>
        CHESS_BOARD_FILES.map((file, fileIndex) => {
            const name = `${file}${rank}`

            return {
                name,
                dark: (fileIndex + rank) % 2 === 1,
                boardPiece:
                    boardPieces.find(piece => piece.square === name) || null,
            }
        }),
    )
