import type {TypeChessBoardPart, TypeChessScene} from '@/SharedTypes'
import {
    addBoardView,
    buildBoardPictureURL,
    findBoardBorder,
    findBoardTurn,
    findCoveringScale,
    findNextViews,
    findNotePlaces,
    findPartChange,
    limitBoardTurn,
    measureNote,
    readBoardShapes,
} from '@/utils/chessBoardHandler'
import {
    BISHOP_SCENE,
    CHESS_BOARD_SCENE,
    KNIGHT_SCENE,
    ROOK_SCENE,
} from '@/utils/constants'
import {readFileSync} from 'node:fs'

const BANNER_HEIGHT = 760
const BUTTON_SIDE = 102
const EVERY_TURN = Array.from({length: 121}, (_, turnIndex) => turnIndex / 4)
const LEFT_EDGE_TURN = 30
const LINE_LENGTH = 12
const LONGEST_CHANGE = 64
const LARGEST_NUMBER = 32767
const MIDDLE_TURN = 15
const NOTE_GAP = 12
const PIECE_HEIGHT = 525
const PIECE_WIDTH = 336
const PICTURE_HEIGHT = 1152
const PICTURE_WIDTH = 3456
const RIGHT_EDGE_TURN = 0
const ROW_HEIGHT = 22
const SCREEN_GAP = 16
const SCREEN_WIDTH = 1600
const WOOD_CORNER_LENGTH = 8

const NARROW_WINDOWS = [
    {letterWidth: 7.64, lineWidth: 16, windowWidth: 900},
    {letterWidth: 7.64, lineWidth: 16, windowWidth: 1280},
    {letterWidth: 7.64, lineWidth: 16, windowWidth: 1440},
]

const WIDE_WINDOWS = [
    {letterWidth: 7.86, lineWidth: 37, windowWidth: 1707},
    {letterWidth: 8.27, lineWidth: 93, windowWidth: 2048},
    {letterWidth: 8.77, lineWidth: 230, windowWidth: 3440},
    {letterWidth: 8.77, lineWidth: 230, windowWidth: 5120},
]

const PIECE_WINDOWS = [
    {letterWidth: 7.64, lineWidth: 16, sideRoom: 208, windowWidth: 1264},
    {letterWidth: 7.86, lineWidth: 36, sideRoom: 204.5, windowWidth: 1700},
    {letterWidth: 8.77, lineWidth: 125, sideRoom: 610, windowWidth: 2509},
    {letterWidth: 7.73, lineWidth: 19, sideRoom: 204.5, windowWidth: 1600},
]

const PIECE_SCENES = [
    {piece: 'bishop', scene: BISHOP_SCENE},
    {piece: 'knight', scene: KNIGHT_SCENE},
    {piece: 'rook', scene: ROOK_SCENE},
]

const shapesFile = Uint8Array.from(
    readFileSync('public/chess-board/shapes.bin'),
).buffer

// Lists the chess pieces, without the board and the table
const listPieces = (): Array<TypeChessBoardPart> =>
    readBoardShapes(shapesFile).parts.filter(({tone}) => Number.isInteger(tone))

// Lists whether the corners of some parts are a draft or wood at a turn
const listCornerStates = (
    parts: Array<TypeChessBoardPart>,
    boardTurn: number,
): Set<string> => {
    const {woodCorners, woodTriangles} = readBoardShapes(shapesFile)
    const cornerStates = parts.flatMap(part => {
        const {firstWoodCorner, woodCornerCount} = part
        const partChange = findPartChange(part, findBoardBorder(boardTurn))
        const cornerIndexes = woodTriangles.subarray(
            firstWoodCorner,
            firstWoodCorner + woodCornerCount,
        )

        return Array.from(cornerIndexes, cornerIndex => {
            const storedChange =
                woodCorners[cornerIndex * WOOD_CORNER_LENGTH + 3]
            const cornerChange =
                partChange + (storedChange / LARGEST_NUMBER) * LONGEST_CHANGE
            if (cornerChange > 1) return 'wood'

            return cornerChange < -1 ? 'draft' : 'changing'
        })
    })

    return new Set(cornerStates)
}

// Gives the notes the widths that a browser measures in a window
const buildNoteWidths = (
    {letterWidth, lineWidth}: {letterWidth: number; lineWidth: number},
    {notes} = CHESS_BOARD_SCENE,
) =>
    notes.map(({draftText, finishedText}) => ({
        draftWidth: `// TODO: ${draftText}`.length * letterWidth + NOTE_GAP,
        finishedWidth: `✓ ${finishedText}`.length * letterWidth + NOTE_GAP,
        lineWidth,
    }))

// Lists the notes that show at a board turn, and the room beside them
const listShownNotes = (
    noteWindow: (typeof WIDE_WINDOWS)[number],
    boardTurn: number,
) => {
    const {lineWidth, windowWidth} = noteWindow
    const noteWidths = buildNoteWidths(noteWindow)
    const notePlaces = findNotePlaces(
        CHESS_BOARD_SCENE,
        noteWidths,
        boardTurn,
        windowWidth,
        BANNER_HEIGHT,
    )

    return notePlaces.flatMap(({isFinished, isShown, x, y}, noteIndex) => {
        const {fileName, isRightOfPiece, place} =
            CHESS_BOARD_SCENE.notes[noteIndex]
        const {draftWidth, finishedWidth} = noteWidths[noteIndex]
        const noteWidth = lineWidth + (isFinished ? finishedWidth : draftWidth)
        const textStart = isRightOfPiece
            ? x + lineWidth + NOTE_GAP
            : x - noteWidth
        const textEnd = isRightOfPiece
            ? x + noteWidth
            : x - lineWidth - NOTE_GAP
        const shownNote = {
            distanceToMiddle: Math.max(
                textStart - windowWidth / 2,
                windowWidth / 2 - textEnd,
            ),
            distanceToBannerEdge: Math.min(
                y - ROW_HEIGHT / 2,
                BANNER_HEIGHT - y - ROW_HEIGHT * 1.5,
            ),
            distanceToWindowEdge: isRightOfPiece
                ? windowWidth - x - noteWidth
                : x - noteWidth,
            fileName,
            isFinished,
            piece: place.join(),
        }

        return isShown ? [shownNote] : []
    })
}

// Finds the places of the notes beside a single piece
const findPieceNotes = (
    scene: TypeChessScene,
    pieceWindow: (typeof PIECE_WINDOWS)[number],
    boardTurn: number,
) =>
    findNotePlaces(
        scene,
        buildNoteWidths(pieceWindow, scene),
        boardTurn,
        PIECE_WIDTH,
        PIECE_HEIGHT,
        pieceWindow.sideRoom,
    )

describe('buildBoardPictureURL', () => {
    it.each([
        ['first', 0, '/chess-board/color/view-01.avif'],
        ['last', 30, '/chess-board/color/view-31.avif'],
    ])('names the file of the %s view', (_, viewIndex, pictureURL) => {
        expect(buildBoardPictureURL('/chess-board/color', viewIndex)).toBe(
            pictureURL,
        )
    })
})

describe('addBoardView', () => {
    it.each([
        ['starts with one view', {first: 15, last: 14}, 15, 15, 15],
        ['grows at its start', {first: 12, last: 18}, 11, 11, 18],
        ['grows at its end', {first: 12, last: 18}, 19, 12, 19],
    ])('%s', (_, loadedViews, viewIndex, first, last) => {
        expect(addBoardView(loadedViews, viewIndex)).toEqual({first, last})
    })
})

describe('findNextViews', () => {
    it.each([
        ['the left', 30, [15, 16, 17, 18]],
        ['the right', 0, [15, 14, 13, 12]],
    ])(
        'starts in the middle and goes toward a mouse at %s',
        (_, mouseTurn, nextViews) => {
            expect(findNextViews({first: 15, last: 14}, mouseTurn)).toEqual(
                nextViews,
            )
        },
    )

    it('adds views on both sides when the mouse is in the middle', () => {
        const nextViews = findNextViews({first: 15, last: 15}, 15)

        expect(nextViews.sort()).toEqual([13, 14, 16, 17])
    })

    it.each([
        ['left', {first: 15, last: 30}, 30, [14, 13, 12, 11]],
        ['right', {first: 0, last: 20}, 0, [21, 22, 23, 24]],
    ])(
        'goes on with the other side when the %s side is complete',
        (_, loadedViews, mouseTurn, nextViews) => {
            expect(findNextViews(loadedViews, mouseTurn)).toEqual(nextViews)
        },
    )

    it.each([
        ['the last two views', {first: 2, last: 30}, [1, 0]],
        ['nothing when all views are loaded', {first: 0, last: 30}, []],
    ])('gives %s', (_, loadedViews, nextViews) => {
        expect(findNextViews(loadedViews, LEFT_EDGE_TURN)).toEqual(nextViews)
    })
})

describe('limitBoardTurn', () => {
    it.each([
        ['stops a turn beyond the last loaded views', 30, 25],
        ['stops a turn beyond the first loaded views', 0, 5],
        ['keeps a turn within the loaded views', 18.4, 18.4],
    ])('%s', (_, boardTurn, limitedTurn) => {
        expect(limitBoardTurn(boardTurn, {first: 10, last: 20}, 5)).toBe(
            limitedTurn,
        )
    })
})

describe('findBoardTurn', () => {
    it.each([
        ['the left edge', 0, 30],
        ['the middle', 800, 15],
        ['a place between two views', 700, 16.875],
        ['the right edge', 1600, 0],
    ])('gives the turn for %s of the screen', (_, mousePosition, turn) => {
        expect(findBoardTurn(mousePosition, SCREEN_WIDTH)).toBe(turn)
    })

    it.each([
        ['left', -40, 30],
        ['right', 1640, 0],
    ])('stops at the last view past the %s edge', (_, mousePosition, turn) => {
        expect(findBoardTurn(mousePosition, SCREEN_WIDTH)).toBe(turn)
    })
})

describe('readBoardShapes', () => {
    it('gives each of the 25 pieces its own square of the board', () => {
        const squares = listPieces().map(({place}) =>
            place.slice(0, 2).map(position => Math.floor(position) + 5),
        )

        expect(new Set(squares.map(String)).size).toBe(25)
        squares.flat().forEach(squareNumber => {
            expect([1, 2, 3, 4, 5, 6, 7, 8]).toContain(squareNumber)
        })
    })

    it('leaves no corner and no line of the file without a part', () => {
        const {draftCorners, lines, parts, woodCorners, woodTriangles} =
            readBoardShapes(shapesFile)

        const lastDraftCorners = parts.map(
            part => part.firstDraftCorner + part.draftCornerCount,
        )
        const lastLines = parts.map(part => part.firstLine + part.lineCount)
        const lastWoodCorners = parts.map(
            part => part.firstWoodCorner + part.woodCornerCount,
        )

        expect(Math.max(...lastDraftCorners)).toBe(draftCorners.length / 4)
        expect(Math.max(...lastLines)).toBe(lines.length / LINE_LENGTH)
        expect(Math.max(...lastWoodCorners)).toBe(woodTriangles.length)
        expect(woodTriangles.toSorted().at(-1)).toBe(
            woodCorners.length / WOOD_CORNER_LENGTH - 1,
        )
    })
})

describe('findPartChange', () => {
    it.each([
        ['wood when the mouse is at the left edge', LEFT_EDGE_TURN, 'wood'],
        ['a draft when it is at the right edge', RIGHT_EDGE_TURN, 'draft'],
    ])('makes the whole picture %s', (_, boardTurn, cornerState) => {
        const {parts} = readBoardShapes(shapesFile)

        const cornerStates = listCornerStates(parts, boardTurn)

        expect(cornerStates).toEqual(new Set([cornerState]))
    })

    it('makes only the right half wood when the mouse is in the middle', () => {
        const rightPieces = listPieces().filter(({place}) => place[0] > 1)
        const leftPieces = listPieces().filter(({place}) => place[0] < -1)

        const rightStates = listCornerStates(rightPieces, MIDDLE_TURN)
        const leftStates = listCornerStates(leftPieces, MIDDLE_TURN)

        expect(rightStates).toEqual(new Set(['wood']))
        expect(leftStates).toEqual(new Set(['draft']))
    })
})

describe('findCoveringScale', () => {
    it.each([
        ['as wide as half the picture', 1728, 576, 0.5],
        ['higher than its width needs', 1728, 1152, 1],
        ['wider than its height needs', 6912, 1152, 2],
    ])('covers an area %s', (_, width, height, scale) => {
        expect(findCoveringScale(CHESS_BOARD_SCENE, width, height)).toBe(scale)
    })
})

describe('measureNote', () => {
    it('measures the line, and each text with its gap to the line', () => {
        const [textWidth, shortTextWidth, textEdges] = [168, 128, 32]
        const lineWidth = 37
        const note = document.createElement('li')
        note.innerHTML =
            '<p></p><p><span></span></p><p><span></span></p><span></span>'
        const [, draftText, finishedText] = note.querySelectorAll('p')
        const elementWidths = new Map<Element, number>([
            [note, textWidth + NOTE_GAP + lineWidth],
            [draftText, textWidth + textEdges],
            [finishedText, shortTextWidth + textEdges],
            [note.lastElementChild!, lineWidth],
        ])
        elementWidths.forEach((clientWidth, element) =>
            Object.defineProperty(element, 'clientWidth', {value: clientWidth}),
        )

        const noteWidths = measureNote(note)

        expect(noteWidths).toEqual({
            draftWidth: textWidth + NOTE_GAP,
            finishedWidth: shortTextWidth + NOTE_GAP,
            lineWidth,
        })
    })
})

describe('findNotePlaces', () => {
    it.each([
        ['left king in the first view', 0, 0, PICTURE_HEIGHT, 855, 416],
        ['left king in the middle view', 0, 15, PICTURE_HEIGHT, 951, 371],
        ['left king in the last view', 0, 30, PICTURE_HEIGHT, 1176, 336],
        ['right king in the middle view', 3, 15, PICTURE_HEIGHT, 2656, 405],
        ['left king in a low banner', 0, 15, BANNER_HEIGHT, 951, 155],
    ])(
        'ends the line of a note close beside the crown of the %s',
        (...setup) => {
            const [, noteIndex, boardTurn, bannerHeight] = setup
            const [crownSide, crownHeight] = setup.slice(4).map(Number)
            const lineWidth = 230
            const {isRightOfPiece} = CHESS_BOARD_SCENE.notes[noteIndex]

            const {lineScale, x, y} = findNotePlaces(
                CHESS_BOARD_SCENE,
                buildNoteWidths({letterWidth: 8.77, lineWidth}),
                boardTurn,
                PICTURE_WIDTH,
                bannerHeight,
            )[noteIndex]

            const hiddenLineWidth = lineWidth * (1 - lineScale)
            const crownDistance = isRightOfPiece
                ? x + hiddenLineWidth - crownSide
                : crownSide - (x - hiddenLineWidth)
            expect(crownDistance).toBeGreaterThan(5)
            expect(crownDistance).toBeLessThan(20)
            expect(Math.abs(y - crownHeight)).toBeLessThan(5)
        },
    )

    it.each(WIDE_WINDOWS)(
        'labels all four pieces at every turn at $windowWidth pixels',
        noteWindow => {
            const labelledPieces = EVERY_TURN.map(boardTurn =>
                listShownNotes(noteWindow, boardTurn).map(({piece}) => piece),
            )

            labelledPieces.forEach(pieces => {
                expect(new Set(pieces).size).toBe(4)
            })
        },
    )

    it.each([...NARROW_WINDOWS, ...WIDE_WINDOWS])(
        'never cuts a note off or repeats it at $windowWidth pixels',
        noteWindow => {
            const shownNotes = EVERY_TURN.map(boardTurn =>
                listShownNotes(noteWindow, boardTurn),
            )

            expect(shownNotes.flat().length).toBeGreaterThan(0)
            shownNotes.forEach(notes => {
                expect(new Set(notes.map(({piece}) => piece)).size).toBe(
                    notes.length,
                )
                notes.forEach(
                    ({distanceToBannerEdge, distanceToWindowEdge}) => {
                        expect(distanceToBannerEdge).toBeGreaterThan(
                            SCREEN_GAP - 0.01,
                        )
                        expect(distanceToWindowEdge).toBeGreaterThan(
                            SCREEN_GAP - 0.01,
                        )
                    },
                )
            })
        },
    )

    it.each([...NARROW_WINDOWS, ...WIDE_WINDOWS])(
        'never covers the button with a note at $windowWidth pixels',
        noteWindow => {
            const shownNotes = EVERY_TURN.flatMap(boardTurn =>
                listShownNotes(noteWindow, boardTurn),
            )

            shownNotes.forEach(({distanceToMiddle}) => {
                expect(distanceToMiddle).toBeGreaterThan(BUTTON_SIDE)
            })
        },
    )

    it.each([
        ['have no room beside their piece', MIDDLE_TURN, ['Rook.tsx']],
        ['have lost their piece', LEFT_EDGE_TURN, ['King.tsx', 'Pawn.tsx']],
    ])(
        'hides the notes that %s in a narrow window',
        (_, boardTurn, fileNames) => {
            const shownNotes = listShownNotes(NARROW_WINDOWS[1], boardTurn)

            expect(shownNotes.map(({fileName}) => fileName)).toEqual(fileNames)
        },
    )

    it.each([
        ['no note', 'at the right edge', 0, [false, false, false, false]],
        ['the right notes', 'in the middle', 15, [false, false, true, true]],
        ['all notes', 'at the left edge', 30, [true, true, true, true]],
    ])(
        'finishes %s when the mouse is %s',
        (_, __, boardTurn, finishedNotes) => {
            const shownNotes = listShownNotes(WIDE_WINDOWS[0], boardTurn)

            expect(shownNotes.map(({isFinished}) => isFinished)).toEqual(
                finishedNotes,
            )
        },
    )

    it.each(PIECE_SCENES)(
        'keeps the notes of the $piece in place while it turns',
        ({scene}) => {
            const placesAtEveryTurn = EVERY_TURN.map(boardTurn =>
                findPieceNotes(scene, PIECE_WINDOWS[1], boardTurn).map(
                    ({x, y}) => `${x.toFixed(3)} ${y.toFixed(3)}`,
                ),
            )

            placesAtEveryTurn.forEach(notePlaces => {
                expect(notePlaces).toEqual(placesAtEveryTurn[0])
            })
        },
    )

    it.each([
        ['first', 0, 98],
        ['middle', 15, 125],
        ['last', 30, 128],
    ])(
        "ends the line of the highest note at the knight's mane in the %s view",
        (_, boardTurn, maneDistance) => {
            const [pieceWindow] = PIECE_WINDOWS
            const {lineWidth} = pieceWindow

            const {lineScale, x} = findPieceNotes(
                KNIGHT_SCENE,
                pieceWindow,
                boardTurn,
            ).at(-1)!

            const lineStart = x + lineWidth * (1 - lineScale)
            const maneGap = lineStart - PIECE_WIDTH / 2 - maneDistance
            expect(maneGap).toBeGreaterThan(5)
            expect(maneGap).toBeLessThan(12)
        },
    )

    it.each(PIECE_WINDOWS)(
        'shows whole notes beside each piece at $windowWidth pixels',
        pieceWindow => {
            const {lineWidth, sideRoom} = pieceWindow

            PIECE_SCENES.forEach(({scene}) => {
                const noteWidths = buildNoteWidths(pieceWindow, scene)
                const notePlaces = findPieceNotes(
                    scene,
                    pieceWindow,
                    MIDDLE_TURN,
                )

                notePlaces.forEach(({isShown, lineScale, x}, noteIndex) => {
                    const {draftWidth, finishedWidth} = noteWidths[noteIndex]
                    const noteEnd =
                        x + lineWidth + Math.max(draftWidth, finishedWidth)
                    expect(isShown).toBe(true)
                    expect(lineScale).toBeGreaterThan(0)
                    expect(PIECE_WIDTH + sideRoom - noteEnd).toBeGreaterThan(
                        SCREEN_GAP - 0.01,
                    )
                })
            })
        },
    )

    it.each(PIECE_SCENES)(
        'hides the notes of the $piece in a window without room for them',
        ({scene}) => {
            const narrowWindow = {...PIECE_WINDOWS[0], sideRoom: 144}

            const notePlaces = findPieceNotes(scene, narrowWindow, MIDDLE_TURN)

            expect(notePlaces.some(({isShown}) => isShown)).toBe(false)
        },
    )

    it.each([
        ['bishop', BISHOP_SCENE, ['Secure.tsx']],
        ['knight', KNIGHT_SCENE, ['Assess.tsx', 'Plan.tsx']],
        ['rook', ROOK_SCENE, ['Integrate.tsx']],
    ])(
        'finishes the notes of the %s from its foot to its head',
        (_, scene, finishedInMiddle) => {
            const fileNames = scene.notes.map(({fileName}) => fileName)

            const [rightEdgeNotes, middleNotes, leftEdgeNotes] = [
                RIGHT_EDGE_TURN,
                MIDDLE_TURN,
                LEFT_EDGE_TURN,
            ].map(boardTurn => {
                const notePlaces = findPieceNotes(
                    scene,
                    PIECE_WINDOWS[1],
                    boardTurn,
                )

                return fileNames.filter(
                    (_, noteIndex) => notePlaces[noteIndex].isFinished,
                )
            })

            expect(rightEdgeNotes).toEqual([])
            expect(middleNotes).toEqual(finishedInMiddle)
            expect(leftEdgeNotes).toEqual(fileNames)
        },
    )
})
