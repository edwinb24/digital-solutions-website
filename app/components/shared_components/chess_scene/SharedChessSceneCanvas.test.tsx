import {CHESS_BOARD_SCENE, ROOK_SCENE} from '@/utils/constants'
import {
    BROKEN_PICTURE,
    createGraphicsCard,
} from '@/utils/test_fixtures/graphicsCardFixture'
import {act, render} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {gsap} from 'gsap'
import {readdirSync, readFileSync} from 'node:fs'
import {clearImmediate, setImmediate} from 'node:timers'
import SharedChessSceneCanvas from './SharedChessSceneCanvas'

const BANNER_HEIGHT = 760
const EVERY_TODO = [
    '// TODO: hide API keys',
    '// TODO: limit requests',
    '// TODO: check the login',
    '// TODO: write the tests',
]
const EVERY_FINISHED_TASK = [
    '✓ API keys hidden',
    '✓ requests limited',
    '✓ login checked',
    '✓ 214 tests pass',
]
const FRAMES_PER_SECOND = 60
const LEFT_EDGE = 0
const LEFT_EDGE_TURN = 30
const LETTER_WIDTH = 7.86
const LINE_WIDTH = 37
const MIDDLE_TURN = 15
const NOTE_GAP = 12
const NOTE_STYLES_FILE =
    'app/components/shared_components/chess_scene/SharedChessSceneNotes.module.css'
const NO_CONNECTION = new Error('No connection')
const OUT_OF_MEMORY = 1285
const PAGE_TURNS = 500
const PICTURE_FILES = readdirSync('public/chess-board/color').map(
    fileName => `/chess-board/color/${fileName}`,
)
const MIDDLE_PICTURE = PICTURE_FILES[MIDDLE_TURN]
const OTHER_PICTURES = PICTURE_FILES.toSpliced(MIDDLE_TURN, 1)
const RIGHT_EDGE = window.innerWidth
const RIGHT_EDGE_TURN = 0
const SHAPES_FILE = '/chess-board/shapes.bin'
const STILL_PICTURE = 'still picture'
const TEXT_EDGES = 32

const shapesFileContent = Uint8Array.from(
    readFileSync(`public${SHAPES_FILE}`),
).buffer

// Describes a browser with a mouse, in which nothing has happened yet
const createBrowser = () => ({
    bannerWidth: 1707,
    brokenFile: '',
    cards: [] as Array<ReturnType<typeof createGraphicsCard>>,
    downloadSignals: [] as Array<AbortSignal>,
    graphicsError: 0,
    heldDownloads: [] as Array<() => void>,
    heldFiles: [] as Array<string>,
    mediaChangeListeners: [] as Array<() => void>,
    openPictureCount: 0,
    requestedFiles: [] as Array<string>,
    sideRoom: 0,
    sizeListeners: [] as Array<() => void>,
})

let browser = createBrowser()

// Gives an element the width that it has in a wide browser window
const findElementWidth = (element: Element): number => {
    if (element.matches('canvas')) return browser.bannerWidth
    if (element.matches('span')) return LINE_WIDTH
    if (element.matches('p')) {
        return element.textContent.length * LETTER_WIDTH + TEXT_EDGES
    }

    const textWidths = Array.from(
        element.querySelectorAll('p'),
        findElementWidth,
    )

    return Math.max(...textWidths) - TEXT_EDGES + NOTE_GAP + LINE_WIDTH
}

// Lets the page measure and draw, unlike jsdom
const setUpScreen = () => {
    jest.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(
        BANNER_HEIGHT,
    )
    jest.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(
        function (this: Element) {
            return findElementWidth(this)
        },
    )
    jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
        function (this: Element) {
            const right = this.matches('section') ? browser.sideRoom : 0

            return {right} as DOMRect
        },
    )
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
        () => {
            const card = createGraphicsCard(browser.graphicsError)
            browser.cards.push(card)

            return card.graphics as unknown as null
        },
    )
    jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(frame =>
        clearImmediate(frame as unknown as NodeJS.Immediate),
    )
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation(
        callback => setImmediate(callback, 0) as unknown as number,
    )
    window.ResizeObserver = jest.fn((reportSize: () => void) => ({
        disconnect: () => {
            browser.sizeListeners = []
        },
        observe: () => {
            browser.sizeListeners.push(reportSize)
            reportSize()
        },
    })) as unknown as typeof ResizeObserver
}

// Lets the page download and unpack the files of the board, unlike jsdom
const setUpDownloads = () => {
    window.fetch = jest.fn(async (fileURL, {signal}) => {
        browser.downloadSignals.push(signal)
        browser.requestedFiles.push(fileURL)
        await new Promise<void>(resolve => {
            if (browser.heldFiles.includes(fileURL)) {
                browser.heldDownloads.push(resolve)
            } else setImmediate(resolve)
        })
        signal.throwIfAborted()
        if (fileURL === browser.brokenFile) throw NO_CONNECTION

        return {
            blob: async () => ({
                arrayBuffer: async () => shapesFileContent,
                pictureURL: fileURL,
            }),
        }
    }) as jest.Mock
    window.createImageBitmap = jest.fn(async ({pictureURL}) => {
        browser.openPictureCount++

        return {
            close: () => {
                browser.openPictureCount--
            },
            pictureURL,
        }
    }) as jest.Mock
}

// Answers the media queries as the browser of this visitor would
const setUpVisitor = ({
    mouse = true,
    reducedMotion = false,
    screenWidth = 1024,
} = {}) => {
    const mediaFeatures: Record<string, boolean> = {
        '(hover: hover)': mouse,
        '(min-width: 851px)': screenWidth >= 851,
        '(pointer: fine)': mouse,
        '(prefers-reduced-motion: no-preference)': !reducedMotion,
    }

    window.matchMedia = jest.fn().mockImplementation((query: string) => ({
        addEventListener: (_: string, changeListener: () => void) => {
            browser.mediaChangeListeners.push(changeListener)
        },
        matches: query
            .split(' and ')
            .every(mediaFeature => mediaFeatures[mediaFeature]),
        removeEventListener: jest.fn(),
    }))
}

// Moves the mouse to a place on the screen
const moveMouse = (clientX: number, clientY = 300) =>
    userEvent.pointer({coords: {clientX, clientY}, target: document.body})

// Stops the clock of the animation, so that only the tests play it
const setUpAnimation = () => {
    jest.spyOn(gsap.ticker, 'wake').mockReturnValue()
    gsap.ticker.sleep()
}

// Plays the animation frame by frame, by default until the board rests
const playAnimation = (seconds = 10) => {
    const startTime = gsap.globalTimeline.time()

    for (let frame = 1; frame <= seconds * FRAMES_PER_SECOND; frame++) {
        gsap.updateRoot(startTime + frame / FRAMES_PER_SECOND)
    }
}

// Gives the page enough turns to finish all that it can start
const passTime = () =>
    act(async () => {
        for (let turnCount = 0; turnCount < PAGE_TURNS; turnCount++) {
            await new Promise(resolve => setImmediate(resolve))
        }
    })

// Lets the browser finish the downloads that it holds back, or most of them
const finishDownloads = (heldFiles: Array<string> = []) => {
    browser.heldFiles = heldFiles
    browser.heldDownloads.forEach(finishDownload => finishDownload())
}

// Changes the visitor's screen while the page is open
const changeVisitor = (visitor: Parameters<typeof setUpVisitor>[0]) => {
    setUpVisitor(visitor)
    browser.mediaChangeListeners.forEach(changeListener => changeListener())
}

// Gives the banner another width, and reports it as a browser does
const changeBannerWidth = (bannerWidth: number) => {
    browser.bannerWidth = bannerWidth
    browser.sizeListeners.forEach(reportSize => reportSize())
}

// Gives the page another free room beside the piece, and reports it
const changeSideRoom = (sideRoom: number) => {
    browser.sideRoom = sideRoom
    browser.sizeListeners.forEach(reportSize => reportSize())
}

// Lets the graphics card fail, as it does when a driver stops
const loseGraphicsCard = async (canvas: HTMLCanvasElement | null) => {
    act(() => {
        canvas?.dispatchEvent(new Event('webglcontextlost'))
    })
    await passTime()
}

// Lists what the newest canvas has shown: turns or the still picture
const listShownTurns = (): Array<number | string> =>
    browser.cards
        .at(-1)!
        .drawings.map(({isStillPicture, woodParts}) =>
            isStillPicture ? STILL_PICTURE : woodParts[0].turn,
        )

// Lists the pictures that the newest canvas used for its last drawing
const listShownPictures = (): Array<string> =>
    browser.cards.at(-1)?.drawings.at(-1)?.pictures ?? []

// Shows the board, and lets it load all the pictures that it can get
const renderBoard = async (pictureCount = PICTURE_FILES.length) => {
    const renderedBoard = render(
        <SharedChessSceneCanvas scene={CHESS_BOARD_SCENE} />,
    )
    await passTime()
    expect(listShownPictures()).toHaveLength(pictureCount)

    return renderedBoard
}

// Lists the texts beside the pieces that the visitor can read
const listReadableTexts = () =>
    Array.from(document.querySelectorAll('li p:not(:first-child)'))
        .filter(noteText => {
            const {opacity} = getComputedStyle(noteText.closest('li')!)
            const {clipPath} = getComputedStyle(noteText)

            return opacity === '1' && clipPath === 'inset(0)'
        })
        .map(({textContent}) => textContent)

describe('SharedChessSceneCanvas', () => {
    beforeAll(() => {
        const noteStyles = document.createElement('style')
        noteStyles.textContent = readFileSync(NOTE_STYLES_FILE, 'utf8')
        document.head.append(noteStyles)
    })

    beforeEach(() => {
        browser = createBrowser()
        setUpAnimation()
        setUpDownloads()
        setUpScreen()
        setUpVisitor()
    })

    afterEach(() => {
        jest.restoreAllMocks()
    })

    it.each([
        ['one way when the mouse is at the left', LEFT_EDGE, LEFT_EDGE_TURN],
        ['the other way when it is at the right', RIGHT_EDGE, RIGHT_EDGE_TURN],
    ])('turns the board %s', async (_, mousePosition, boardTurn) => {
        await renderBoard()

        await moveMouse(mousePosition)
        playAnimation()

        expect(listShownTurns().at(-1)).toBe(boardTurn)
    })

    it('turns the board back when the mouse is in the middle', async () => {
        await renderBoard()
        await moveMouse(LEFT_EDGE)
        playAnimation()

        await moveMouse(RIGHT_EDGE / 2)
        playAnimation()

        expect(listShownTurns().at(-1)).toBe(MIDDLE_TURN)
    })

    it('starts and stops softly, without a jump or a step back', async () => {
        await renderBoard()
        const earlierDrawingCount = listShownTurns().length

        await moveMouse(LEFT_EDGE)
        playAnimation()

        const boardTurns = listShownTurns()
            .slice(earlierDrawingCount)
            .map(Number)
        const turnSteps = boardTurns.map(
            (boardTurn, turnIndex) =>
                boardTurn - (boardTurns[turnIndex - 1] ?? MIDDLE_TURN),
        )
        const longestStep = Math.max(...turnSteps)
        expect(Math.min(...turnSteps)).toBeGreaterThan(0)
        expect(longestStep).toBeLessThan(0.25)
        expect(turnSteps[0]).toBeLessThan(longestStep / 5)
        expect(turnSteps.at(-1)).toBeLessThan(longestStep / 5)
    })

    it('does nothing when the mouse moves only up or down', async () => {
        await renderBoard()
        await moveMouse(LEFT_EDGE, 300)
        playAnimation()
        const drawingCount = listShownTurns().length

        await moveMouse(LEFT_EDGE, 700)
        playAnimation()
        await moveMouse(LEFT_EDGE, 10)
        playAnimation()

        expect(listShownTurns()).toHaveLength(drawingCount)
    })

    it('does nothing when the page scrolls', async () => {
        await renderBoard()
        const drawingCount = listShownTurns().length

        jest.replaceProperty(window, 'scrollY', 600)
        document.dispatchEvent(new Event('scroll', {bubbles: true}))
        playAnimation()

        expect(listShownTurns()).toHaveLength(drawingCount)
    })

    it.each([
        ['left', LEFT_EDGE, 20],
        ['right', RIGHT_EDGE, 10],
    ])(
        'turns at most five views to the %s before more views are ready',
        async (_, mousePosition, boardTurn) => {
            browser.heldFiles = OTHER_PICTURES
            await renderBoard(1)

            await moveMouse(mousePosition)
            playAnimation()

            expect(listShownPictures()).toEqual([MIDDLE_PICTURE])
            expect(listShownTurns().at(-1)).toBe(boardTurn)
        },
    )

    it('goes on toward the mouse as more views arrive', async () => {
        browser.heldFiles = OTHER_PICTURES
        await renderBoard(1)
        await moveMouse(LEFT_EDGE)
        playAnimation()

        finishDownloads(PICTURE_FILES.slice(24))
        await passTime()
        playAnimation()

        expect(listShownPictures().at(-1)).toBe(PICTURE_FILES[23])
        expect(listShownTurns().at(-1)).toBe(28)
    })

    it('follows a mouse that moved before the board was ready', async () => {
        browser.heldFiles = PICTURE_FILES
        render(<SharedChessSceneCanvas scene={CHESS_BOARD_SCENE} />)
        await passTime()

        await moveMouse(LEFT_EDGE)
        finishDownloads()
        await passTime()
        playAnimation()

        expect(listShownTurns().at(-1)).toBe(LEFT_EDGE_TURN)
    })

    it.each([
        ['left', LEFT_EDGE, 30, 0],
        ['right', RIGHT_EDGE, 0, 30],
    ])(
        'loads the views for a mouse at the %s before the others',
        async (_, mousePosition, neededView, otherView) => {
            browser.heldFiles = OTHER_PICTURES
            await renderBoard(1)

            await moveMouse(mousePosition)
            finishDownloads()
            await passTime()

            const {requestedFiles} = browser
            expect(listShownPictures()).toEqual(PICTURE_FILES)
            expect(
                requestedFiles.indexOf(PICTURE_FILES[neededView]),
            ).toBeLessThan(requestedFiles.indexOf(PICTURE_FILES[otherView]))
        },
    )

    it('shows each view with its own picture, also after a turn', async () => {
        browser.heldFiles = OTHER_PICTURES
        await renderBoard(1)

        await moveMouse(LEFT_EDGE)
        playAnimation(0.5)
        finishDownloads()
        await passTime()
        playAnimation()

        const shownPictures = browser.cards[0].drawings.flatMap(
            ({pictures}) => pictures,
        )
        expect(listShownPictures()).toEqual(PICTURE_FILES)
        expect(shownPictures).not.toContain(BROKEN_PICTURE)
        expect(listShownTurns().at(-1)).toBe(LEFT_EDGE_TURN)
    })

    it('downloads each file once and frees each unpacked picture', async () => {
        await renderBoard()

        const {openPictureCount, requestedFiles} = browser
        expect(requestedFiles.toSorted()).toEqual(
            [...PICTURE_FILES, SHAPES_FILE].toSorted(),
        )
        expect(openPictureCount).toBe(0)
    })

    it.each([
        ['at the left edge', LEFT_EDGE, EVERY_FINISHED_TASK],
        ['at the right edge', RIGHT_EDGE, EVERY_TODO],
        [
            'in the middle',
            RIGHT_EDGE / 2,
            [...EVERY_TODO.slice(0, 2), ...EVERY_FINISHED_TASK.slice(2)],
        ],
    ])('labels all four pieces when the mouse is %s', async (...setup) => {
        const [, mousePosition, noteTexts] = setup
        await renderBoard()

        await moveMouse(mousePosition)
        playAnimation()

        expect(listReadableTexts()).toEqual(noteTexts)
    })

    it.each([
        ['in the middle', RIGHT_EDGE / 2, 341, 245],
        ['at the left edge', LEFT_EDGE, 489, 222],
    ])(
        "keeps a note beside its king's crown when the mouse is %s",
        async (_, mousePosition, crownSide, crownHeight) => {
            const {container} = await renderBoard()

            await moveMouse(mousePosition)
            playAnimation()

            const {transform} = container.querySelector('li')!.style
            const [noteSide, noteHeight] = transform
                .match(/-?[\d.]+(?=px)/g)!
                .map(Number)
            expect(crownSide - noteSide).toBeGreaterThan(3)
            expect(crownSide - noteSide).toBeLessThan(14)
            expect(Math.abs(noteHeight - crownHeight)).toBeLessThan(4)
            expect([noteSide, noteHeight].every(Number.isInteger)).toBe(true)
        },
    )

    it.each([
        ['one pixel for each screen pixel', 1, 1707, 760],
        ['more pixels on a sharp screen', 1.25, 2134, 950],
        ['not more pixels than the pictures have', 3, 2587, 1152],
    ])('draws %s', async (_, devicePixelRatio, width, height) => {
        jest.replaceProperty(window, 'devicePixelRatio', devicePixelRatio)

        const {container} = await renderBoard()

        const canvas = container.querySelector('canvas')
        expect(canvas).toHaveAttribute('height', String(height))
        expect(canvas).toHaveAttribute('width', String(width))
    })

    it('draws the board again when the window gets another size', async () => {
        const {container} = await renderBoard()
        const drawingCount = listShownTurns().length

        changeBannerWidth(2560)

        expect(container.querySelector('canvas')).toHaveAttribute(
            'width',
            '2560',
        )
        expect(listShownTurns()).toHaveLength(drawingCount + 1)
    })

    it('shows the notes of a piece only while the page has room', async () => {
        browser.bannerWidth = 336
        browser.sideRoom = 300
        render(
            <section>
                <SharedChessSceneCanvas scene={ROOK_SCENE} />
            </section>,
        )
        await passTime()
        await moveMouse(LEFT_EDGE)
        playAnimation()
        const firstTexts = listReadableTexts()

        changeSideRoom(100)
        const textsWithoutRoom = listReadableTexts()
        changeSideRoom(300)

        expect(firstTexts).toEqual([
            '✓ AI connected',
            '✓ bugs removed',
            '✓ calls automated',
        ])
        expect(textsWithoutRoom).toEqual([])
        expect(listReadableTexts()).toEqual(firstTexts)
    })

    it('never moves a note of a piece while the piece turns', async () => {
        browser.bannerWidth = 336
        browser.sideRoom = 300
        const {container} = render(
            <section>
                <SharedChessSceneCanvas scene={ROOK_SCENE} />
            </section>,
        )
        await passTime()
        const notes = Array.from(container.querySelectorAll('li'))
        const restingPlaces = notes.map(({style}) => style.transform)

        await moveMouse(LEFT_EDGE)
        playAnimation(0.5)
        const turningPlaces = notes.map(({style}) => style.transform)
        const turn = listShownTurns().at(-1)

        expect(turn).toBeGreaterThan(MIDDLE_TURN)
        expect(turn).toBeLessThan(LEFT_EDGE_TURN)
        expect(turningPlaces).toEqual(restingPlaces)
    })

    it('draws nothing while the page is hidden', async () => {
        await renderBoard()
        const drawingCount = listShownTurns().length

        changeBannerWidth(0)

        expect(listShownTurns()).toHaveLength(drawingCount)
    })

    it.each([
        ['prefers reduced motion', {reducedMotion: true}],
        ['has a touch screen', {mouse: false}],
        ['has a narrow screen', {screenWidth: 850}],
    ])('downloads nothing when the visitor %s', async (_, visitor) => {
        setUpVisitor(visitor)

        render(<SharedChessSceneCanvas scene={CHESS_BOARD_SCENE} />)
        await passTime()
        await moveMouse(LEFT_EDGE)
        playAnimation()

        expect(browser.requestedFiles).toEqual([])
        expect(browser.cards).toEqual([])
        expect(listReadableTexts()).toEqual([])
    })

    it('downloads nothing when the browser cannot draw the board', async () => {
        jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
            null,
        )

        render(<SharedChessSceneCanvas scene={CHESS_BOARD_SCENE} />)
        await passTime()
        await moveMouse(LEFT_EDGE)
        playAnimation()

        expect(browser.requestedFiles).toEqual([])
        expect(listReadableTexts()).toEqual([])
    })

    it('goes on with the loaded views when a picture fails', async () => {
        const errorLog = jest.spyOn(console, 'error').mockReturnValue()
        browser.brokenFile = PICTURE_FILES[19]

        render(<SharedChessSceneCanvas scene={CHESS_BOARD_SCENE} />)
        await passTime()
        await moveMouse(LEFT_EDGE)
        playAnimation()

        expect(errorLog).toHaveBeenCalledWith(NO_CONNECTION)
        expect(listShownPictures()).toContain(MIDDLE_PICTURE)
        expect(listShownPictures().at(-1)).toBe(PICTURE_FILES[18])
        expect(listShownTurns().at(-1)).toBe(18)
    })

    it.each([
        ['the shapes do not load', SHAPES_FILE, 0, NO_CONNECTION],
        ['the first picture does not load', MIDDLE_PICTURE, 0, NO_CONNECTION],
        [
            'the graphics card has no memory',
            '',
            OUT_OF_MEMORY,
            'The graphics card has no room.',
        ],
    ])(
        'keeps the still picture when %s',
        async (_, brokenFile, graphicsError, loggedError) => {
            const errorLog = jest.spyOn(console, 'error').mockReturnValue()
            browser.brokenFile = brokenFile
            browser.graphicsError = graphicsError

            render(<SharedChessSceneCanvas scene={CHESS_BOARD_SCENE} />)
            await passTime()
            await moveMouse(LEFT_EDGE)
            playAnimation()

            expect(errorLog.mock.calls).toEqual([[loggedError]])
            expect(browser.cards[0].keptObjects.size).toBe(0)
            expect(listShownTurns().at(-1)).toBe(STILL_PICTURE)
            expect(listReadableTexts()).toEqual([])
        },
    )

    it('shows the still picture when the screen gets narrow', async () => {
        await renderBoard()
        await moveMouse(LEFT_EDGE)
        playAnimation(1)

        changeVisitor({screenWidth: 850})
        changeBannerWidth(850)
        await moveMouse(RIGHT_EDGE)
        playAnimation()

        expect(listShownTurns().at(-1)).toBe(STILL_PICTURE)
        expect(listReadableTexts()).toEqual([])
    })

    it('starts again with a new canvas after a graphics failure', async () => {
        const {container} = await renderBoard()
        const lostCanvas = container.querySelector('canvas')

        await loseGraphicsCard(lostCanvas)
        await moveMouse(LEFT_EDGE)
        playAnimation()

        expect(lostCanvas).not.toBeInTheDocument()
        expect(browser.cards).toHaveLength(2)
        expect(listShownPictures()).toEqual(PICTURE_FILES)
        expect(listShownTurns().at(-1)).toBe(LEFT_EDGE_TURN)
    })

    it('replaces a lost canvas also when the movement is off', async () => {
        const {container} = await renderBoard()
        const lostCanvas = container.querySelector('canvas')
        changeVisitor({screenWidth: 850})

        await loseGraphicsCard(lostCanvas)

        expect(lostCanvas).not.toBeInTheDocument()
        expect(container.querySelector('canvas')).toBeInTheDocument()
    })

    it('starts at most four times when the graphics always fail', async () => {
        const {container} = render(
            <SharedChessSceneCanvas scene={CHESS_BOARD_SCENE} />,
        )
        await passTime()

        for (let failureCount = 0; failureCount < 6; failureCount++) {
            await loseGraphicsCard(container.querySelector('canvas'))
        }

        expect(browser.cards).toHaveLength(4)
    })

    it('frees the graphics card when the visitor leaves', async () => {
        const {unmount} = await renderBoard()
        const [{keptObjects}] = browser.cards
        const usedObjectCount = keptObjects.size

        unmount()

        expect(usedObjectCount).toBeGreaterThan(0)
        expect(keptObjects.size).toBe(0)
    })

    it('stops the downloads quietly when the visitor leaves', async () => {
        const errorLog = jest.spyOn(console, 'error').mockReturnValue()
        browser.heldFiles = OTHER_PICTURES
        const {unmount} = await renderBoard(1)
        const requestCount = browser.requestedFiles.length

        unmount()
        finishDownloads()
        await passTime()

        const {downloadSignals, openPictureCount} = browser
        expect(downloadSignals).toHaveLength(requestCount)
        expect(downloadSignals.every(({aborted}) => aborted)).toBe(true)
        expect(openPictureCount).toBe(0)
        expect(errorLog).not.toHaveBeenCalled()
    })

    it('starts nothing when the visitor leaves at once', async () => {
        const {unmount} = render(
            <SharedChessSceneCanvas scene={CHESS_BOARD_SCENE} />,
        )

        unmount()
        await passTime()

        expect(browser.cards).toEqual([])
        expect(browser.requestedFiles).toEqual([])
    })
})
