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

export type TypeChessBoardPart = {
    firstTriangleCorner: number
    place: Array<number>
    triangleCornerCount: number
}

export type TypeChessBoardShapes = {
    corners: Int16Array<ArrayBuffer>
    parts: Array<TypeChessBoardPart>
    triangles: Uint16Array<ArrayBuffer>
}

export type TypeChessBoardTexture = {
    height: number
    layerCount: number
    storageFormat: 'DEPTH_COMPONENT16' | 'R8' | 'RG8' | 'RGBA8'
    textureUnit: number
    uniformName: string
    width: number
}
