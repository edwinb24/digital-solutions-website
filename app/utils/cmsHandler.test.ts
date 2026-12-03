import {
    compareOptionalNumbers,
    getChessPieceFromChoice,
    getFirstChoiceValue,
} from './cmsHandler'
import {CHESS_PIECE} from './constants'

describe('getFirstChoiceValue', () => {
    it('returns the first item when the value is a list', () => {
        expect(getFirstChoiceValue(['published', 'draft'])).toBe('published')
    })

    it('returns an empty string when the list is empty', () => {
        expect(getFirstChoiceValue([])).toBe('')
    })

    it('returns an empty string when the first item is null', () => {
        expect(getFirstChoiceValue([null])).toBe('')
    })

    it('returns the string when the value is a string', () => {
        expect(getFirstChoiceValue('published')).toBe('published')
    })

    it('returns an empty string when the value is null or undefined', () => {
        expect(getFirstChoiceValue(null)).toBe('')
        expect(getFirstChoiceValue(undefined)).toBe('')
    })
})

describe('getChessPieceFromChoice', () => {
    it('returns the chess piece when the list holds a valid piece', () => {
        expect(getChessPieceFromChoice(['knight'])).toBe(CHESS_PIECE.knight)
    })

    it('returns the chess piece when the value is a valid string', () => {
        expect(getChessPieceFromChoice('queen')).toBe(CHESS_PIECE.queen)
    })

    it('returns null when the value is not a chess piece', () => {
        expect(getChessPieceFromChoice(['dragon'])).toBeNull()
        expect(getChessPieceFromChoice('Rook')).toBeNull()
    })

    it('returns null when the value is empty, null or undefined', () => {
        expect(getChessPieceFromChoice([])).toBeNull()
        expect(getChessPieceFromChoice(null)).toBeNull()
        expect(getChessPieceFromChoice(undefined)).toBeNull()
    })
})

describe('compareOptionalNumbers', () => {
    it('sorts two numbers in ascending order', () => {
        expect(compareOptionalNumbers(1, 3)).toBeLessThan(0)
        expect(compareOptionalNumbers(3, 1)).toBeGreaterThan(0)
        expect(compareOptionalNumbers(2, 2)).toBe(0)
    })

    it('puts a missing first number after a number', () => {
        expect(compareOptionalNumbers(null, 5)).toBeGreaterThan(0)
        expect(compareOptionalNumbers(undefined, 0)).toBeGreaterThan(0)
    })

    it('puts a missing second number after a number', () => {
        expect(compareOptionalNumbers(5, null)).toBeLessThan(0)
        expect(compareOptionalNumbers(0, undefined)).toBeLessThan(0)
    })

    it('treats two missing numbers as equal', () => {
        expect(compareOptionalNumbers(null, undefined)).toBe(0)
    })
})
