import type {TypeChessBoardViews} from '@/SharedTypes'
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

export const CHESS_BOARD_VIEW_COUNT = 31

export const CHESS_BOARD_MIDDLE_VIEW = (CHESS_BOARD_VIEW_COUNT - 1) / 2

export const CHESS_BOARD_COLOR_VIEWS: TypeChessBoardViews = {
    folder: '/chess-board/color',
    height: 800,
    pictureFormat: 'RGBA',
    storageFormat: 'RGBA8',
    uniformName: 'colorViews',
    width: 2400,
}

export const CHESS_BOARD_DEPTH_VIEWS: TypeChessBoardViews = {
    folder: '/chess-board/depth',
    height: 400,
    pictureFormat: 'RED',
    storageFormat: 'R8',
    uniformName: 'depthViews',
    width: 1200,
}

export const CHESS_BOARD_MOBILE_IMAGE = {
    height: 1350,
    url: '/chess-board/mobile.avif',
    width: 1080,
}

export const CHESS_BOARD_MOVEMENT = {
    boardDuration: 3,
    ease: 'power3',
    mouseDuration: 1.2,
}

export const CHESS_BOARD_RESTART_LIMIT = 3

export const CHESS_BOARD_MOVEMENT_MEDIA_QUERY =
    '(hover: hover) and (min-width: 851px) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export const NARROW_SCREEN_MEDIA_QUERY =
    'only screen and (max-width: 850px)'

export const CHESS_BOARD_VERTEX_SHADER = `#version 300 es
precision highp float;
precision highp sampler2DArray;

const vec3 BOARD_MIDDLE = vec3(-0.1039, -0.407, -10.2286);
const float NEAREST_DISTANCE = 4.9;
const vec2 PICTURE_SIZE = vec2(1.8028, 0.601);
const vec3 TURN_AXIS = vec3(0.0, 0.9763, 0.2164);
const float TURN_PER_VIEW = radians(2.0);

const vec3 PLACE_SCALE = vec3(1.0 / PICTURE_SIZE.x, -1.0 / PICTURE_SIZE.y, 1.0);

uniform float boardTurn;
uniform sampler2DArray colorViews;

flat out float firstView;
flat out float secondViewShare;
out vec3 firstRay;
out vec3 secondRay;
flat out vec3 firstShift;
flat out vec3 secondShift;

// Turns a direction around the upright axis of the board
vec3 turnDirection(vec3 direction, float angle) {
    return direction * cos(angle) +
        cross(TURN_AXIS, direction) * sin(angle) +
        TURN_AXIS * dot(TURN_AXIS, direction) * (1.0 - cos(angle));
}

// Finds how much a near point moves in a view that is turned by an angle
vec3 findShift(float angle) {
    vec3 cameraMovement = BOARD_MIDDLE - turnDirection(BOARD_MIDDLE, angle);

    return cameraMovement * PLACE_SCALE / NEAREST_DISTANCE;
}

// Aims a ray for each pixel at the two views beside the turn of the board
void main() {
    vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0;
    vec3 ray = vec3(corner * PICTURE_SIZE * 0.5, -1.0);
    float lastView = float(textureSize(colorViews, 0).z - 1);
    firstView = min(floor(boardTurn), lastView - 1.0);
    secondViewShare = boardTurn - firstView;

    float firstAngle = secondViewShare * TURN_PER_VIEW;
    float secondAngle = (secondViewShare - 1.0) * TURN_PER_VIEW;
    firstRay = turnDirection(ray, firstAngle) * PLACE_SCALE;
    secondRay = turnDirection(ray, secondAngle) * PLACE_SCALE;
    firstShift = findShift(firstAngle);
    secondShift = findShift(secondAngle);
    gl_Position = vec4(corner, 0.0, 1.0);
}`

export const CHESS_BOARD_FRAGMENT_SHADER = `#version 300 es
precision highp float;
precision highp sampler2DArray;

const float FARTHEST_CLOSENESS = 0.14;
const float GAP_TOLERANCE = 0.04;
const float LOWEST_TRUST = 0.002;
const int REFINE_STEPS = 3;
const int SEARCH_STEPS = 10;

uniform sampler2DArray colorViews;
uniform sampler2DArray depthViews;

flat in float firstView;
flat in float secondViewShare;
in vec3 firstRay;
in vec3 secondRay;
flat in vec3 firstShift;
flat in vec3 secondShift;

out vec4 pixelColor;

// Finds where a view shows a point of the ray, and how close it is there
vec3 findPlace(vec3 ray, vec3 shift, float closeness) {
    vec3 point = ray + closeness * shift;

    return vec3(point.xy, closeness) / -point.z + vec3(0.5, 0.5, 0.0);
}

// Measures how far a point of the ray is in front of the surface behind it
float measureGap(vec3 ray, vec3 shift, float closeness, float view) {
    vec3 place = findPlace(ray, shift, closeness);

    return place.z - textureLod(depthViews, vec3(place.xy, view), 0.0).r;
}

// Follows a ray to the first surface, and tells how sure that surface is
vec2 findSurface(vec3 ray, vec3 shift, float view) {
    float frontCloseness = 1.0;
    float frontGap = 1.0;
    float backCloseness = 1.0;
    float backGap = 1.0;

    for (int stepIndex = 0; stepIndex <= SEARCH_STEPS; stepIndex++) {
        float searchedShare = float(stepIndex) / float(SEARCH_STEPS);
        backCloseness = mix(1.0, FARTHEST_CLOSENESS, searchedShare);
        backGap = measureGap(ray, shift, backCloseness, view);
        if (backGap <= 0.0) break;
        frontCloseness = backCloseness;
        frontGap = backGap;
    }
    if (backGap > 0.0) return vec2(backCloseness, 1.0);

    for (int stepIndex = 0; stepIndex < REFINE_STEPS; stepIndex++) {
        float middleCloseness = (frontCloseness + backCloseness) * 0.5;
        float middleGap = measureGap(ray, shift, middleCloseness, view);
        if (middleGap > 0.0) {
            frontCloseness = middleCloseness;
            frontGap = middleGap;
        } else {
            backCloseness = middleCloseness;
            backGap = middleGap;
        }
    }

    return vec2(
        mix(frontCloseness, backCloseness, frontGap / (frontGap - backGap)),
        smoothstep(
            -GAP_TOLERANCE, -GAP_TOLERANCE * 0.5, backGap - frontGap
        )
    );
}

// Reads the color of a surface in a view, with its weight in the blend
vec4 readColor(vec3 ray, vec3 shift, vec2 surface, float view, float share) {
    vec2 place = findPlace(ray, shift, surface.x).xy;
    float trust = place == clamp(place, 0.0, 1.0) ? surface.y : 0.0;
    vec3 color = textureLod(colorViews, vec3(place, view), 0.0).rgb;

    return vec4(color, 1.0) * max(trust, LOWEST_TRUST) * share;
}

// Blends the two views into the exact view between them
void main() {
    float secondView = firstView + 1.0;
    vec2 surface = findSurface(firstRay, firstShift, firstView);
    vec4 firstColor = readColor(
        firstRay, firstShift, surface, firstView, 1.0 - secondViewShare
    );

    float secondGap = measureGap(secondRay, secondShift, surface.x, secondView);
    if (surface.y < 1.0 || abs(secondGap) > GAP_TOLERANCE * 0.4) {
        surface = findSurface(secondRay, secondShift, secondView);
    }
    vec4 blendedColor = firstColor + readColor(
        secondRay, secondShift, surface, secondView, secondViewShare
    );

    pixelColor = vec4(blendedColor.rgb / blendedColor.a, 1.0);
}`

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
