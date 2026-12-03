import type {TypeCmsChoiceValue} from '@/app/SharedTypes'
import {CHESS_PIECE} from './constants'

// Reads the first value of a CMS choice field, whether a list or a string
export const getFirstChoiceValue = (rawValue: TypeCmsChoiceValue): string => {
    if (Array.isArray(rawValue)) return rawValue[0] || ''

    return rawValue || ''
}

// Turns a CMS choice field into a chess piece, or null when it is not one
export const getChessPieceFromChoice = (
    rawValue: TypeCmsChoiceValue,
): CHESS_PIECE | null => {
    const choiceValue = getFirstChoiceValue(rawValue)
    const matchingChessPiece = Object.values(CHESS_PIECE).find(
        chessPiece => chessPiece === choiceValue,
    )

    return matchingChessPiece || null
}

// Compares two optional numbers for ascending order, with missing ones last
export const compareOptionalNumbers = (
    firstNumber: number | null | undefined,
    secondNumber: number | null | undefined,
): number => {
    if (typeof firstNumber === 'number' && typeof secondNumber === 'number') {
        return firstNumber - secondNumber
    }
    if (typeof firstNumber === 'number') return -1
    if (typeof secondNumber === 'number') return 1

    return 0
}
