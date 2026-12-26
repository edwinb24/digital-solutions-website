import type {
    CHESS_PIECE,
    CONTACT_FORM_KIND,
    CONTACT_TOPIC,
    PIECE_COLOR,
} from '@/app/utils/constants'

export type TypePageLink = {
    id: string
    link: string
    title: string
    __typename: string
}

export type TypeHomeBanner = {
    eyebrow: string
    headline: string
    paragraph: string
}

export type TypeServiceEntry = {
    id: string
    numberLabel: string
    title: string
    description: string
    chessPiece: CHESS_PIECE | null
}

export type TypeApproachStep = {
    id: string
    stepNumber: string
    title: string
    description: string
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

export type TypeContactFormFieldName =
    | 'name'
    | 'email'
    | 'company'
    | 'topic'
    | 'codeLocation'
    | 'message'

export type TypeContactFormField = {
    value: string
    validationMessage: string
    edited: boolean
}

export type TypeContactFormFieldRule = {
    required: boolean
    maximumLength: number
    requiredMessage: string
}

export type TypeContactFormSettings = {
    title: string
    note: string
    submitLabel: string
    topics: Array<CONTACT_TOPIC>
    showCodeLocationField: boolean
}

export type TypeContactFormSubmission = {
    formKind: CONTACT_FORM_KIND
    fieldValues: Record<TypeContactFormFieldName, string>
    honeypotValue: string
}

export type TypeContactFormResult = {
    success: boolean
    errorMessage: string
}
