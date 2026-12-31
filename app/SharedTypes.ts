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
    changeRate: number
    changeSpan: number
    changeStart: number
    draftCornerCount: number
    firstDraftCorner: number
    firstLine: number
    firstWoodCorner: number
    lineCount: number
    place: Array<number>
    tone: number
    woodCornerCount: number
}

export type TypeChessBoardShapes = {
    draftCorners: Int16Array<ArrayBuffer>
    lines: Int16Array<ArrayBuffer>
    parts: Array<TypeChessBoardPart>
    woodCorners: Int16Array<ArrayBuffer>
    woodTriangles: Uint16Array<ArrayBuffer>
}

export type TypeChessBoardNote = {
    draftText: string
    fileName: string
    finishedText: string
    hasReplacement: boolean
    isRightOfPiece: boolean
    pieceWidth: number
    place: Array<number>
}

export type TypeChessBoardNotePlace = {
    isFinished: boolean
    isShown: boolean
    lineScale: number
    x: number
    y: number
}

export type TypeChessBoardNoteWidths = {
    draftWidth: number
    finishedWidth: number
    lineWidth: number
}

export type TypeChessBoardPrograms = {
    draftProgram: WebGLProgram
    lineProgram: WebGLProgram
    woodProgram: WebGLProgram
}

export type TypeChessBoardStorage = {
    buffers: Array<WebGLBuffer>
    draftCornerArray: WebGLVertexArrayObject
    lineArray: WebGLVertexArrayObject
    lineBuffer: WebGLBuffer
    parts: Array<TypeChessBoardPart>
    woodCornerArray: WebGLVertexArrayObject
}

export type TypeChessBoardTexture = {
    height: number
    layerCount: number
    storageFormat: 'DEPTH_COMPONENT16' | 'R8' | 'RG8' | 'RGBA8'
    textureUnit: number
    uniformName: string
    width: number
}

export type TypeChessBoardViewPrograms = {
    depthProgram: WebGLProgram
    pictureProgram: WebGLProgram
}

export type TypeChessBoardViewRange = {
    first: number
    last: number
}

export type TypeChessBoardViews = {
    depthViews: WebGLTexture
    layerFrame: WebGLFramebuffer
    lightViews: WebGLTexture
    pictureTexture: WebGLTexture
    tintViews: WebGLTexture
}
