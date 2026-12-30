'use client'
import type {
    TypeChessBoardNoteWidths,
    TypeChessBoardStorage,
} from '@/SharedTypes'
import {
    buildBoardProgram,
    connectBoardTextures,
    createBoardTexture,
    drawBoardView,
    storeBoardDepths,
    storeBoardPicture,
    storeBoardShapes,
} from '@/utils/boardGraphicsHandler'
import {
    buildBoardPictureURL,
    findBoardTurn,
    findCoveringScale,
    findNotePlaces,
    measureNote,
    readBoardShapes,
} from '@/utils/chessBoardHandler'
import {
    CHESS_BOARD_DEPTH_FRAGMENT_SHADER,
    CHESS_BOARD_DEPTH_TEXTURE,
    CHESS_BOARD_DRAFT_FRAGMENT_SHADER,
    CHESS_BOARD_DRAFT_VERTEX_SHADER,
    CHESS_BOARD_LIGHT_TEXTURE,
    CHESS_BOARD_LINE_FRAGMENT_SHADER,
    CHESS_BOARD_LINE_VERTEX_SHADER,
    CHESS_BOARD_MIDDLE_VIEW,
    CHESS_BOARD_MOVEMENT,
    CHESS_BOARD_MOVEMENT_MEDIA_QUERY,
    CHESS_BOARD_OUTLINE_WIDTH,
    CHESS_BOARD_PICTURE_FRAGMENT_SHADER,
    CHESS_BOARD_PICTURE_TEXTURE,
    CHESS_BOARD_PICTURE_VERTEX_SHADER,
    CHESS_BOARD_PICTURES,
    CHESS_BOARD_RESTART_LIMIT,
    CHESS_BOARD_SHAPES_URL,
    CHESS_BOARD_TINT_TEXTURE,
    CHESS_BOARD_VIEW_COUNT,
    CHESS_BOARD_WOOD_FRAGMENT_SHADER,
    CHESS_BOARD_WOOD_VERTEX_SHADER,
} from '@/utils/constants'
import {gsap} from 'gsap'
import {useEffect, useRef, useState} from 'react'
import classes from './ChessBoard.module.css'
import ChessBoardNotes from './ChessBoardNotes'
import noteClasses from './ChessBoardNotes.module.css'

// Turns the chessboard smoothly to the left and right with the mouse
export default function ChessBoardCanvas() {
    const canvasReference = useRef<HTMLCanvasElement>(null)
    const notesReference = useRef<HTMLUListElement>(null)
    const [lostCanvasCount, setLostCanvasCount] = useState(0)

    useEffect(() => {
        if (lostCanvasCount > CHESS_BOARD_RESTART_LIMIT) return

        const canvas = canvasReference.current
        const noteList = notesReference.current
        const notes = Array.from(noteList?.children ?? [])

        // Puts a new canvas in place of one that lost the graphics card
        const replaceCanvas = () =>
            setLostCanvasCount(canvasCount => canvasCount + 1)

        // Lets the board follow the mouse, and returns how to stop it again
        const followMouse = () => {
            const graphics = canvas?.getContext('webgl2', {
                antialias: false,
                failIfMajorPerformanceCaveat: true,
            })
            if (!canvas || !graphics) return

            const boardTurn = {
                aimed: CHESS_BOARD_MIDDLE_VIEW,
                current: CHESS_BOARD_MIDDLE_VIEW,
                drawn: CHESS_BOARD_MIDDLE_VIEW,
            }
            const movementController = new AbortController()
            const {signal} = movementController
            const visiblePrograms = {
                draftProgram: buildBoardProgram(
                    graphics,
                    CHESS_BOARD_DRAFT_VERTEX_SHADER,
                    CHESS_BOARD_DRAFT_FRAGMENT_SHADER,
                ),
                lineProgram: buildBoardProgram(
                    graphics,
                    CHESS_BOARD_LINE_VERTEX_SHADER,
                    CHESS_BOARD_LINE_FRAGMENT_SHADER,
                ),
                woodProgram: buildBoardProgram(
                    graphics,
                    CHESS_BOARD_WOOD_VERTEX_SHADER,
                    CHESS_BOARD_WOOD_FRAGMENT_SHADER,
                ),
            }
            const depthProgram = buildBoardProgram(
                graphics,
                CHESS_BOARD_WOOD_VERTEX_SHADER,
                CHESS_BOARD_DEPTH_FRAGMENT_SHADER,
            )
            const pictureProgram = buildBoardProgram(
                graphics,
                CHESS_BOARD_PICTURE_VERTEX_SHADER,
                CHESS_BOARD_PICTURE_FRAGMENT_SHADER,
            )
            const programs = [
                ...Object.values(visiblePrograms),
                depthProgram,
                pictureProgram,
            ]
            const layerFrame = graphics.createFramebuffer()
            const shapeBuffers: Array<WebGLBuffer> = []
            const textures: Array<WebGLTexture> = []

            // Downloads a file of the board after the rest of the page
            const fetchBoardFile = async (fileURL: string) => {
                const response = await fetch(fileURL, {
                    priority: 'low',
                    signal,
                })

                return response.blob()
            }

            // Puts the shapes and all views of the board on the graphics card
            const loadBoard = async () => {
                const pictureURLs = Array.from(
                    {length: CHESS_BOARD_VIEW_COUNT},
                    (_, viewIndex) =>
                        buildBoardPictureURL(
                            CHESS_BOARD_PICTURES.folder,
                            viewIndex,
                        ),
                )
                const [shapesFile, ...pictureFiles] = await Promise.all(
                    [CHESS_BOARD_SHAPES_URL, ...pictureURLs].map(
                        fetchBoardFile,
                    ),
                )
                const shapes = readBoardShapes(await shapesFile.arrayBuffer())

                signal.throwIfAborted()
                const [lightViews, tintViews, depthViews, pictureTexture] = [
                    CHESS_BOARD_LIGHT_TEXTURE,
                    CHESS_BOARD_TINT_TEXTURE,
                    CHESS_BOARD_DEPTH_TEXTURE,
                    CHESS_BOARD_PICTURE_TEXTURE,
                ].map(boardTexture =>
                    createBoardTexture(graphics, boardTexture),
                )
                textures.push(lightViews, tintViews, depthViews, pictureTexture)
                const storage = storeBoardShapes(graphics, shapes)
                shapeBuffers.push(...storage.buffers)
                programs.forEach(program =>
                    connectBoardTextures(graphics, program),
                )

                graphics.enable(graphics.CULL_FACE)
                graphics.enable(graphics.DEPTH_TEST)
                graphics.bindFramebuffer(graphics.FRAMEBUFFER, layerFrame)
                storeBoardDepths(
                    graphics,
                    depthProgram,
                    depthViews,
                    storage,
                )
                for (const [viewIndex, pictureFile] of pictureFiles.entries()) {
                    const picture = await createImageBitmap(pictureFile, {
                        colorSpaceConversion: 'none',
                        premultiplyAlpha: 'none',
                    })

                    signal.throwIfAborted()
                    storeBoardPicture(
                        graphics,
                        pictureProgram,
                        lightViews,
                        tintViews,
                        picture,
                        viewIndex,
                    )
                    picture.close()
                }
                graphics.bindFramebuffer(graphics.FRAMEBUFFER, null)
                graphics.deleteTexture(pictureTexture)

                const graphicsError = graphics.getError()
                if (graphicsError !== graphics.NO_ERROR) {
                    throw new Error(`Graphics error ${graphicsError}`)
                }

                return storage
            }

            // Shows the still picture again and frees the graphics card
            const stopMovement = () => {
                movementController.abort()
                gsap.killTweensOf(boardTurn)
                programs.forEach(program => graphics.deleteProgram(program))
                shapeBuffers.forEach(buffer => graphics.deleteBuffer(buffer))
                textures.forEach(texture => graphics.deleteTexture(texture))
                graphics.deleteFramebuffer(layerFrame)
                graphics.clear(graphics.COLOR_BUFFER_BIT)
                notes.forEach(note =>
                    note.classList.remove(noteClasses.chessBoardNoteShown),
                )
            }

            // Starts the movement when the board is on the graphics card
            const startMovement = async () => {
                let storage: TypeChessBoardStorage
                try {
                    storage = await loadBoard()
                } catch (e) {
                    if (signal.aborted) return

                    console.error(e)
                    stopMovement()
                    return
                }

                graphics.useProgram(visiblePrograms.woodProgram)
                graphics.uniform1f(
                    graphics.getUniformLocation(
                        visiblePrograms.woodProgram,
                        'outlineWidth',
                    ),
                    CHESS_BOARD_OUTLINE_WIDTH,
                )
                graphics.blendFuncSeparate(
                    graphics.ONE,
                    graphics.ONE_MINUS_SRC_ALPHA,
                    graphics.ZERO,
                    graphics.ONE,
                )

                const noteSetters = notes.map(note =>
                    gsap.quickSetter(note, 'css'),
                )
                const lineSetters = notes.map(note =>
                    gsap.quickSetter(note.lastElementChild, 'scaleX'),
                )
                let noteWidths: Array<TypeChessBoardNoteWidths> = []
                let [bannerWidth, bannerHeight] = [0, 0]

                // Keeps the notes beside their pieces, and finishes their text
                const moveNotes = () => {
                    const isAtRest = boardTurn.current === boardTurn.aimed
                    const notePlaces = findNotePlaces(
                        noteWidths,
                        boardTurn.current,
                        bannerWidth,
                        bannerHeight,
                    )

                    noteList?.classList.toggle(
                        noteClasses.chessBoardNotesMoving,
                        !isAtRest,
                    )
                    notePlaces.forEach((notePlace, noteIndex) => {
                        const {classList} = notes[noteIndex]
                        const {isFinished, isShown, lineScale, x, y} = notePlace

                        classList.toggle(
                            noteClasses.chessBoardNoteDone,
                            isFinished,
                        )
                        classList.toggle(
                            noteClasses.chessBoardNoteShown,
                            isShown,
                        )
                        noteSetters[noteIndex]({
                            x: isAtRest ? Math.round(x) : x,
                            y: isAtRest ? Math.round(y) : y,
                        })
                        lineSetters[noteIndex](lineScale)
                    })
                }

                // Draws the board from the side to which it has turned
                const drawBoard = () => {
                    boardTurn.drawn = boardTurn.current
                    drawBoardView(
                        graphics,
                        visiblePrograms,
                        storage,
                        boardTurn.current,
                    )
                    moveNotes()
                }

                // Gives the canvas exactly one pixel for each screen pixel
                const fitCanvas = () => {
                    bannerHeight = canvas.clientHeight
                    bannerWidth = canvas.clientWidth
                    noteWidths = notes.map(measureNote)
                    const coveringScale = findCoveringScale(
                        bannerWidth,
                        bannerHeight,
                    )
                    const pixelScale = Math.min(
                        window.devicePixelRatio,
                        1 / coveringScale,
                    )

                    canvas.height = Math.round(bannerHeight * pixelScale)
                    canvas.width = Math.round(bannerWidth * pixelScale)
                    graphics.viewport(0, 0, canvas.width, canvas.height)
                    for (const program of Object.values(visiblePrograms)) {
                        graphics.useProgram(program)
                        graphics.uniform1f(
                            graphics.getUniformLocation(program, 'canvasWidth'),
                            canvas.width,
                        )
                        graphics.uniform2f(
                            graphics.getUniformLocation(
                                program,
                                'visibleShare',
                            ),
                            bannerWidth /
                                (CHESS_BOARD_PICTURES.width * coveringScale),
                            bannerHeight /
                                (CHESS_BOARD_PICTURES.height * coveringScale),
                        )
                    }
                    drawBoard()
                }

                const turnBoard = gsap.quickTo(boardTurn, 'current', {
                    duration: CHESS_BOARD_MOVEMENT.boardDuration,
                    ease: CHESS_BOARD_MOVEMENT.ease,
                    onUpdate: () => {
                        if (boardTurn.current !== boardTurn.drawn) drawBoard()
                    },
                })
                const aimBoard = gsap.quickTo(boardTurn, 'aimed', {
                    duration: CHESS_BOARD_MOVEMENT.mouseDuration,
                    ease: CHESS_BOARD_MOVEMENT.ease,
                    onUpdate: () => turnBoard(boardTurn.aimed),
                })
                const canvasObserver = new ResizeObserver(fitCanvas)

                canvasObserver.observe(canvas)
                signal.addEventListener('abort', () => {
                    canvasObserver.disconnect()
                })
                window.addEventListener(
                    'mousemove',
                    ({clientX}) => {
                        aimBoard(findBoardTurn(clientX, window.innerWidth))
                    },
                    {signal},
                )
            }

            startMovement()

            return stopMovement
        }

        canvas?.addEventListener('webglcontextlost', replaceCanvas)
        const mediaQueries = gsap
            .matchMedia()
            .add(CHESS_BOARD_MOVEMENT_MEDIA_QUERY, followMouse)

        return () => {
            canvas?.removeEventListener('webglcontextlost', replaceCanvas)
            mediaQueries.revert()
        }
    }, [lostCanvasCount])

    return (
        <>
            <canvas
                className={classes.chessBoardLayer}
                key={lostCanvasCount}
                ref={canvasReference}
            ></canvas>
            <ChessBoardNotes notesReference={notesReference} />
        </>
    )
}
