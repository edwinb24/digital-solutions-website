import type {
    TypeChessBoardNote,
    TypeChessBoardNotePlace,
    TypeChessBoardNoteWidths,
    TypeChessBoardPart,
    TypeChessBoardShapes,
    TypeChessBoardViewRange,
    TypeChessScene,
} from '@/SharedTypes'
import {
    CHESS_BOARD_BORDER_REACH,
    CHESS_BOARD_DRAFT_CORNER_LENGTH,
    CHESS_BOARD_LINE_LENGTH,
    CHESS_BOARD_MIDDLE_VIEW,
    CHESS_BOARD_NOTE_LIMITS,
    CHESS_BOARD_PART_LENGTH,
    CHESS_BOARD_PICTURES_AT_ONCE,
    CHESS_BOARD_TURN_PER_VIEW,
    CHESS_BOARD_VIEW_COUNT,
    CHESS_BOARD_WOOD_CORNER_LENGTH,
    CHESS_PIECE_NOTE_LIMITS,
} from '@/utils/constants'

// Builds the address of a picture that shows one view of the chessboard
export const buildBoardPictureURL = (
    folder: string,
    viewIndex: number,
): string => `${folder}/view-${String(viewIndex + 1).padStart(2, '0')}.avif`

// Adds a view to the start or the end of a range of views
export const addBoardView = (
    {first, last}: TypeChessBoardViewRange,
    viewIndex: number,
): TypeChessBoardViewRange => ({
    first: Math.min(first, viewIndex),
    last: Math.max(last, viewIndex),
})

// Finds the views to load next: the middle one, then those toward the mouse
export const findNextViews = (
    loadedViews: TypeChessBoardViewRange,
    mouseTurn: number,
): Array<number> => {
    const lastView = CHESS_BOARD_VIEW_COUNT - 1
    const nextViews: Array<number> = []
    let {first, last} = loadedViews

    while (
        nextViews.length < CHESS_BOARD_PICTURES_AT_ONCE &&
        last - first < lastView
    ) {
        const isStart = last < first
        const isMouseAhead = mouseTurn >= (first + last) / 2 && last < lastView
        const isLastNext = isStart || isMouseAhead || first === 0

        if (isLastNext) last++
        else first--
        nextViews.push(isLastNext ? last : first)
    }

    return nextViews
}

// Limits a turn of the board to the loaded views and a few views beyond them
export const limitBoardTurn = (
    boardTurn: number,
    {first, last}: TypeChessBoardViewRange,
    leadingViews: number,
): number =>
    Math.max(Math.min(boardTurn, last + leadingViews), first - leadingViews)

// Finds how many views the board turns for a mouse position on the screen
export const findBoardTurn = (
    mousePosition: number,
    screenWidth: number,
): number => {
    const mouseShare = Math.min(Math.max(mousePosition / screenWidth, 0), 1)

    return (1 - mouseShare) * (CHESS_BOARD_VIEW_COUNT - 1)
}

// Finds the border between the draft and the wood, from the board's middle
export const findBoardBorder = (boardTurn: number): number =>
    (1 - boardTurn / CHESS_BOARD_MIDDLE_VIEW) * CHESS_BOARD_BORDER_REACH

// Finds how far a part has changed from a draft into wood
export const findPartChange = (
    {changeRate, changeStart}: TypeChessBoardPart,
    border: number,
): number => changeStart - border * changeRate

// Finds the size of a picture of the scene that covers a whole area
export const findCoveringScale = (
    {pictures}: TypeChessScene,
    width: number,
    height: number,
): number => Math.max(width / pictures.width, height / pictures.height)

// Finds where the banner shows a point of the board, and how large
const findBoardSpot = (
    scene: TypeChessScene,
    [rankPlace, filePlace, height]: Array<number>,
    boardTurn: number,
    bannerWidth: number,
    bannerHeight: number,
): {pixelsPerSquare: number; x: number; y: number} => {
    const {camera, pictures} = scene
    const {boardMiddle, middleHeading, pictureWidth, pitch} = camera
    const headingDegrees =
        middleHeading +
        (boardTurn - CHESS_BOARD_MIDDLE_VIEW) * CHESS_BOARD_TURN_PER_VIEW
    const heading = (headingDegrees * Math.PI) / 180
    const slant = (pitch * Math.PI) / 180

    const right = rankPlace * Math.sin(heading) - filePlace * Math.cos(heading)
    const ahead = rankPlace * Math.cos(heading) + filePlace * Math.sin(heading)
    const up = ahead * Math.sin(slant) + height * Math.cos(slant)
    const distance = ahead * Math.cos(slant) - height * Math.sin(slant)

    const pictureScale = findCoveringScale(scene, bannerWidth, bannerHeight)
    const pictureHeight = pictures.height * pictureScale
    const pictureMiddle =
        (bannerHeight - pictureHeight) * pictures.verticalPosition +
        pictureHeight / 2
    const pixelsPerSquare =
        (pictures.width * pictureScale) /
        pictureWidth /
        (boardMiddle[2] + distance)

    return {
        pixelsPerSquare,
        x: bannerWidth / 2 + (boardMiddle[0] + right) * pixelsPerSquare,
        y: pictureMiddle - (boardMiddle[1] + up) * pixelsPerSquare,
    }
}

// Measures the line of a note, and the width that each of its texts needs
export const measureNote = (note: Element): TypeChessBoardNoteWidths => {
    const [, draftText, finishedText] = note.querySelectorAll('p')
    const [, , {clientWidth: lineWidth}] = note.querySelectorAll('span')
    const widestText = Math.max(draftText.clientWidth, finishedText.clientWidth)
    const textGap = note.clientWidth - lineWidth - widestText

    return {
        draftWidth: draftText.clientWidth + textGap,
        finishedWidth: finishedText.clientWidth + textGap,
        lineWidth,
    }
}

// Finds the place and the text of a note, and whether it has free room there
const findNotePlace = (
    scene: TypeChessScene,
    note: TypeChessBoardNote,
    {draftWidth, finishedWidth, lineWidth}: TypeChessBoardNoteWidths,
    boardTurn: number,
    bannerWidth: number,
    bannerHeight: number,
): TypeChessBoardNotePlace => {
    const {finishedBorder, hasReplacement, isRightOfPiece, pieceWidth, place} =
        note
    const {bottomGap, buttonWidth, screenGap, shortestLine, topGap} =
        CHESS_BOARD_NOTE_LIMITS
    const {pixelsPerSquare, x, y} = findBoardSpot(
        scene,
        place,
        boardTurn,
        bannerWidth,
        bannerHeight,
    )
    const bannerMiddle = bannerWidth / 2
    const direction = isRightOfPiece ? 1 : -1
    const pieceDistance = direction * (x - bannerMiddle)
    const pieceSide = pieceDistance + pieceWidth * pixelsPerSquare
    const freeWidth = bannerMiddle - screenGap - pieceSide

    const finishedLead = finishedBorder - findBoardBorder(boardTurn)
    const isFinished = finishedLead > 0
    const textWidth = isFinished ? finishedWidth : draftWidth
    const smoothTextWidth =
        draftWidth +
        (finishedWidth - draftWidth) * Math.min(Math.max(finishedLead, 0), 1)
    const shownLineWidth = Math.min(
        Math.max(freeWidth - smoothTextWidth, shortestLine),
        lineWidth,
    )
    const isClearOfButton =
        pieceDistance >= 0 ||
        (x > 0 && pieceSide + shownLineWidth + textWidth < -buttonWidth)
    const neededWidth = hasReplacement
        ? Math.max(draftWidth, finishedWidth)
        : textWidth

    return {
        isFinished,
        isShown: isClearOfButton && freeWidth - neededWidth >= shortestLine,
        lineScale: shownLineWidth / lineWidth,
        x: bannerMiddle + direction * (pieceSide + shownLineWidth - lineWidth),
        y: Math.min(Math.max(y, topGap), bannerHeight - bottomGap),
    }
}

// Finds the places of the notes in the column on the right of a single piece
const findPieceNotePlaces = (
    scene: TypeChessScene,
    noteWidths: Array<TypeChessBoardNoteWidths>,
    boardTurn: number,
    canvasWidth: number,
    canvasHeight: number,
    sideRoom: number,
): Array<TypeChessBoardNotePlace> => {
    const {farthestColumn, nearestColumn, screenGap} = CHESS_PIECE_NOTE_LIMITS
    const canvasMiddle = canvasWidth / 2
    const textWidths = noteWidths.flatMap(({draftWidth, finishedWidth}) => [
        draftWidth,
        finishedWidth,
    ])
    const columnDistance = Math.min(
        canvasMiddle + sideRoom - screenGap - Math.max(...textWidths),
        farthestColumn,
    )

    return scene.notes.map((note, noteIndex) => {
        const {finishedBorder, pieceWidth, place} = note
        const {lineWidth} = noteWidths[noteIndex]
        const [outlineSpot, axisSpot] = [place, [0, 0, place[2]]].map(spot =>
            findBoardSpot(scene, spot, boardTurn, canvasWidth, canvasHeight),
        )
        const pieceSide =
            outlineSpot.x + pieceWidth * outlineSpot.pixelsPerSquare
        const lineStart = Math.floor(canvasMiddle + columnDistance - lineWidth)

        return {
            isFinished: findBoardBorder(boardTurn) < finishedBorder,
            isShown: columnDistance >= nearestColumn,
            lineScale: (lineStart + lineWidth - pieceSide) / lineWidth,
            x: lineStart,
            y: Math.round(axisSpot.y),
        }
    })
}

// Finds the places of all notes, and shows only one note for each piece
export const findNotePlaces = (
    scene: TypeChessScene,
    noteWidths: Array<TypeChessBoardNoteWidths>,
    boardTurn: number,
    bannerWidth: number,
    bannerHeight: number,
    sideRoom = 0,
): Array<TypeChessBoardNotePlace> => {
    if (scene.isSeeThrough) {
        return findPieceNotePlaces(
            scene,
            noteWidths,
            boardTurn,
            bannerWidth,
            bannerHeight,
            sideRoom,
        )
    }

    const notePlaces = scene.notes.map((note, noteIndex) =>
        findNotePlace(
            scene,
            note,
            noteWidths[noteIndex],
            boardTurn,
            bannerWidth,
            bannerHeight,
        ),
    )

    return notePlaces.map((notePlace, noteIndex) => {
        const isUnusedReplacement =
            scene.notes[noteIndex - 1]?.hasReplacement &&
            notePlaces[noteIndex - 1].isShown

        return {
            ...notePlace,
            isShown: notePlace.isShown && !isUnusedReplacement,
        }
    })
}

// Reads the shapes of the pieces, the board and the table from their file
export const readBoardShapes = (
    shapesFile: ArrayBuffer,
): TypeChessBoardShapes => {
    const lengths = new Uint32Array(shapesFile, 0, 5)
    const [partCount, woodCornerCount, woodTriangleCornerCount] = lengths
    const [draftCornerCount, lineCount] = lengths.subarray(3)
    const partValues = new Float32Array(
        shapesFile,
        lengths.byteLength,
        partCount * CHESS_BOARD_PART_LENGTH,
    )
    const woodCorners = new Int16Array(
        shapesFile,
        partValues.byteOffset + partValues.byteLength,
        woodCornerCount * CHESS_BOARD_WOOD_CORNER_LENGTH,
    )
    const draftCorners = new Int16Array(
        shapesFile,
        woodCorners.byteOffset + woodCorners.byteLength,
        draftCornerCount * CHESS_BOARD_DRAFT_CORNER_LENGTH,
    )
    const lines = new Int16Array(
        shapesFile,
        draftCorners.byteOffset + draftCorners.byteLength,
        lineCount * CHESS_BOARD_LINE_LENGTH,
    )
    const woodTriangles = new Uint16Array(
        shapesFile,
        lines.byteOffset + lines.byteLength,
        woodTriangleCornerCount,
    )
    const parts = Array.from({length: partCount}, (_, partIndex) => {
        const values = partValues.subarray(
            partIndex * CHESS_BOARD_PART_LENGTH,
            (partIndex + 1) * CHESS_BOARD_PART_LENGTH,
        )
        const [firstWoodCorner, partWoodCornerCount] = values
        const [firstDraftCorner, partDraftCornerCount] = values.subarray(2)
        const [firstLine, partLineCount] = values.subarray(4)
        const [changeStart, changeRate, changeSpan, tone] = values.subarray(10)

        return {
            changeRate,
            changeSpan,
            changeStart,
            draftCornerCount: partDraftCornerCount,
            firstDraftCorner,
            firstLine,
            firstWoodCorner,
            lineCount: partLineCount,
            place: [...values.subarray(6, 10)],
            tone,
            woodCornerCount: partWoodCornerCount,
        }
    })

    return {draftCorners, lines, parts, woodCorners, woodTriangles}
}
