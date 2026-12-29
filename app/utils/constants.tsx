import type {TypeChessBoardPiece} from '@/SharedTypes'
import type {ReactElement} from 'react'
import BishopIcon from './icons/bishopIcon'
import KingIcon from './icons/kingIcon'
import KnightIcon from './icons/knightIcon'
import PawnIcon from './icons/pawnIcon'
import QueenIcon from './icons/queenIcon'
import RookIcon from './icons/rookIcon'

export enum CHESS_PIECE {
    'bishop' = 'bishop',
    'king' = 'king',
    'knight' = 'knight',
    'pawn' = 'pawn',
    'queen' = 'queen',
    'rook' = 'rook',
}

export enum PIECE_COLOR {
    'light' = 'light',
    'muted' = 'muted',
}

export enum HOME_PAGE_APPROACH_STEP_STATUS {
    'draft' = 'draft',
    'hidden' = 'hidden',
    'published' = 'published',
}

export enum HOME_PAGE_SERVICE_STATUS {
    'draft' = 'draft',
    'hidden' = 'hidden',
    'published' = 'published',
}

export const SERVER_URL =
    process.env.GRAPHQL_URL || 'https://api.e4digitalsolutions.com/graphql'

export const HOME_PAGE_ID = 'cG9zdDoyNQ=='

export const ABOUT_PAGE_ID = 'cG9zdDo0MA=='

export const CODE_REVIEW_PAGE_ID = 'cG9zdDo0OA=='

export const SERVICES_PAGE_ID = 'cG9zdDo0OQ=='

export const APPROACH_PAGE_ID = 'cG9zdDo1MA=='

export const INSIGHT_PAGE_ID = 'cG9zdDo1MQ=='

export const CODE_DOCTORS_SLUG = 'code-doctors'

export const COMPANY_NAME = 'E4 Digital Solutions'

export const MENU_PAGE_LINKS = [
    {id: 'services-page', link: '/services', title: 'Services'},
    {id: 'approach-page', link: '/approach', title: 'Approach'},
    {id: 'insight-page', link: '/insight', title: 'Insight'},
    {id: 'about-page', link: '/about', title: 'About'},
]

export const RETURN_TO_HOME_LINK = {
    id: 'return-to-home-link',
    link: '/',
    title: 'Return to Home >',
}

export const BACK_TO_INSIGHT_LINK = {
    id: 'back-to-insight-link',
    link: '/insight',
    title: '< Back to Insight',
}

export const MORE_ARTICLES_COUNT = 2

export const START_CONVERSATION_LINK = {
    id: 'start-conversation-link',
    link: '/contact',
    title: 'Start a conversation',
}

export const SEE_SERVICES_LINK = {
    id: 'see-services-link',
    link: '/services',
    title: 'See our services',
}

export const SEE_APPROACH_LINK = {
    id: 'see-approach-link',
    link: '/approach',
    title: 'See our approach',
}

export const BOOK_CODE_REVIEW_LINK = {
    id: 'book-code-review-link',
    link: '/code-review',
    title: 'Book a code review',
}

export const START_CODE_REVIEW_LINK = {
    id: 'start-code-review-link',
    link: '/code-review',
    title: 'Start with a code review',
}

export const REQUEST_CODE_REVIEW_LINK = {
    id: 'request-code-review-link',
    link: '#review-form',
    title: 'Request a code review',
}

export const ABOUT_CODE_DOCTORS_LINK = {
    id: 'about-code-doctors-link',
    link: '/services#code-doctors',
    title: 'About Code Doctors',
}

export const CHESS_PIECE_ICONS = new Map<CHESS_PIECE, ReactElement>([
    [CHESS_PIECE.bishop, <BishopIcon key={`${CHESS_PIECE.bishop}`} />],
    [CHESS_PIECE.king, <KingIcon key={`${CHESS_PIECE.king}`} />],
    [CHESS_PIECE.knight, <KnightIcon key={`${CHESS_PIECE.knight}`} />],
    [CHESS_PIECE.pawn, <PawnIcon key={`${CHESS_PIECE.pawn}`} />],
    [CHESS_PIECE.queen, <QueenIcon key={`${CHESS_PIECE.queen}`} />],
    [CHESS_PIECE.rook, <RookIcon key={`${CHESS_PIECE.rook}`} />],
])

export const CHESS_BOARD_FILES: Array<string> = [
    'a',
    'b',
    'c',
    'd',
    'e',
    'f',
    'g',
    'h',
]

export const CHESS_BOARD_RANKS: Array<number> = [8, 7, 6, 5, 4, 3, 2, 1]

export const CHESS_BOARD_PIECES: Array<TypeChessBoardPiece> = [
    {
        square: 'd6',
        chessPiece: CHESS_PIECE.knight,
        pieceColor: PIECE_COLOR.light,
        highlighted: true,
    },
    {
        square: 'e5',
        chessPiece: CHESS_PIECE.pawn,
        pieceColor: PIECE_COLOR.muted,
        highlighted: false,
    },
    {
        square: 'f7',
        chessPiece: CHESS_PIECE.king,
        pieceColor: PIECE_COLOR.muted,
        highlighted: true,
    },
    {
        square: 'c4',
        chessPiece: CHESS_PIECE.bishop,
        pieceColor: PIECE_COLOR.light,
        highlighted: false,
    },
    {
        square: 'g4',
        chessPiece: CHESS_PIECE.rook,
        pieceColor: PIECE_COLOR.light,
        highlighted: false,
    },
    {
        square: 'b6',
        chessPiece: CHESS_PIECE.pawn,
        pieceColor: PIECE_COLOR.muted,
        highlighted: false,
    },
    {
        square: 'e3',
        chessPiece: CHESS_PIECE.queen,
        pieceColor: PIECE_COLOR.light,
        highlighted: false,
    },
]

export const BLOCKED_HTML_TAGS = new Set([
    'script',
    'style',
    'object',
    'embed',
    'applet',
    'base',
    'link',
    'meta',
    'form',
    'input',
    'button',
    'textarea',
    'select',
    'frame',
    'frameset',
    'noscript',
    'template',
])

export const ALLOWED_IFRAME_HOSTS = new Set([
    'www.youtube.com',
    'youtube.com',
    'www.youtube-nocookie.com',
    'player.vimeo.com',
    'player.twitch.tv',
])

export const URL_HTML_ATTRIBUTES = new Set([
    'href',
    'src',
    'action',
    'formaction',
    'xlink:href',
    'poster',
    'background',
])

export const IGNORED_URL_CHARACTERS = /[\u0000- \u007f-\u009f]/g
