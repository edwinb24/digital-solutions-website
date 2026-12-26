import type {
    TypeChessBoardPiece,
    TypeContactFormFieldName,
    TypeContactFormFieldRule,
    TypeContactFormSettings,
    TypePageLink,
} from '@/app/SharedTypes'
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

export enum CONTACT_TOPIC {
    'general-question' = 'general-question',
    'code-review' = 'code-review',
    'ai-integration' = 'ai-integration',
    'new-application' = 'new-application',
}

export enum CONTACT_FORM_KIND {
    'contact' = 'contact',
    'code-review' = 'code-review',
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

export const CONTACT_TOPIC_LABELS: Record<CONTACT_TOPIC, string> = {
    [CONTACT_TOPIC['general-question']]: 'General question',
    [CONTACT_TOPIC['code-review']]: 'Code review',
    [CONTACT_TOPIC['ai-integration']]: 'AI integration',
    [CONTACT_TOPIC['new-application']]: 'New application',
}

export const CONTACT_FORM_SETTINGS: Record<
    CONTACT_FORM_KIND,
    TypeContactFormSettings
> = {
    [CONTACT_FORM_KIND.contact]: {
        title: 'Send us a message',
        note: 'All fields are required unless they say optional.',
        submitLabel: 'Send message',
        topics: [
            CONTACT_TOPIC['general-question'],
            CONTACT_TOPIC['code-review'],
            CONTACT_TOPIC['ai-integration'],
            CONTACT_TOPIC['new-application'],
        ],
        showCodeLocationField: false,
    },
    [CONTACT_FORM_KIND['code-review']]: {
        title: 'Code review request',
        note: 'All fields are required unless they say optional.',
        submitLabel: 'Request a code review',
        topics: [
            CONTACT_TOPIC['code-review'],
            CONTACT_TOPIC['general-question'],
            CONTACT_TOPIC['ai-integration'],
            CONTACT_TOPIC['new-application'],
        ],
        showCodeLocationField: true,
    },
}

export const CONTACT_FORM_FIELD_NAMES: Array<TypeContactFormFieldName> = [
    'name',
    'email',
    'company',
    'topic',
    'codeLocation',
    'message',
]

export const CONTACT_FORM_FIELD_RULES: Record<
    TypeContactFormFieldName,
    TypeContactFormFieldRule
> = {
    name: {
        required: true,
        maximumLength: 100,
        requiredMessage: 'Enter your name.',
    },
    email: {
        required: true,
        maximumLength: 254,
        requiredMessage: 'Enter your email address.',
    },
    company: {
        required: false,
        maximumLength: 100,
        requiredMessage: '',
    },
    topic: {
        required: true,
        maximumLength: 50,
        requiredMessage: 'Choose a topic from the list.',
    },
    codeLocation: {
        required: false,
        maximumLength: 300,
        requiredMessage: 'Tell us where your code is.',
    },
    message: {
        required: true,
        maximumLength: 5000,
        requiredMessage: 'Enter your message.',
    },
}

export const EMAIL_ADDRESS_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const CONTACT_FORM_HONEYPOT_FIELD_NAME = 'website'

export const CONTACT_FORM_NAME_LABEL = 'Name'

export const CONTACT_FORM_EMAIL_LABEL = 'Email'

export const CONTACT_FORM_COMPANY_LABEL = 'Company'

export const CONTACT_FORM_OPTIONAL_LABEL = '(optional)'

export const CONTACT_FORM_TOPIC_LABEL = 'Topic'

export const CONTACT_FORM_CODE_LOCATION_LABEL = 'Where is your code?'

export const CONTACT_FORM_CODE_LOCATION_HELP =
    'For example a GitHub or GitLab repository, or a live web address. Do not send passwords here.'

export const CONTACT_FORM_MESSAGE_LABEL = 'Message'

export const CONTACT_FORM_HONEYPOT_LABEL = 'Website'

export const CONTACT_FORM_PRIVACY_NOTE =
    'We use your details only to reply to you.'

export const CONTACT_FORM_SENDING_LABEL = 'Sending…'

export const CONTACT_FORM_SUCCESS_TITLE = 'Thank you, we will reply soon.'

export const CONTACT_FORM_SUCCESS_TEXT =
    'Your message is on its way to our team.'

export const CONTACT_FORM_SEND_ANOTHER_LABEL = 'Send another message'

export const CONTACT_FORM_INVALID_EMAIL_MESSAGE =
    'Enter an email address like name@example.com.'

export const CONTACT_FORM_INVALID_TOPIC_MESSAGE =
    'Choose a topic from the list.'

export const CONTACT_FORM_TOO_LONG_MESSAGE = 'This field is too long.'

export const CONTACT_FORM_CHECK_FIELDS_MESSAGE =
    'Check the fields marked above, then send the form again.'

export const CONTACT_FORM_FAILED_MESSAGE =
    'Your message could not be sent. Please try again in a few minutes.'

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
