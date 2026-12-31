import type {TypeChessBoardViewRange} from '@/SharedTypes'
import {
    areBoardProgramsReady,
    buildBoardProgram,
    createBoardViews,
    deleteBoardViews,
    drawBoardView,
    prepareBoardProgram,
    sendPictureStrip,
    storeBoardShapes,
    storeBoardView,
} from '@/utils/boardGraphicsHandler'
import {readBoardShapes} from '@/utils/chessBoardHandler'
import {CHESS_BOARD_SCENE, ROOK_SCENE} from '@/utils/constants'
import {readFileSync} from 'node:fs'
import {
    type CardObject,
    createGraphicsCard,
    type DrawnPart,
} from './test_fixtures/graphicsCardFixture'

const LEFT_EDGE_TURN = 30
const MIDDLE_TURN = 15
const ONE_VIEW = {first: 15, last: 15}
const RIGHT_EDGE_TURN = 0

const boardShapes = readBoardShapes(
    Uint8Array.from(readFileSync('public/chess-board/shapes.bin')).buffer,
)

// Builds a program on the stand-in for a graphics card
const buildProgram = (graphics: WebGL2RenderingContext) =>
    buildBoardProgram(graphics, 'vertex shader', 'fragment shader')

// Puts the board on a stand-in for a graphics card, still without its views
const prepareBoard = () => {
    const {drawings, graphics, keptObjects} = createGraphicsCard()
    const visiblePrograms = {
        draftProgram: buildProgram(graphics),
        lineProgram: buildProgram(graphics),
        woodProgram: buildProgram(graphics),
    }
    const viewPrograms = {
        depthProgram: buildProgram(graphics),
        pictureProgram: buildProgram(graphics),
    }
    const views = createBoardViews(graphics, CHESS_BOARD_SCENE)
    const storage = storeBoardShapes(graphics, boardShapes)
    Object.values({...viewPrograms, ...visiblePrograms}).forEach(program =>
        prepareBoardProgram(graphics, program, CHESS_BOARD_SCENE),
    )

    // Draws the board on the canvas, and gives what the canvas shows then
    const drawBoard = (
        boardTurn: number,
        loadedViews: TypeChessBoardViewRange = ONE_VIEW,
    ) => {
        drawBoardView(
            graphics,
            visiblePrograms,
            storage,
            loadedViews,
            boardTurn,
        )

        return drawings.at(-1)!
    }

    // Sends the picture of a view in some strips, and stores the view
    const storeView = (viewIndex: number, stripCount = 1) => {
        const picture = {pictureURL: `picture-${viewIndex}`}

        for (let stripIndex = 0; stripIndex < stripCount; stripIndex++) {
            sendPictureStrip(
                graphics,
                picture as unknown as ImageBitmap,
                CHESS_BOARD_SCENE,
                stripIndex,
                stripCount,
            )
        }
        storeBoardView(
            graphics,
            viewPrograms,
            views,
            storage,
            CHESS_BOARD_SCENE,
            viewIndex,
        )
    }

    return {drawBoard, graphics, keptObjects, storage, storeView, views}
}

// Lists the places of the drawn chess pieces, without the board and the table
const listPiecePlaces = (drawnParts: Array<DrawnPart>) => {
    const piecePlaces = boardShapes.parts
        .filter(({tone}) => Number.isInteger(tone))
        .map(({place}) => String(place))

    return drawnParts
        .map(({place}) => String(place))
        .filter(place => piecePlaces.includes(place))
        .sort()
}

describe('buildBoardProgram', () => {
    it('links a program with both of its shaders', () => {
        const {graphics} = createGraphicsCard()

        const program = buildProgram(graphics)

        expect(
            graphics.getProgramParameter(program, graphics.LINK_STATUS),
        ).toBe(true)
    })

    it('does not fail when the page has lost the graphics card', () => {
        const {graphics} = createGraphicsCard()
        jest.spyOn(graphics, 'createShader').mockReturnValue(null)

        expect(() => buildProgram(graphics)).not.toThrow()
    })
})

describe('areBoardProgramsReady', () => {
    it.each([
        ['true when all programs are complete', true, true],
        ['false when one program is still in work', false, false],
    ])('is %s', (_, isComplete, isReady) => {
        const {graphics} = createGraphicsCard()
        const programs = [
            buildProgram(graphics),
            isComplete ? buildProgram(graphics) : graphics.createProgram(),
        ]

        expect(areBoardProgramsReady(graphics, programs)).toBe(isReady)
    })

    it('is true when the browser cannot tell it', () => {
        const {graphics} = createGraphicsCard()
        const programs = [graphics.createProgram()]
        jest.spyOn(graphics, 'getExtension').mockReturnValue(null)

        expect(areBoardProgramsReady(graphics, programs)).toBe(true)
    })
})

describe('createBoardViews', () => {
    it('reserves the memory of all 31 views before they load', () => {
        const {graphics} = createGraphicsCard()

        const {depthViews, lightViews, tintViews} = createBoardViews(
            graphics,
            CHESS_BOARD_SCENE,
        )

        const layerCounts = [depthViews, lightViews, tintViews].map(
            texture => (texture as unknown as CardObject).layers.length,
        )
        expect(layerCounts).toEqual([31, 31, 31])
    })
})

describe('prepareBoardProgram', () => {
    it.each([
        ['covers the background behind the chessboard', CHESS_BOARD_SCENE, 1],
        ['leaves the background behind a piece visible', ROOK_SCENE, 0],
    ])('%s', (_, scene, paperOpacity) => {
        const {graphics} = createGraphicsCard()
        const program = buildProgram(graphics)

        prepareBoardProgram(graphics, program, scene)

        const {values} = program as unknown as CardObject
        expect(values.paperOpacity).toEqual([paperOpacity])
    })
})

describe('deleteBoardViews', () => {
    it('leaves nothing of the views on the graphics card', () => {
        const {graphics, keptObjects} = createGraphicsCard()
        const views = createBoardViews(graphics, CHESS_BOARD_SCENE)
        const usedObjectCount = keptObjects.size

        deleteBoardViews(graphics, views)

        expect(usedObjectCount).toBeGreaterThan(0)
        expect(keptObjects.size).toBe(0)
    })
})

describe('storeBoardShapes', () => {
    it('puts all shapes and lines on the graphics card', () => {
        const {graphics} = createGraphicsCard()

        const {buffers, parts} = storeBoardShapes(graphics, boardShapes)

        const storedLists = buffers.map(
            buffer => (buffer as unknown as CardObject).content,
        )
        expect(parts).toBe(boardShapes.parts)
        expect(storedLists).toHaveLength(4)
        expect(storedLists).toContain(boardShapes.draftCorners)
        expect(storedLists).toContain(boardShapes.lines)
        expect(storedLists).toContain(boardShapes.woodCorners)
        expect(storedLists).toContain(boardShapes.woodTriangles)
    })
})

describe('storeBoardView', () => {
    it.each([
        ['one piece', 1],
        ['four strips', 4],
    ])('stores the whole picture when it comes in %s', (_, stripCount) => {
        const {drawBoard, storeView} = prepareBoard()

        storeView(15, stripCount)

        expect(drawBoard(MIDDLE_TURN).pictures).toEqual(['picture-15'])
    })

    it('stores each view in its own place', () => {
        const {drawBoard, storeView} = prepareBoard()

        storeView(15)
        storeView(16)
        storeView(14)

        expect(drawBoard(MIDDLE_TURN, {first: 14, last: 16}).pictures).toEqual([
            'picture-14',
            'picture-15',
            'picture-16',
        ])
    })

    it('stores the distance of every part, which tells what is hidden', () => {
        const {storeView, views} = prepareBoard()

        storeView(20)

        const {layers} = views.depthViews as unknown as CardObject
        expect(layers[20]).toHaveLength(boardShapes.parts.length)
    })
})

describe('drawBoardView', () => {
    it.each([
        ['all wood when the mouse is at the left edge', LEFT_EDGE_TURN, 25, 0],
        ['all drafts when it is at the right edge', RIGHT_EDGE_TURN, 0, 25],
    ])('shows the 25 pieces as %s', (_, boardTurn, woodCount, draftCount) => {
        const {drawBoard} = prepareBoard()

        const {draftParts, lineParts, woodParts} = drawBoard(boardTurn)

        expect(listPiecePlaces(woodParts)).toHaveLength(woodCount)
        expect(listPiecePlaces(draftParts)).toHaveLength(draftCount)
        expect(listPiecePlaces(lineParts)).toHaveLength(draftCount)
    })

    it('shows wood on the right and drafts on the left in the middle', () => {
        const {drawBoard} = prepareBoard()

        const {draftParts, woodParts} = drawBoard(MIDDLE_TURN)

        const woodPlaces = woodParts.map(({place}) => place[0])
        const draftPlaces = draftParts.map(({place}) => place[0])
        expect(Math.max(...woodPlaces)).toBeGreaterThan(3)
        expect(Math.min(...woodPlaces)).toBeGreaterThan(-1)
        expect(Math.max(...draftPlaces)).toBeLessThan(1)
        expect(Math.min(...draftPlaces)).toBeLessThan(-3)
    })

    it('draws every part with its own corners and lines', () => {
        const {drawBoard} = prepareBoard()

        const {draftParts, lineParts, woodParts} = drawBoard(MIDDLE_TURN)

        // Finds the part of the shapes file that stands at a place
        const findPart = (drawnPart: DrawnPart) =>
            boardShapes.parts.filter(({place}) => place === drawnPart.place)[0]
        draftParts.forEach(draftPart => {
            const {draftCornerCount, firstDraftCorner} = findPart(draftPart)
            expect(draftPart.firstItem).toBe(firstDraftCorner)
            expect(draftPart.itemCount).toBe(draftCornerCount)
        })
        lineParts.forEach(linePart => {
            const {firstLine, lineCount} = findPart(linePart)
            expect(linePart.firstItem).toBe(firstLine)
            expect(linePart.itemCount).toBe(lineCount)
        })
        woodParts.forEach(woodPart => {
            const {firstWoodCorner, woodCornerCount} = findPart(woodPart)
            expect(woodPart.firstItem).toBe(firstWoodCorner)
            expect(woodPart.itemCount).toBe(woodCornerCount)
        })
    })

    it('shows all parts from the same side', () => {
        const {drawBoard} = prepareBoard()

        const {draftParts, lineParts, woodParts} = drawBoard(17.25)

        const turns = [...draftParts, ...lineParts, ...woodParts].map(
            ({turn}) => turn,
        )
        expect(new Set(turns)).toEqual(new Set([17.25]))
    })
})
