import {act, render, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {gsap} from 'gsap'
import {readdirSync} from 'node:fs'
import ChessBoardCanvas from './ChessBoardCanvas'

type BoardPicture = {
    close: () => void
    pictureURL: string
}

type GraphicsProgram = {
    linked: boolean
    shaderCount: number
}

const BROKEN_PICTURE = 'broken picture'
const FRAMES_PER_SECOND = 60
const LEFT_EDGE = 0
const LEFT_EDGE_TURN = 30
const MIDDLE_TURN = 15
const NO_ERROR = 0
const OUT_OF_MEMORY = 1285
const PICTURE_COUNT = 62
const RIGHT_EDGE = window.innerWidth
const RIGHT_EDGE_TURN = 0
const STILL_PICTURE = 'still picture'

const cardTextures = new Set<Array<string>>()

let brokenPictureURL = ''
let graphicsError = NO_ERROR
let mediaChangeListeners: Array<() => void> = []
let pictureRequests: Array<AbortSignal> = []
let releasedPictureCount = 0
let shownPictures: Array<number | string> = []

// Lists the addresses of all pictures of one kind in the public folder
const listPictureURLs = (pictureKind: string) =>
    readdirSync(`public/chess-board/${pictureKind}`).map(
        fileName => `/chess-board/${pictureKind}/${fileName}`,
    )

// Stands in for a graphics card, which draws well only with every picture
const createGraphicsCard = () => {
    const unitTextures: Array<Array<string>> = []
    const uniformValues: Record<string, number> = {}
    let activeUnit = 0
    let usedProgram: GraphicsProgram | undefined

    // Tells if a shader input has every picture of a kind in the right order
    const hasEveryPicture = (uniformName: string, pictureKind: string) =>
        unitTextures[uniformValues[uniformName]]?.join() ===
        listPictureURLs(pictureKind).join()

    return {
        NO_ERROR,
        TEXTURE0: 0,
        activeTexture: (textureUnit: number) => {
            activeUnit = textureUnit
        },
        attachShader: (program: GraphicsProgram) => {
            program.shaderCount += 1
        },
        bindTexture: (_: unknown, texture: Array<string>) => {
            unitTextures[activeUnit] = texture
        },
        clear: () => {
            shownPictures.push(STILL_PICTURE)
        },
        compileShader: jest.fn(),
        createProgram: (): GraphicsProgram => ({
            linked: false,
            shaderCount: 0,
        }),
        createShader: () => ({}),
        createTexture: () => {
            const texture: Array<string> = []
            cardTextures.add(texture)

            return texture
        },
        deleteProgram: jest.fn(),
        deleteTexture: (texture: Array<string>) => {
            cardTextures.delete(texture)
            texture.length = 0
        },
        drawArrays: () => {
            const boardComplete =
                usedProgram?.linked &&
                hasEveryPicture('colorViews', 'color') &&
                hasEveryPicture('depthViews', 'depth')
            shownPictures.push(
                boardComplete ? uniformValues.boardTurn : BROKEN_PICTURE,
            )
        },
        getError: () => graphicsError,
        getUniformLocation: (_: unknown, uniformName: string) => uniformName,
        linkProgram: (program: GraphicsProgram) => {
            program.linked = program.shaderCount === 2
        },
        shaderSource: jest.fn(),
        texParameteri: jest.fn(),
        texStorage3D: jest.fn(),
        texSubImage3D: (...uploadSettings: Array<unknown>) => {
            const layerIndex = uploadSettings[4] as number
            const {pictureURL} = uploadSettings.at(-1) as BoardPicture
            unitTextures[activeUnit][layerIndex] = pictureURL
        },
        uniform1f: (uniformName: string, value: number) => {
            uniformValues[uniformName] = value
        },
        uniform1i: (uniformName: string, value: number) => {
            uniformValues[uniformName] = value
        },
        useProgram: (program: GraphicsProgram) => {
            usedProgram = program
        },
    }
}

// Lets the page download and unpack the pictures, unlike jsdom
const setUpDownloads = () => {
    window.fetch = jest.fn(async (pictureURL, {signal}) => {
        pictureRequests.push(signal)
        await new Promise(resolve => setTimeout(resolve))
        signal.throwIfAborted()
        if (pictureURL === brokenPictureURL) throw new Error('No connection')

        return {blob: async () => pictureURL}
    }) as jest.Mock
    window.createImageBitmap = jest.fn(async pictureURL => ({
        close: () => {
            releasedPictureCount += 1
        },
        pictureURL,
    })) as jest.Mock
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
            mediaChangeListeners.push(changeListener)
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

// Plays the animation frame by frame, by default until the board rests
const playAnimation = (seconds = 10) => {
    const startTime = gsap.globalTimeline.time()

    for (let frame = 1; frame <= seconds * FRAMES_PER_SECOND; frame += 1) {
        gsap.updateRoot(startTime + frame / FRAMES_PER_SECOND)
    }
}

// Shows the board and waits until it has used every downloaded picture
const renderLoadedBoard = async () => {
    const renderedBoard = render(<ChessBoardCanvas />)
    await waitFor(() => expect(releasedPictureCount).toBe(PICTURE_COUNT))

    return renderedBoard
}

describe('ChessBoardCanvas', () => {
    beforeAll(() => {
        gsap.ticker.remove(gsap.updateRoot)
    })

    beforeEach(() => {
        brokenPictureURL = ''
        cardTextures.clear()
        graphicsError = NO_ERROR
        mediaChangeListeners = []
        pictureRequests = []
        releasedPictureCount = 0
        shownPictures = [STILL_PICTURE]
        jest.spyOn(
            HTMLCanvasElement.prototype,
            'getContext',
        ).mockImplementation(() => createGraphicsCard() as unknown as null)
        setUpDownloads()
        setUpVisitor()
    })

    afterEach(() => {
        jest.restoreAllMocks()
    })

    it.each([
        ['one way when the mouse is at the left', LEFT_EDGE, LEFT_EDGE_TURN],
        ['the other way when it is at the right', RIGHT_EDGE, RIGHT_EDGE_TURN],
    ])('turns the board %s', async (_, mousePosition, boardTurn) => {
        await renderLoadedBoard()

        await moveMouse(mousePosition)
        playAnimation()

        expect(shownPictures.at(-1)).toBe(boardTurn)
    })

    it('turns the board back when the mouse is in the middle', async () => {
        await renderLoadedBoard()
        await moveMouse(LEFT_EDGE)
        playAnimation()

        await moveMouse(RIGHT_EDGE / 2)
        playAnimation()

        expect(shownPictures.at(-1)).toBe(MIDDLE_TURN)
    })

    it('starts and stops softly, without a jump or a step back', async () => {
        await renderLoadedBoard()

        await moveMouse(LEFT_EDGE)
        playAnimation()

        const boardTurns = shownPictures.slice(1).map(Number)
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
        await renderLoadedBoard()
        await moveMouse(LEFT_EDGE, 300)
        playAnimation()
        const pictureCount = shownPictures.length

        await moveMouse(LEFT_EDGE, 700)
        playAnimation()
        await moveMouse(LEFT_EDGE, 10)
        playAnimation()

        expect(shownPictures).toHaveLength(pictureCount)
    })

    it('does nothing when the page scrolls', async () => {
        await renderLoadedBoard()

        Object.defineProperty(window, 'scrollY', {
            configurable: true,
            value: 600,
        })
        document.dispatchEvent(new Event('scroll', {bubbles: true}))
        playAnimation()

        expect(shownPictures).toEqual([STILL_PICTURE])
    })

    it.each([
        ['prefers reduced motion', {reducedMotion: true}],
        ['has a touch screen', {mouse: false}],
        ['has a narrow screen', {screenWidth: 850}],
    ])('downloads nothing when the visitor %s', async (_, visitor) => {
        setUpVisitor(visitor)

        render(<ChessBoardCanvas />)
        await moveMouse(LEFT_EDGE)
        playAnimation()

        expect(pictureRequests).toEqual([])
        expect(shownPictures).toEqual([STILL_PICTURE])
    })

    it('downloads nothing when the browser cannot draw the board', async () => {
        jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
            null,
        )

        render(<ChessBoardCanvas />)
        await moveMouse(LEFT_EDGE)
        playAnimation()

        expect(pictureRequests).toEqual([])
    })

    it('keeps the still picture when a download fails', async () => {
        const errorLog = jest.spyOn(console, 'error').mockReturnValue()
        brokenPictureURL = '/chess-board/depth/view-07.avif'

        render(<ChessBoardCanvas />)
        await waitFor(() => expect(errorLog).toHaveBeenCalled())
        await moveMouse(LEFT_EDGE)
        playAnimation()

        expect(errorLog).toHaveBeenCalledWith(new Error('No connection'))
        expect(cardTextures.size).toBe(0)
        expect(shownPictures.at(-1)).toBe(STILL_PICTURE)
    })

    it('keeps the still picture when the card has no memory', async () => {
        const errorLog = jest.spyOn(console, 'error').mockReturnValue()
        graphicsError = OUT_OF_MEMORY

        render(<ChessBoardCanvas />)
        await waitFor(() => expect(errorLog).toHaveBeenCalled())
        await moveMouse(LEFT_EDGE)
        playAnimation()

        expect(errorLog).toHaveBeenCalledWith(new Error('Graphics error 1285'))
        expect(cardTextures.size).toBe(0)
        expect(shownPictures.at(-1)).toBe(STILL_PICTURE)
    })

    it('stops during a turn when the screen gets narrow', async () => {
        await renderLoadedBoard()
        await moveMouse(LEFT_EDGE)
        playAnimation(1)

        setUpVisitor({screenWidth: 850})
        mediaChangeListeners.forEach(changeListener => changeListener())
        await moveMouse(RIGHT_EDGE)
        playAnimation()

        expect(shownPictures.at(-1)).toBe(STILL_PICTURE)
    })

    it('starts again with a new canvas after a graphics failure', async () => {
        const {container} = await renderLoadedBoard()
        const lostCanvas = container.querySelector('canvas')!
        releasedPictureCount = 0

        act(() => {
            lostCanvas.dispatchEvent(new Event('webglcontextlost'))
        })
        await waitFor(() => expect(releasedPictureCount).toBe(PICTURE_COUNT))
        await moveMouse(LEFT_EDGE)
        playAnimation()

        expect(lostCanvas).not.toBeInTheDocument()
        expect(shownPictures.at(-1)).toBe(LEFT_EDGE_TURN)
    })

    it('replaces a lost canvas also when the movement is off', async () => {
        const {container} = await renderLoadedBoard()
        const lostCanvas = container.querySelector('canvas')!
        setUpVisitor({screenWidth: 850})
        mediaChangeListeners.forEach(changeListener => changeListener())

        act(() => {
            lostCanvas.dispatchEvent(new Event('webglcontextlost'))
        })

        expect(lostCanvas).not.toBeInTheDocument()
        expect(container.querySelector('canvas')).toBeInTheDocument()
    })

    it('starts at most four times when the graphics always fail', () => {
        const {container} = render(<ChessBoardCanvas />)

        for (let failureCount = 0; failureCount < 10; failureCount += 1) {
            act(() => {
                container
                    .querySelector('canvas')!
                    .dispatchEvent(new Event('webglcontextlost'))
            })
        }

        expect(pictureRequests).toHaveLength(4 * PICTURE_COUNT)
    })

    it('frees the graphics card when the visitor leaves', async () => {
        const {unmount} = await renderLoadedBoard()
        const usedTextureCount = cardTextures.size

        unmount()

        expect(usedTextureCount).toBeGreaterThan(0)
        expect(cardTextures.size).toBe(0)
    })

    it('stops the downloads quietly when the visitor leaves', async () => {
        const errorLog = jest.spyOn(console, 'error').mockReturnValue()
        const {unmount} = render(<ChessBoardCanvas />)

        unmount()
        await Promise.allSettled(
            jest.mocked(window.fetch).mock.results.map(({value}) => value),
        )

        expect(pictureRequests).toHaveLength(PICTURE_COUNT)
        pictureRequests.forEach(signal => expect(signal.aborted).toBe(true))
        expect(releasedPictureCount).toBe(0)
        expect(errorLog).not.toHaveBeenCalled()
    })
})
