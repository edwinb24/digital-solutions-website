import type {CHESS_PIECE} from '@/utils/constants'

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

export type TypeChessBoardViews = {
    folder: string
    height: number
    pictureFormat: 'RED' | 'RGBA'
    storageFormat: 'R8' | 'RGBA8'
    uniformName: string
    width: number
}
