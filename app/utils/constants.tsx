import type {TypeChessBoardPiece, TypePageLink} from '@/app/SharedTypes'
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

export const CMS_ORIGIN = 'https://api.e4digitalsolutions.com'

export const SERVER_URL = `${CMS_ORIGIN}/graphql`

export const HOME_PAGE_ID = 'cG9zdDoyNQ=='

export const HOME_PAGE_PATH = '/'

export const COMPANY_NAME = 'E4 Digital Solutions'

export const SITE_DESCRIPTION =
    'E4 Digital Solutions builds AI solutions, adds AI to existing ' +
    'software and reviews code.'

export const PAGE_ERROR_TITLE = 'This page could not load.'

export const PAGE_ERROR_MESSAGE = 'Please come back in a few minutes.'

export const GLOBAL_ERROR_TITLE = `Sorry, ${COMPANY_NAME} could not load.`

export const HEADER_LOGO_TEXT = 'E4 Digital'

export const SERVICES_PAGE: TypePageLink = {
    id: 'services-page-link',
    link: '/services',
    title: 'Services',
    __typename: 'MenuItem',
}

export const APPROACH_PAGE: TypePageLink = {
    id: 'approach-page-link',
    link: '/approach',
    title: 'Approach',
    __typename: 'MenuItem',
}

export const INSIGHT_PAGE: TypePageLink = {
    id: 'insight-page-link',
    link: '/insight',
    title: 'Insight',
    __typename: 'MenuItem',
}

export const ABOUT_PAGE: TypePageLink = {
    id: 'about-page-link',
    link: '/about',
    title: 'About',
    __typename: 'MenuItem',
}

export const MENU_PAGE_LINKS: Array<TypePageLink> = [
    SERVICES_PAGE,
    APPROACH_PAGE,
    INSIGHT_PAGE,
    ABOUT_PAGE,
]

export const FOOTER_LINK_SEPARATOR = '·'

export const CALL_TO_ACTION_ARROW = '→'

export const START_CONVERSATION_LINK: TypePageLink = {
    id: 'start-conversation-link',
    link: '/contact',
    title: 'Start a conversation',
    __typename: 'MenuItem',
}

export const BOOK_CODE_REVIEW_LINK: TypePageLink = {
    id: 'book-code-review-link',
    link: '/code-review',
    title: 'Book a code review',
    __typename: 'MenuItem',
}

export const MAIN_NAVIGATION_LABEL = 'Main'

export const FOOTER_NAVIGATION_LABEL = 'Footer'

export const NAVIGATION_MENU_PANEL_ID = 'navigation-menu-panel'

export const OPEN_NAVIGATION_MENU_LABEL = 'Open menu'

export const CLOSE_NAVIGATION_MENU_LABEL = 'Close menu'

export const EMPTY_SERVICES_MESSAGE = 'Our services are coming soon.'

export const EMPTY_APPROACH_STEPS_MESSAGE = 'Our approach is coming soon.'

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
    'animate',
    'animatemotion',
    'animatetransform',
    'applet',
    'base',
    'button',
    'embed',
    'form',
    'frame',
    'frameset',
    'input',
    'link',
    'meta',
    'noscript',
    'object',
    'script',
    'select',
    'set',
    'style',
    'template',
    'textarea',
])

export const ALLOWED_IFRAME_HOSTS = new Set([
    'player.vimeo.com',
    'www.youtube-nocookie.com',
    'www.youtube.com',
    'youtube.com',
])

export const URL_HTML_ATTRIBUTES = new Set([
    'action',
    'background',
    'formaction',
    'href',
    'poster',
    'src',
    'xlink:href',
])

export const IGNORED_URL_CHARACTERS = /[\u0000- \u007f-\u009f]/g

export const POST_DATE_FORMAT: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
    year: 'numeric',
}

export const LINK_HTML_ATTRIBUTES = new Set(['href', 'rel', 'target'])

export const NEW_TAB_TARGET = '_blank'

export const NEW_TAB_REL_TOKENS: Array<string> = ['noopener', 'noreferrer']

export const OPENER_REL_TOKEN = 'opener'

export const DATE_TIME_SEPARATOR = 'T'

export const DATE_TIME_ZONE_PATTERN = /(z|[+-]\d{2}:?\d{2})$/i

export const UTC_TIME_ZONE_SUFFIX = 'Z'

export const URL_LINE_BREAK_CHARACTERS = /[\t\n\r]/g

export const URL_BACKSLASH_CHARACTERS = /\\/g

export const PROTOCOL_RELATIVE_PREFIX = '//'
