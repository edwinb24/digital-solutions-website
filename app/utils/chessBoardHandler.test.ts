import type {TypeChessBoardPiece} from '@/app/SharedTypes'
import {buildChessBoardSquares} from '@/app/utils/chessBoardHandler'
import {CHESS_PIECE, PIECE_COLOR} from '@/app/utils/constants'

const knightFixture: TypeChessBoardPiece = {
    square: 'd6',
    chessPiece: CHESS_PIECE.knight,
    pieceColor: PIECE_COLOR.light,
    highlighted: true,
}

describe('buildChessBoardSquares', () => {
    it('lists the 64 squares from a8 to h1 one rank at a time', () => {
        const squareNames = buildChessBoardSquares([]).map(({name}) => name)

        expect(new Set(squareNames).size).toBe(64)
        expect(squareNames.slice(0, 9)).toEqual([
            'a8',
            'b8',
            'c8',
            'd8',
            'e8',
            'f8',
            'g8',
            'h8',
            'a7',
        ])
        expect(squareNames[63]).toBe('h1')
    })

    it.each([
        ['a1', true],
        ['h1', false],
        ['a8', false],
        ['h8', true],
        ['d4', true],
        ['e4', false],
    ])('gives %s the dark value %s', (squareName, dark) => {
        const boardSquare = buildChessBoardSquares([]).find(
            ({name}) => name === squareName,
        )

        expect(boardSquare?.dark).toBe(dark)
    })

    it('puts a piece on its own square only', () => {
        const occupiedSquares = buildChessBoardSquares([knightFixture]).filter(
            ({boardPiece}) => boardPiece,
        )

        expect(occupiedSquares).toEqual([
            {name: 'd6', dark: true, boardPiece: knightFixture},
        ])
    })

    it('leaves the board empty when a piece has an unknown square', () => {
        const boardSquares = buildChessBoardSquares([
            {...knightFixture, square: 'z9'},
        ])

        expect(boardSquares).toHaveLength(64)
        expect(boardSquares.every(({boardPiece}) => !boardPiece)).toBe(true)
    })
})
