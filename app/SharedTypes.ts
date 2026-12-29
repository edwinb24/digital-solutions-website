import type {CHESS_PIECE, PIECE_COLOR} from '@/utils/constants'

export type TypeMenuLink = {
    id: string
    link: string
    title: string
}

export type TypeHomeBanner = {
    eyebrow: string
    headline: string
    paragraph: string
}

export type TypeServiceEntry = {
    id: string
    slug: string
    numberLabel: string
    title: string
    description: string
    chessPiece: CHESS_PIECE | null
}

export type TypeServiceDetailsEntry = Omit<TypeServiceEntry, 'id'> & {
    details: string
}

export type TypeApproachStep = {
    id: string
    stepNumber: string
    title: string
    description: string
}

export type TypeApproachStepDetailsEntry = Omit<TypeApproachStep, 'id'> & {
    details: string
    boxTitle: string
    boxList: string
}

export type TypeInsightEntry = {
    title: string
    excerpt: string
    date: string
    link: string
}

export type TypeChessBoardPiece = {
    square: string
    chessPiece: CHESS_PIECE
    pieceColor: PIECE_COLOR
    highlighted: boolean
}

export type TypeChessBoardSquare = {
    name: string
    dark: boolean
    boardPiece: TypeChessBoardPiece | null
}
