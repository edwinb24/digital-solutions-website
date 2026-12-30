import type {TypeChessBoardTexture} from '@/SharedTypes'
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

export const CHESS_BOARD_PICTURES = {
    folder: '/chess-board/color',
    height: 1152,
    width: 3456,
}

export const CHESS_BOARD_MOBILE_IMAGE = {
    height: 1350,
    url: '/chess-board/mobile.avif',
    width: 1080,
}

export const CHESS_BOARD_SHAPES_URL = '/chess-board/shapes.bin'

export const CHESS_BOARD_PART_LENGTH = 6

export const CHESS_BOARD_CORNER_LENGTH = 6

export const CHESS_BOARD_LIGHT_TEXTURE: TypeChessBoardTexture = {
    height: 1152,
    layerCount: CHESS_BOARD_VIEW_COUNT,
    storageFormat: 'R8',
    textureUnit: 0,
    uniformName: 'lightViews',
    width: 3456,
}

export const CHESS_BOARD_TINT_TEXTURE: TypeChessBoardTexture = {
    height: 576,
    layerCount: CHESS_BOARD_VIEW_COUNT,
    storageFormat: 'RG8',
    textureUnit: 1,
    uniformName: 'tintViews',
    width: 1728,
}

export const CHESS_BOARD_DEPTH_TEXTURE: TypeChessBoardTexture = {
    height: 576,
    layerCount: CHESS_BOARD_VIEW_COUNT,
    storageFormat: 'DEPTH_COMPONENT16',
    textureUnit: 2,
    uniformName: 'depthViews',
    width: 1728,
}

export const CHESS_BOARD_PICTURE_TEXTURE: TypeChessBoardTexture = {
    height: 1152,
    layerCount: 1,
    storageFormat: 'RGBA8',
    textureUnit: 3,
    uniformName: 'pictures',
    width: 3456,
}

export const CHESS_BOARD_OUTLINE_WIDTH = 0.75

export const CHESS_BOARD_HIDDEN_EDGE = {
    depthTolerance: 512,
    outlineWidth: 2,
    slopeTolerance: 2,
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

const CHESS_BOARD_CAMERA = `
const vec3 BOARD_MIDDLE = vec3(-0.10391, -0.40703, 10.22856);
const float FARTHEST = 200.0;
const float LAST_VIEW = 30.0;
const float MIDDLE_HEADING = radians(71.0);
const float MIDDLE_VIEW = 15.0;
const float NEAREST = 4.0;
const vec2 PICTURE_PIXELS = vec2(3456.0, 1152.0);
const vec2 PICTURE_SIZE = vec2(1.802705, 0.600902);
const float PITCH = radians(12.5);
const float TURN_PER_VIEW = radians(2.0);

// Finds where a view shows a point, and how far it is from the camera
vec4 findPlace(vec3 point, float view) {
    float heading = MIDDLE_HEADING + (view - MIDDLE_VIEW) * TURN_PER_VIEW;
    vec2 ahead = vec2(cos(heading), sin(heading));
    float forward = dot(point.xy, ahead);
    vec3 seenPoint = BOARD_MIDDLE + vec3(
        dot(point.xy, vec2(ahead.y, -ahead.x)),
        forward * sin(PITCH) + point.z * cos(PITCH),
        forward * cos(PITCH) - point.z * sin(PITCH)
    );
    float depth = seenPoint.z * (FARTHEST + NEAREST) - 2.0 * FARTHEST * NEAREST;

    return vec4(
        seenPoint.xy * 2.0 / PICTURE_SIZE,
        depth / (FARTHEST - NEAREST),
        seenPoint.z
    );
}`

export const CHESS_BOARD_SHAPE_VERTEX_SHADER = `#version 300 es
precision highp float;
${CHESS_BOARD_CAMERA}

const vec2 HIDDEN_SIDE = vec2(0.0, -0.1);

uniform float boardTurn;
uniform float outlineWidth;
uniform vec2 visibleShare;

layout(location = 0) in vec3 corner;
layout(location = 1) in vec3 outward;
layout(location = 2) in vec4 partPlace;

out vec3 boardPoint;
out vec4 firstPlace;
flat out float firstView;
out vec4 secondPlace;
flat out float secondViewShare;

// Puts a corner of a shape on the canvas and on the two nearest pictures
void main() {
    vec2 partAhead = vec2(cos(partPlace.z), sin(partPlace.z));
    mat2 partTurn = mat2(partAhead, vec2(-partAhead.y, partAhead.x));
    boardPoint = vec3(partTurn * corner.xy, corner.z) * partPlace.w;
    boardPoint.xy += partPlace.xy;
    float pixelSize = findPlace(boardPoint, boardTurn).w *
        PICTURE_SIZE.x / PICTURE_PIXELS.x;
    boardPoint += vec3(partTurn * outward.xy, outward.z) *
        outlineWidth * pixelSize;

    firstView = min(floor(boardTurn), LAST_VIEW - 1.0);
    secondViewShare = boardTurn - firstView;
    firstPlace = findPlace(boardPoint, firstView);
    secondPlace = findPlace(boardPoint, firstView + 1.0);

    gl_Position = findPlace(boardPoint, boardTurn);
    vec2 hiddenSide = HIDDEN_SIDE * gl_Position.w;
    gl_Position.xy = (gl_Position.xy - hiddenSide) / visibleShare + hiddenSide;
}`

export const CHESS_BOARD_DEPTH_FRAGMENT_SHADER = `#version 300 es
void main() {}`

export const CHESS_BOARD_COLOR_FRAGMENT_SHADER = `#version 300 es
precision highp float;
precision highp sampler2DArray;
precision highp sampler2DArrayShadow;
${CHESS_BOARD_CAMERA}

const float DOUBTFUL_TRUST = 0.5;
const float FAR_SHARE = 0.65;
const vec3 LIGHT_SHARES = vec3(0.25, 0.5, 0.25);
const float LOWEST_SHARE = 0.001;
const int MORE_VIEWS = 16;
const float NEAR_SHARE = 0.9;

uniform sampler2DArrayShadow depthViews;
uniform sampler2DArray lightViews;
uniform sampler2DArray tintViews;

in vec3 boardPoint;
in vec4 firstPlace;
flat in float firstView;
in vec4 secondPlace;
flat in float secondViewShare;

out vec4 pixelColor;

// Tells how sure it is that a view shows a point, and nothing hides it
float findTrust(vec4 place, float view) {
    vec3 spot = place.xyz / place.w * 0.5 + 0.5;
    float trust = textureGrad(
        depthViews, vec4(spot.xy, view, spot.z), vec2(0.0), vec2(0.0)
    );

    return spot.xy == clamp(spot.xy, 0.0, 1.0)
        ? max(trust - DOUBTFUL_TRUST, 0.0)
        : 0.0;
}

// Reads the light of one pixel of a picture
float readPixelLight(float across, float up, float view) {
    return textureLod(lightViews, vec3(across, up, view), 0.0).r;
}

// Reads the light between the pixels of a picture without a loss of sharpness
float readLight(vec2 spot, float view) {
    vec2 pixel = floor(spot * PICTURE_PIXELS - 0.5) + 0.5;
    vec2 share = spot * PICTURE_PIXELS - pixel;
    vec2 before = share * (share * (1.0 - 0.5 * share) - 0.5);
    vec2 after = share * share * (0.5 * share - 0.5);
    vec2 middle = 1.0 - before - after;
    vec2 next = share * (0.5 + share * (2.0 - 1.5 * share));
    vec2 beforeSpot = (pixel - 1.0) / PICTURE_PIXELS;
    vec2 middleSpot = (pixel + next / middle) / PICTURE_PIXELS;
    vec2 afterSpot = (pixel + 2.0) / PICTURE_PIXELS;

    float center = middle.x * middle.y;
    vec4 sides = vec4(before, after) * middle.yxyx;
    float light = center * readPixelLight(middleSpot.x, middleSpot.y, view) +
        sides.x * readPixelLight(beforeSpot.x, middleSpot.y, view) +
        sides.y * readPixelLight(middleSpot.x, beforeSpot.y, view) +
        sides.z * readPixelLight(afterSpot.x, middleSpot.y, view) +
        sides.w * readPixelLight(middleSpot.x, afterSpot.y, view);

    return light / (center + sides.x + sides.y + sides.z + sides.w);
}

// Reads the color that a view shows at a place
vec3 readColor(vec4 place, float view) {
    vec2 spot = place.xy / place.w * 0.5 + 0.5;
    vec2 tint = textureLod(tintViews, vec3(spot, view), 0.0).rg - 0.5;

    return readLight(spot, view) +
        vec3(tint.x - tint.y, tint.y, -tint.x - tint.y);
}

// Finds the color of a point that both nearest views hide in another view
vec3 findHiddenColor() {
    for (int searchedCount = 0; searchedCount < MORE_VIEWS; searchedCount++) {
        float viewDistance = float(searchedCount / 2 + 1);
        float view = searchedCount % 2 == 0
            ? firstView - viewDistance
            : firstView + 1.0 + viewDistance;
        vec4 place = findPlace(boardPoint, view);
        bool isKnownView = view >= 0.0 && view <= LAST_VIEW;
        if (isKnownView && findTrust(place, view) > 0.0) {
            return readColor(place, view);
        }
    }

    vec3 firstColor = readColor(firstPlace, firstView);
    vec3 secondColor = readColor(secondPlace, firstView + 1.0);
    float nearestShare = max(1.0 - secondViewShare, secondViewShare);

    return mix(
        min(firstColor, secondColor),
        secondViewShare < 0.5 ? firstColor : secondColor,
        smoothstep(FAR_SHARE, NEAR_SHARE, nearestShare)
    );
}

// Blends the pictures of the two nearest views into the view between them
void main() {
    float secondView = firstView + 1.0;
    vec2 trust = vec2(
        findTrust(firstPlace, firstView), findTrust(secondPlace, secondView)
    );
    if (trust.x + trust.y == 0.0) {
        pixelColor = vec4(findHiddenColor(), 1.0);
        return;
    }

    vec2 viewShares = vec2(1.0 - secondViewShare, secondViewShare);
    vec2 shares = trust * max(viewShares, LOWEST_SHARE);
    bool isFirstMain = shares.x > shares.y;
    vec4 mainPlace = isFirstMain ? firstPlace : secondPlace;
    vec4 sidePlace = isFirstMain ? secondPlace : firstPlace;
    vec2 sideSpot = sidePlace.xy / sidePlace.w * 0.5 + 0.5;
    vec3 color = readColor(mainPlace, isFirstMain ? firstView : secondView);
    float sideLight = readPixelLight(
        sideSpot.x, sideSpot.y, isFirstMain ? secondView : firstView
    );
    float sideShare = min(shares.x, shares.y) / (shares.x + shares.y);
    float lightChange = (sideLight - dot(color, LIGHT_SHARES)) * sideShare;
    pixelColor = vec4(color + lightChange, 1.0);
}`

export const CHESS_BOARD_PICTURE_VERTEX_SHADER = `#version 300 es
out vec2 spot;

// Covers a whole texture, and turns the picture upright for the graphics card
void main() {
    vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0;
    spot = vec2(corner.x, 1.0 - corner.y);
    gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

export const CHESS_BOARD_PICTURE_FRAGMENT_SHADER = `#version 300 es
precision highp float;
precision highp sampler2DArray;

uniform bool isTint;
uniform sampler2DArray pictures;

in vec2 spot;

out vec4 storedValue;

// Splits a picture into its light and its tint, which need less memory
void main() {
    vec3 color = textureLod(pictures, vec3(spot, 0.0), 0.0).rgb;
    float light = dot(color, vec3(0.25, 0.5, 0.25));
    vec2 tint = vec2((color.r - color.b) * 0.5, color.g - light) + 0.5;
    storedValue = isTint ? vec4(tint, 0.0, 1.0) : vec4(light);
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
