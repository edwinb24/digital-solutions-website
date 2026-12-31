import type {
    TypeChessBoardNote,
    TypeChessBoardTexture,
    TypeChessBoardViewRange,
    TypeChessScene,
} from '@/SharedTypes'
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

export const ABOUT_VALUE_LABELS = new Map([
    ['Security first', {fileName: 'Security.tsx', status: 'holes closed'}],
    ['Efficiency', {fileName: 'Efficiency.tsx', status: 'waste removed'}],
    ['Ownership', {fileName: 'Ownership.tsx', status: 'docs handed over'}],
    ['Plain words', {fileName: 'PlainWords.tsx', status: 'costs stated'}],
])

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

export const CHESS_BOARD_NO_VIEWS: TypeChessBoardViewRange = {
    first: CHESS_BOARD_MIDDLE_VIEW,
    last: CHESS_BOARD_MIDDLE_VIEW - 1,
}

export const CHESS_BOARD_LEADING_VIEWS = 5

export const CHESS_BOARD_PICTURES_AT_ONCE = 4

export const CHESS_BOARD_TURN_PER_VIEW = 2

export const CHESS_BOARD_PART_LENGTH = 14

export const CHESS_BOARD_WOOD_CORNER_LENGTH = 8

export const CHESS_BOARD_DRAFT_CORNER_LENGTH = 4

export const CHESS_BOARD_LINE_LENGTH = 12

export const CHESS_BOARD_ATTRIBUTE_LENGTH = 4

export const CHESS_BOARD_BORDER_REACH = 5.6

export const CHESS_BOARD_LIGHT_TEXTURE: TypeChessBoardTexture = {
    layerCount: CHESS_BOARD_VIEW_COUNT,
    pictureShare: 1,
    storageFormat: 'R8',
    textureUnit: 0,
    uniformName: 'lightViews',
}

export const CHESS_BOARD_TINT_TEXTURE: TypeChessBoardTexture = {
    layerCount: CHESS_BOARD_VIEW_COUNT,
    pictureShare: 0.5,
    storageFormat: 'RG8',
    textureUnit: 1,
    uniformName: 'tintViews',
}

export const CHESS_BOARD_DEPTH_TEXTURE: TypeChessBoardTexture = {
    layerCount: CHESS_BOARD_VIEW_COUNT,
    pictureShare: 0.5,
    storageFormat: 'DEPTH_COMPONENT16',
    textureUnit: 2,
    uniformName: 'depthViews',
}

export const CHESS_BOARD_PICTURE_TEXTURE: TypeChessBoardTexture = {
    layerCount: 1,
    pictureShare: 1,
    storageFormat: 'RGBA8',
    textureUnit: 3,
    uniformName: 'pictures',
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

const CHESS_BOARD_ROOK_NOTE = {
    draftText: 'limit requests',
    fileName: 'Rook.tsx',
    finishedBorder: -4.41,
    finishedText: 'requests limited',
    pieceWidth: 0.34,
    place: [-3.46, -3.52, 0.86],
}

const CHESS_BOARD_NOTES: Array<TypeChessBoardNote> = [
    {
        draftText: 'hide API keys',
        fileName: 'King.tsx',
        finishedBorder: -4.45,
        finishedText: 'API keys hidden',
        hasReplacement: false,
        isRightOfPiece: false,
        pieceWidth: 0.28,
        place: [-3.5, 1.53, 1.48],
    },
    {
        ...CHESS_BOARD_ROOK_NOTE,
        hasReplacement: true,
        isRightOfPiece: false,
    },
    {
        ...CHESS_BOARD_ROOK_NOTE,
        hasReplacement: false,
        isRightOfPiece: true,
    },
    {
        draftText: 'check the login',
        fileName: 'King.tsx',
        finishedBorder: 2.55,
        finishedText: 'login checked',
        hasReplacement: false,
        isRightOfPiece: true,
        pieceWidth: 0.28,
        place: [3.5, -2.46, 1.48],
    },
    {
        draftText: 'write the tests',
        fileName: 'Pawn.tsx',
        finishedBorder: 1.55,
        finishedText: '214 tests pass',
        hasReplacement: false,
        isRightOfPiece: true,
        pieceWidth: 0.36,
        place: [2.5, -3.47, 0.17],
    },
]

export const CHESS_BOARD_NOTE_LIMITS = {
    bottomGap: 49,
    buttonWidth: 109,
    screenGap: 16,
    shortestLine: 8,
    topGap: 27,
}

export const CHESS_BOARD_SCENE: TypeChessScene = {
    camera: {
        boardMiddle: [-0.10391, -0.40703, 10.22856],
        middleHeading: 71,
        pictureWidth: 1.802705,
        pitch: 12.5,
    },
    canvasSharpness: 1,
    desktopImage: {
        height: 1152,
        url: '/chess-board/desktop.avif',
        width: 3456,
    },
    isSeeThrough: false,
    lineWidth: 1.1,
    mobileImage: {
        height: 1350,
        url: '/chess-board/mobile.avif',
        width: 1080,
    },
    notes: CHESS_BOARD_NOTES,
    pictures: {
        folder: '/chess-board/color',
        height: 1152,
        stripCount: 4,
        verticalPosition: 0.55,
        width: 3456,
    },
    shapesURL: '/chess-board/shapes.bin',
}

const CHESS_PIECE_CAMERA = {pictureWidth: 0.157804, pitch: -2.48955}

const EMPTY_IMAGE = {
    height: 1,
    url: 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=',
    width: 1,
}

const CHESS_PIECE_IMAGE = {height: 1200, width: 768}

const CHESS_PIECE_PICTURES = {
    height: 1200,
    stripCount: 1,
    verticalPosition: 0.5,
    width: 768,
}

const CHESS_PIECE_SCENE = {
    canvasSharpness: 2,
    isSeeThrough: true,
    lineWidth: 1.7,
    mobileImage: EMPTY_IMAGE,
}

const CHESS_PIECE_NOTE = {hasReplacement: false, isRightOfPiece: true}

const BISHOP_NOTES: Array<TypeChessBoardNote> = [
    {
        ...CHESS_PIECE_NOTE,
        draftText: 'close the gaps',
        fileName: 'Secure.tsx',
        finishedBorder: 2.27,
        finishedText: 'gaps closed',
        pieceWidth: 0.314,
        place: [0, 0, 0.071],
    },
    {
        ...CHESS_PIECE_NOTE,
        draftText: 'cut the delays',
        fileName: 'Efficient.tsx',
        finishedBorder: -0.15,
        finishedText: 'delays cut',
        pieceWidth: 0.104,
        place: [0, 0, 0.538],
    },
    {
        ...CHESS_PIECE_NOTE,
        draftText: 'automate tests',
        fileName: 'BuiltToLast.tsx',
        finishedBorder: -1.56,
        finishedText: 'tests automated',
        pieceWidth: 0.177,
        place: [0, 0, 1.007],
    },
]

const KNIGHT_NOTES: Array<TypeChessBoardNote> = [
    {
        ...CHESS_PIECE_NOTE,
        draftText: 'list the risks',
        fileName: 'Assess.tsx',
        finishedBorder: 2.24,
        finishedText: 'risks listed',
        pieceWidth: 0.341,
        place: [0, 0, 0.064],
    },
    {
        ...CHESS_PIECE_NOTE,
        draftText: 'agree on costs',
        fileName: 'Plan.tsx',
        finishedBorder: 0.97,
        finishedText: 'costs agreed',
        pieceWidth: 0.198,
        place: [-0.14, -0.01, 0.372],
    },
    {
        ...CHESS_PIECE_NOTE,
        draftText: 'test each step',
        fileName: 'Build.tsx',
        finishedBorder: -0.35,
        finishedText: 'each step tested',
        pieceWidth: 0.218,
        place: [-0.09, -0.02, 0.682],
    },
    {
        ...CHESS_PIECE_NOTE,
        draftText: 'write the docs',
        fileName: 'HandOver.tsx',
        finishedBorder: -1.51,
        finishedText: 'docs written',
        pieceWidth: 0.096,
        place: [-0.27, 0, 0.993],
    },
]

const ROOK_NOTES: Array<TypeChessBoardNote> = [
    {
        ...CHESS_PIECE_NOTE,
        draftText: 'connect the AI',
        fileName: 'Integrate.tsx',
        finishedBorder: 2.25,
        finishedText: 'AI connected',
        pieceWidth: 0.318,
        place: [0, 0, 0.054],
    },
    {
        ...CHESS_PIECE_NOTE,
        draftText: 'remove the bugs',
        fileName: 'Fix.tsx',
        finishedBorder: -0.17,
        finishedText: 'bugs removed',
        pieceWidth: 0.17,
        place: [0, 0, 0.46],
    },
    {
        ...CHESS_PIECE_NOTE,
        draftText: 'automate calls',
        fileName: 'Grow.tsx',
        finishedBorder: -1.92,
        finishedText: 'calls automated',
        pieceWidth: 0.248,
        place: [0, 0, 0.868],
    },
]

export const CHESS_PIECE_NOTE_LIMITS = {
    farthestColumn: 200,
    nearestColumn: 150,
    screenGap: 16,
}

export const BISHOP_SCENE: TypeChessScene = {
    ...CHESS_PIECE_SCENE,
    camera: {
        ...CHESS_PIECE_CAMERA,
        boardMiddle: [0, -0.67588, 6.20049],
        middleHeading: 245,
    },
    desktopImage: {
        ...CHESS_PIECE_IMAGE,
        url: '/chess-pieces/bishop/still.avif',
    },
    notes: BISHOP_NOTES,
    pictures: {...CHESS_PIECE_PICTURES, folder: '/chess-pieces/bishop'},
    shapesURL: '/chess-pieces/bishop/shapes.bin',
}

export const KNIGHT_SCENE: TypeChessScene = {
    ...CHESS_PIECE_SCENE,
    camera: {
        ...CHESS_PIECE_CAMERA,
        boardMiddle: [0, -0.60839, 5.58135],
        middleHeading: 255,
    },
    desktopImage: {
        ...CHESS_PIECE_IMAGE,
        url: '/chess-pieces/knight/still.avif',
    },
    notes: KNIGHT_NOTES,
    pictures: {...CHESS_PIECE_PICTURES, folder: '/chess-pieces/knight'},
    shapesURL: '/chess-pieces/knight/shapes.bin',
}

export const ROOK_SCENE: TypeChessScene = {
    ...CHESS_PIECE_SCENE,
    camera: {
        ...CHESS_PIECE_CAMERA,
        boardMiddle: [0, -0.50862, 4.66602],
        middleHeading: 10,
    },
    desktopImage: {
        ...CHESS_PIECE_IMAGE,
        url: '/chess-pieces/rook/still.avif',
    },
    notes: ROOK_NOTES,
    pictures: {...CHESS_PIECE_PICTURES, folder: '/chess-pieces/rook'},
    shapesURL: '/chess-pieces/rook/shapes.bin',
}

const CHESS_BOARD_CAMERA_SHADER = `
const float FARTHEST = 200.0;
const float MIDDLE_VIEW = float(${CHESS_BOARD_MIDDLE_VIEW});
const float NEAREST = 4.0;
const float TURN_PER_VIEW = float(${CHESS_BOARD_TURN_PER_VIEW});

uniform vec3 boardMiddle;
uniform float middleHeading;
uniform vec2 picturePixels;
uniform vec2 pictureSize;
uniform float pitch;

// Turns a direction on the board into the direction that a view shows
vec3 turnDirection(vec3 direction, float view) {
    float heading = radians(
        middleHeading + (view - MIDDLE_VIEW) * TURN_PER_VIEW
    );
    float slant = radians(pitch);
    vec2 ahead = vec2(cos(heading), sin(heading));
    float forward = dot(direction.xy, ahead);

    return vec3(
        dot(direction.xy, vec2(ahead.y, -ahead.x)),
        forward * sin(slant) + direction.z * cos(slant),
        forward * cos(slant) - direction.z * sin(slant)
    );
}

// Finds where the picture shows a point that the camera sees
vec4 showPoint(vec3 seenPoint) {
    float depth = seenPoint.z * (FARTHEST + NEAREST) - 2.0 * FARTHEST * NEAREST;

    return vec4(
        seenPoint.xy * 2.0 / pictureSize,
        depth / (FARTHEST - NEAREST),
        seenPoint.z
    );
}

// Finds where a view shows a point, and how far it is from the camera
vec4 findPlace(vec3 point, float view) {
    return showPoint(boardMiddle + turnDirection(point, view));
}`

const CHESS_BOARD_PART_SHADER = `
const float CHANGE_REACH = 64.0;

uniform float boardTurn;
uniform float verticalPosition;
uniform vec2 visibleShare;

layout(location = 4) in vec4 partPlace;
layout(location = 5) in vec2 partState;

// Turns a direction in the same way as the part
vec3 turnWithPart(vec3 direction) {
    vec2 partAhead = vec2(cos(partPlace.z), sin(partPlace.z));

    return vec3(
        mat2(partAhead, vec2(-partAhead.y, partAhead.x)) * direction.xy,
        direction.z
    );
}

// Puts a corner of the part at its place on the board
vec3 placeCorner(vec3 corner) {
    return turnWithPart(corner) * partPlace.w + vec3(partPlace.xy, 0.0);
}

// Finds where the canvas shows a point, closer to the camera by the lift
vec4 showOnCanvas(vec3 seenPoint, float lift) {
    vec4 place = showPoint(seenPoint);
    vec2 hiddenSide = vec2(0.0, 1.0 - 2.0 * verticalPosition) * place.w;
    float depthPerLift = 2.0 * FARTHEST * NEAREST / (FARTHEST - NEAREST);
    place.xy = (place.xy - hiddenSide) / visibleShare + hiddenSide;
    place.z -= lift * depthPerLift / place.w;

    return place;
}`

const CHESS_BOARD_DRAFT_COLORS_SHADER = `
const vec4 BEYOND_CANVAS = vec4(vec3(2.0), 1.0);
const vec3 GLOW_COLOR = vec3(0.89, 0.55, 0.30);`

export const CHESS_BOARD_WOOD_VERTEX_SHADER = `#version 300 es
precision highp float;
${CHESS_BOARD_CAMERA_SHADER}
${CHESS_BOARD_PART_SHADER}

uniform vec2 loadedViews;
uniform float outlineWidth;

layout(location = 0) in vec4 corner;
layout(location = 1) in vec3 outward;

out vec3 boardPoint;
out float change;
out vec4 firstPlace;
flat out float firstView;
out vec4 secondPlace;
flat out float secondView;
flat out float secondViewShare;

// Puts a corner of a shape on the canvas and on the two nearest pictures
void main() {
    change = corner.w * CHANGE_REACH + partState.x;
    boardPoint = placeCorner(corner.xyz);
    float pixelSize = findPlace(boardPoint, boardTurn).w *
        pictureSize.x / picturePixels.x;
    boardPoint += turnWithPart(outward) * outlineWidth * pixelSize;

    firstView = max(
        min(floor(boardTurn), loadedViews.y - 1.0), loadedViews.x
    );
    secondView = min(firstView + 1.0, loadedViews.y);
    secondViewShare = clamp(boardTurn - firstView, 0.0, 1.0);
    firstPlace = findPlace(boardPoint, firstView);
    secondPlace = findPlace(boardPoint, secondView);

    gl_Position = showOnCanvas(
        boardMiddle + turnDirection(boardPoint, boardTurn), 0.0
    );
}`

export const CHESS_BOARD_DEPTH_FRAGMENT_SHADER = `#version 300 es
// Adds no color, because a depth view keeps only how far the shapes are
void main() {}`

export const CHESS_BOARD_WOOD_FRAGMENT_SHADER = `#version 300 es
precision highp float;
precision highp sampler2DArray;
precision highp sampler2DArrayShadow;
${CHESS_BOARD_CAMERA_SHADER}

const float DOUBTFUL_TRUST = 0.5;
const vec3 DRAFT_COLOR = vec3(0.012, 0.010, 0.008);
const vec3 LIGHT_SHARES = vec3(0.25, 0.5, 0.25);
const float LOWEST_SHARE = 0.001;
const int MORE_PLACES = 128;
const int MORE_VIEWS = 16;
const float PLACE_DISTANCE = 3.0;
const float SURFACE_DEPTH = 0.024;

uniform sampler2DArrayShadow depthViews;
uniform sampler2DArray lightViews;
uniform vec2 loadedViews;
uniform float paperOpacity;
uniform sampler2DArray tintViews;

in vec3 boardPoint;
in float change;
in vec4 firstPlace;
flat in float firstView;
in vec4 secondPlace;
flat in float secondView;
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
    vec2 pixel = floor(spot * picturePixels - 0.5) + 0.5;
    vec2 share = spot * picturePixels - pixel;
    vec2 before = share * (share * (1.0 - 0.5 * share) - 0.5);
    vec2 after = share * share * (0.5 * share - 0.5);
    vec2 middle = 1.0 - before - after;
    vec2 next = share * (0.5 + share * (2.0 - 1.5 * share));
    vec2 beforeSpot = (pixel - 1.0) / picturePixels;
    vec2 middleSpot = (pixel + next / middle) / picturePixels;
    vec2 afterSpot = (pixel + 2.0) / picturePixels;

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

// Tells whether a view shows the surface of a point some pixels beside it
bool isSurfaceBeside(vec4 place, float view, float pixelDistance) {
    float depthPerPixel = 4.0 * pictureSize.x / picturePixels.x *
        FARTHEST * NEAREST / (FARTHEST - NEAREST);
    float depthReach = pixelDistance * depthPerPixel;
    vec4 nearPlace = place - vec4(0.0, 0.0, depthReach, 0.0);
    vec4 farPlace = place +
        vec4(0.0, 0.0, depthReach + SURFACE_DEPTH * place.w, 0.0);

    return findTrust(nearPlace, view) > 0.0 && findTrust(farPlace, view) == 0.0;
}

// Finds a hidden point in another view, or else its surface beside the point
void findHiddenPlace(inout vec4 mainPlace, inout float mainView) {
    for (int searchedCount = 0; searchedCount < MORE_VIEWS; searchedCount++) {
        float viewDistance = float(searchedCount / 2 + 1);
        float view = searchedCount % 2 == 0
            ? firstView - viewDistance
            : secondView + viewDistance;
        vec4 place = findPlace(boardPoint, view);
        bool isLoadedView = view >= loadedViews.x && view <= loadedViews.y;
        if (isLoadedView && findTrust(place, view) > 0.0) {
            mainPlace = place;
            mainView = view;
            return;
        }
    }

    for (int searchedCount = 0; searchedCount < MORE_PLACES; searchedCount++) {
        bool isFirst = searchedCount % 2 == 0;
        float pixelDistance = float(searchedCount / 4 + 1) * PLACE_DISTANCE;
        float side = searchedCount % 4 < 2 ? 1.0 : -1.0;
        float view = isFirst ? firstView : secondView;
        vec4 place = isFirst ? firstPlace : secondPlace;
        place.x += side * pixelDistance * 2.0 / picturePixels.x * place.w;
        if (isSurfaceBeside(place, view, pixelDistance)) {
            mainPlace = place;
            mainView = view;
            return;
        }
    }
}

// Blends the pictures of the two nearest views into the view between them
vec3 findWoodColor() {
    vec2 trust = vec2(
        findTrust(firstPlace, firstView), findTrust(secondPlace, secondView)
    );
    bool isHidden = trust.x + trust.y == 0.0;
    vec2 viewShares = vec2(1.0 - secondViewShare, secondViewShare);
    vec2 shares = (isHidden ? vec2(1.0) : trust) *
        max(viewShares, LOWEST_SHARE);
    bool isFirstMain = shares.x > shares.y;
    vec4 mainPlace = isFirstMain ? firstPlace : secondPlace;
    float mainView = isFirstMain ? firstView : secondView;
    vec4 sidePlace = isFirstMain ? secondPlace : firstPlace;
    vec2 sideSpot = sidePlace.xy / sidePlace.w * 0.5 + 0.5;
    float sideLight = readPixelLight(
        sideSpot.x, sideSpot.y, isFirstMain ? secondView : firstView
    );
    float sideShare = min(shares.x, shares.y) / (shares.x + shares.y);
    if (isHidden) {
        findHiddenPlace(mainPlace, mainView);
        sideShare = 0.0;
    }
    bool isBelowPicture = mainPlace.y < -mainPlace.w;
    vec3 color = isBelowPicture ? DRAFT_COLOR : readColor(mainPlace, mainView);

    return color + (sideLight - dot(color, LIGHT_SHARES)) * sideShare;
}

// Shows the wood, or the dark paper of the draft where there is no wood yet
void main() {
    float woodShare = smoothstep(-1.0, 1.0, change);
    vec3 woodColor = woodShare > 0.0 ? findWoodColor() : DRAFT_COLOR;
    pixelColor = mix(
        vec4(DRAFT_COLOR, 1.0) * paperOpacity, vec4(woodColor, 1.0), woodShare
    );
}`

export const CHESS_BOARD_DRAFT_VERTEX_SHADER = `#version 300 es
precision highp float;
${CHESS_BOARD_CAMERA_SHADER}
${CHESS_BOARD_PART_SHADER}
${CHESS_BOARD_DRAFT_COLORS_SHADER}

const float LIFT = 0.04;

layout(location = 0) in vec4 corner;

flat out float change;
out vec3 seenPoint;
flat out float tone;

// Puts a corner of a dark draft shape on the canvas, just in front of the wood
void main() {
    change = corner.w * CHANGE_REACH + partState.x;
    tone = partState.y;
    seenPoint = boardMiddle +
        turnDirection(placeCorner(corner.xyz), boardTurn);
    gl_Position = change < 1.0
        ? showOnCanvas(seenPoint, LIFT)
        : BEYOND_CANVAS;
}`

export const CHESS_BOARD_DRAFT_FRAGMENT_SHADER = `#version 300 es
precision highp float;
${CHESS_BOARD_DRAFT_COLORS_SHADER}

const vec3 BLACK_COLOR = vec3(0.075, 0.045, 0.030);
const float GLOW_STRENGTH = 0.8;
const float SMALLEST_LIGHT = 0.3;
const vec3 WHITE_COLOR = vec3(0.098, 0.080, 0.062);

flat in float change;
in vec3 seenPoint;
flat in float tone;

out vec4 pixelColor;

// Colors a triangle of a draft piece, which glows just before it becomes wood
void main() {
    vec3 facing = normalize(cross(dFdx(seenPoint), dFdy(seenPoint)));
    float sideShare = 1.0 - abs(dot(facing, normalize(seenPoint)));
    float light = mix(SMALLEST_LIGHT, 1.0, sideShare);
    vec3 color = mix(
        mix(WHITE_COLOR, BLACK_COLOR, tone) * light,
        GLOW_COLOR,
        smoothstep(-1.0, 0.0, change) * GLOW_STRENGTH
    );
    float opacity = 1.0 - smoothstep(0.0, 1.0, change);
    pixelColor = vec4(color * opacity, opacity);
}`

export const CHESS_BOARD_LINE_VERTEX_SHADER = `#version 300 es
precision highp float;
${CHESS_BOARD_CAMERA_SHADER}
${CHESS_BOARD_PART_SHADER}
${CHESS_BOARD_DRAFT_COLORS_SHADER}

const float GLOW_REACH = 0.6;
const float GLOW_WIDTH = 0.6;
const float LIFT = 0.055;
const float SMALLEST_LENGTH = 0.000001;

uniform float canvasWidth;
uniform float pictureLineWidth;

layout(location = 0) in vec4 firstEnd;
layout(location = 1) in vec4 secondEnd;
layout(location = 2) in vec3 lineStyle;

out float draftShare;
flat out float endReach;
flat out float glow;
flat out float glowReach;
out float halfWidth;
flat out float lineLength;
out float pixelsPerUnit;
out vec2 spot;
flat out float tone;

// Makes a strip of a line, as wide as the canvas needs for smooth sides
void main() {
    float isSecondEnd = float(gl_VertexID >> 1);
    float onSide = float(gl_VertexID & 1) * 2.0 - 1.0;
    float beyondEnd = isSecondEnd * 2.0 - 1.0;
    vec2 endChanges = vec2(firstEnd.w, secondEnd.w) * CHANGE_REACH +
        partState.x;
    float lastChange = min(endChanges.x, endChanges.y);
    float earlierChange = lastChange + lineStyle.x * CHANGE_REACH;
    float flatWidth = lineStyle.y * partPlace.w;
    bool isFlat = flatWidth > 0.0;
    tone = partState.y;
    glow = lineStyle.x > 0.0
        ? smoothstep(-1.0, 1.0, earlierChange) -
            smoothstep(-1.0, 1.0, lastChange)
        : 0.0;
    if (lastChange >= 1.0) {
        gl_Position = BEYOND_CANVAS;
        return;
    }

    vec3 firstPoint = placeCorner(firstEnd.xyz);
    vec3 line = placeCorner(secondEnd.xyz) - firstPoint;
    lineLength = max(length(line), SMALLEST_LENGTH);
    vec3 along = line / lineLength;
    vec3 seenAlong = turnDirection(along, boardTurn);
    vec3 seenPoint = boardMiddle +
        turnDirection(firstPoint + line * isSecondEnd, boardTurn);
    vec3 across = isFlat
        ? turnDirection(vec3(-along.y, along.x, 0.0), boardTurn)
        : normalize(cross(seenAlong, seenPoint) + SMALLEST_LENGTH);

    vec2 slope = seenPoint.xy / seenPoint.z;
    vec2 shownAlong = normalize(
        seenAlong.xy - slope * seenAlong.z + SMALLEST_LENGTH
    );
    vec2 shownAcross = (across.xy - slope * across.z) / seenPoint.z;
    float pictureCanvasWidth = canvasWidth / visibleShare.x;
    pixelsPerUnit = abs(shownAlong.x * shownAcross.y -
        shownAlong.y * shownAcross.x) * pictureCanvasWidth / pictureSize.x;

    float wantedWidth = isFlat
        ? flatWidth * (1.0 + glow * GLOW_WIDTH)
        : pictureLineWidth * pictureCanvasWidth / picturePixels.x /
            pixelsPerUnit;
    halfWidth = max(wantedWidth, 0.5 / pixelsPerUnit);
    endReach = isFlat ? 0.0 : halfWidth;
    glowReach = isFlat && glow > 0.0 ? GLOW_REACH : 0.0;
    draftShare = 1.0 - smoothstep(
        -1.0, 1.0, isSecondEnd > 0.0 ? endChanges.y : endChanges.x
    );
    draftShare *= lineStyle.z * wantedWidth / halfWidth;

    spot = vec2(
        lineLength * isSecondEnd + beyondEnd * max(endReach, glowReach),
        onSide * max(halfWidth + 0.5 / pixelsPerUnit, glowReach)
    );
    seenPoint += across * spot.y +
        seenAlong * (spot.x - lineLength * isSecondEnd);
    gl_Position = showOnCanvas(seenPoint, LIFT);
}`

export const CHESS_BOARD_LINE_FRAGMENT_SHADER = `#version 300 es
precision highp float;
${CHESS_BOARD_DRAFT_COLORS_SHADER}

const vec3 BLACK_LINE_COLOR = vec3(0.737, 0.443, 0.224);
const vec3 HALO_COLOR = vec3(0.88, 0.43, 0.18);
const float HALO_STRENGTH = 0.42;
const vec3 WHITE_LINE_COLOR = vec3(0.773, 0.729, 0.675);

in float draftShare;
flat in float endReach;
flat in float glow;
flat in float glowReach;
in float halfWidth;
flat in float lineLength;
in float pixelsPerUnit;
in vec2 spot;
flat in float tone;

out vec4 pixelColor;

// Colors a line with smooth sides, and the light round a line that glows
void main() {
    float beyondLine = max(-spot.x, spot.x - lineLength);
    float coverage = clamp(
        (halfWidth - abs(spot.y)) * pixelsPerUnit + 0.5, 0.0, 1.0
    );
    float opacity = coverage * step(beyondLine, endReach) *
        max(draftShare, glow);
    vec3 color = mix(
        mix(WHITE_LINE_COLOR, BLACK_LINE_COLOR, tone), GLOW_COLOR, glow
    ) * opacity;

    if (glowReach > 0.0) {
        float nearness = max(1.0 - abs(spot.y) / glowReach, 0.0);
        float alongShare = smoothstep(-glowReach, glowReach, spot.x) -
            smoothstep(-glowReach, glowReach, spot.x - lineLength);
        color += HALO_COLOR * glow * HALO_STRENGTH * alongShare *
            pow(nearness, 4.0);
    }
    pixelColor = vec4(color, opacity);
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
