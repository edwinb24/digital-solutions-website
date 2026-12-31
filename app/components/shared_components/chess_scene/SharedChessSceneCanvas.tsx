'use client'
import type {
    TypeChessBoardNoteWidths,
    TypeChessBoardStorage,
    TypeChessScene,
} from '@/SharedTypes'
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
import {
    addBoardView,
    buildBoardPictureURL,
    findBoardTurn,
    findCoveringScale,
    findNextViews,
    findNotePlaces,
    limitBoardTurn,
    measureNote,
    readBoardShapes,
} from '@/utils/chessBoardHandler'
import {
    CHESS_BOARD_DEPTH_FRAGMENT_SHADER,
    CHESS_BOARD_DRAFT_FRAGMENT_SHADER,
    CHESS_BOARD_DRAFT_VERTEX_SHADER,
    CHESS_BOARD_LEADING_VIEWS,
    CHESS_BOARD_LINE_FRAGMENT_SHADER,
    CHESS_BOARD_LINE_VERTEX_SHADER,
    CHESS_BOARD_MIDDLE_VIEW,
    CHESS_BOARD_MOVEMENT,
    CHESS_BOARD_MOVEMENT_MEDIA_QUERY,
    CHESS_BOARD_NO_VIEWS,
    CHESS_BOARD_OUTLINE_WIDTH,
    CHESS_BOARD_PICTURE_FRAGMENT_SHADER,
    CHESS_BOARD_PICTURE_VERTEX_SHADER,
    CHESS_BOARD_RESTART_LIMIT,
    CHESS_BOARD_VIEW_COUNT,
    CHESS_BOARD_WOOD_FRAGMENT_SHADER,
    CHESS_BOARD_WOOD_VERTEX_SHADER,
} from '@/utils/constants'
import {gsap} from 'gsap'
import {type ReactNode, useEffect, useRef, useState} from 'react'
import classes from './SharedChessScene.module.css'
import SharedChessSceneNotes from './SharedChessSceneNotes'
import noteClasses from './SharedChessSceneNotes.module.css'

// Turns a chess scene smoothly to the left and right with the mouse
export default function SharedChessSceneCanvas({
    children,
    scene,
}: {
    children?: ReactNode
    scene: TypeChessScene
}) {
    const canvasReference = useRef<HTMLCanvasElement>(null)
    const notesReference = useRef<HTMLUListElement>(null)
    const [isSceneDrawn, setIsSceneDrawn] = useState(false)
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
                antialias: scene.isSeeThrough,
                failIfMajorPerformanceCaveat: true,
            })
            if (!canvas || !graphics) return

            const pageSection = canvas.closest('section') ?? canvas
            const boardTurn = {
                aimed: CHESS_BOARD_MIDDLE_VIEW,
                current: CHESS_BOARD_MIDDLE_VIEW,
                drawn: CHESS_BOARD_MIDDLE_VIEW,
                mouse: CHESS_BOARD_MIDDLE_VIEW,
                reachable: CHESS_BOARD_MIDDLE_VIEW,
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
            const viewPrograms = {
                depthProgram: buildBoardProgram(
                    graphics,
                    CHESS_BOARD_WOOD_VERTEX_SHADER,
                    CHESS_BOARD_DEPTH_FRAGMENT_SHADER,
                ),
                pictureProgram: buildBoardProgram(
                    graphics,
                    CHESS_BOARD_PICTURE_VERTEX_SHADER,
                    CHESS_BOARD_PICTURE_FRAGMENT_SHADER,
                ),
            }
            const programs = [
                ...Object.values(visiblePrograms),
                ...Object.values(viewPrograms),
            ]
            const pictureRequests = new Map<
                number,
                Promise<ImageBitmap | null>
            >()
            const views = createBoardViews(graphics, scene)
            const noteSetters = notes.map(note => gsap.quickSetter(note, 'css'))
            const lineSetters = notes.map(note =>
                gsap.quickSetter(note.lastElementChild, 'scaleX'),
            )
            let leadingViews = CHESS_BOARD_LEADING_VIEWS
            let loadedViews = CHESS_BOARD_NO_VIEWS
            let storage: TypeChessBoardStorage | null = null
            let noteWidths: Array<TypeChessBoardNoteWidths> = []
            let [bannerWidth, bannerHeight, sideRoom] = [0, 0, 0]

            // Keeps the notes beside their pieces, and finishes their text
            const moveNotes = () => {
                const isAtRest = boardTurn.current === boardTurn.reachable
                const notePlaces = findNotePlaces(
                    scene,
                    noteWidths,
                    boardTurn.current,
                    bannerWidth,
                    bannerHeight,
                    sideRoom,
                )

                noteList?.classList.toggle(
                    noteClasses.chessSceneNotesMoving,
                    !isAtRest,
                )
                notePlaces.forEach((notePlace, noteIndex) => {
                    const {classList} = notes[noteIndex]
                    const {isFinished, isShown, lineScale, x, y} = notePlace

                    classList.toggle(noteClasses.chessSceneNoteDone, isFinished)
                    classList.toggle(noteClasses.chessSceneNoteShown, isShown)
                    noteSetters[noteIndex]({
                        x: isAtRest ? Math.round(x) : x,
                        y: isAtRest ? Math.round(y) : y,
                    })
                    lineSetters[noteIndex](lineScale)
                })
            }

            // Draws the board from the side to which it has turned
            const drawBoard = () => {
                if (!storage || !bannerWidth) return

                boardTurn.drawn = boardTurn.current
                drawBoardView(
                    graphics,
                    visiblePrograms,
                    storage,
                    loadedViews,
                    boardTurn.current,
                )
                moveNotes()
            }

            // Gives the canvas the pixels that the screen or the pictures have
            const fitCanvas = () => {
                bannerHeight = canvas.clientHeight
                bannerWidth = canvas.clientWidth
                sideRoom =
                    pageSection.getBoundingClientRect().right -
                    canvas.getBoundingClientRect().right
                noteWidths = notes.map(measureNote)
                const coveringScale = findCoveringScale(
                    scene,
                    bannerWidth,
                    bannerHeight,
                )
                const pixelScale = Math.min(
                    window.devicePixelRatio * scene.canvasSharpness,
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
                        graphics.getUniformLocation(program, 'visibleShare'),
                        bannerWidth / (scene.pictures.width * coveringScale),
                        bannerHeight / (scene.pictures.height * coveringScale),
                    )
                }
                drawBoard()
                setIsSceneDrawn(true)
            }

            const canvasObserver = new ResizeObserver(fitCanvas)
            const turnBoard = gsap.quickTo(boardTurn, 'current', {
                duration: CHESS_BOARD_MOVEMENT.boardDuration,
                ease: CHESS_BOARD_MOVEMENT.ease,
                onUpdate: () => {
                    if (boardTurn.current !== boardTurn.drawn) drawBoard()
                },
            })

            // Turns the board to the mouse, not too far beyond the loaded views
            const turnToMouse = () => {
                const reachableTurn = limitBoardTurn(
                    boardTurn.aimed,
                    loadedViews,
                    leadingViews,
                )
                if (reachableTurn === boardTurn.reachable) return

                boardTurn.reachable = reachableTurn
                turnBoard(reachableTurn)
            }

            const aimBoard = gsap.quickTo(boardTurn, 'aimed', {
                duration: CHESS_BOARD_MOVEMENT.mouseDuration,
                ease: CHESS_BOARD_MOVEMENT.ease,
                onUpdate: turnToMouse,
            })

            // Aims the board at the mouse, as soon as the board shows
            const aimAtMouse = () => {
                if (loadedViews !== CHESS_BOARD_NO_VIEWS) {
                    aimBoard(boardTurn.mouse)
                }
            }

            // Waits until the browser refreshes the screen
            const waitForFrame = () => new Promise(requestAnimationFrame)

            // Downloads a file of the board and reads it, or gives null
            const loadBoardFile = async <Content,>(
                fileURL: string,
                readFile: (boardFile: Blob) => Promise<Content>,
            ) => {
                try {
                    const response = await fetch(fileURL, {
                        priority: 'low',
                        signal,
                    })

                    return await readFile(await response.blob())
                } catch (e) {
                    if (!signal.aborted) console.error(e)

                    return null
                }
            }

            // Requests the picture of a view, only once
            const requestPicture = (viewIndex: number) => {
                const pictureURL = buildBoardPictureURL(
                    scene.pictures.folder,
                    viewIndex,
                )
                const pictureRequest =
                    pictureRequests.get(viewIndex) ??
                    loadBoardFile(pictureURL, pictureFile =>
                        createImageBitmap(pictureFile, {
                            colorSpaceConversion: 'none',
                            premultiplyAlpha: 'none',
                        }),
                    )
                pictureRequests.set(viewIndex, pictureRequest)

                return pictureRequest
            }

            // Requests the pictures that the mouse needs next
            const requestNextPictures = () => {
                const nextViews = findNextViews(loadedViews, boardTurn.mouse)
                const [nextPicture] = nextViews.map(requestPicture)

                return {nextPicture, viewIndex: nextViews[0]}
            }

            // Sends a picture, in strips to keep a moving board smooth
            const sendPicture = async (picture: ImageBitmap) => {
                const isMoving = boardTurn.current !== boardTurn.reachable
                const stripCount = isMoving ? scene.pictures.stripCount : 1

                for (
                    let stripIndex = 0;
                    stripIndex < stripCount;
                    stripIndex++
                ) {
                    if (loadedViews !== CHESS_BOARD_NO_VIEWS) {
                        await waitForFrame()
                    }
                    if (signal.aborted) return

                    sendPictureStrip(
                        graphics,
                        picture,
                        scene,
                        stripIndex,
                        stripCount,
                    )
                }
                picture.close()
            }

            // Shows the still picture again and frees the graphics card
            const stopMovement = () => {
                movementController.abort()
                canvasObserver.disconnect()
                gsap.killTweensOf(boardTurn)
                programs.forEach(program => graphics.deleteProgram(program))
                storage?.buffers.forEach(buffer =>
                    graphics.deleteBuffer(buffer),
                )
                deleteBoardViews(graphics, views)
                graphics.clear(graphics.COLOR_BUFFER_BIT)
                notes.forEach(note =>
                    note.classList.remove(noteClasses.chessSceneNoteShown),
                )
                setIsSceneDrawn(false)
            }

            // Prepares the graphics card for the shapes and the views
            const prepareGraphics = () => {
                programs.forEach(program =>
                    prepareBoardProgram(graphics, program, scene),
                )
                graphics.enable(graphics.CULL_FACE)
                graphics.enable(graphics.DEPTH_TEST)
                graphics.blendFunc(graphics.ONE, graphics.ONE_MINUS_SRC_ALPHA)
                graphics.useProgram(visiblePrograms.woodProgram)
                graphics.uniform1f(
                    graphics.getUniformLocation(
                        visiblePrograms.woodProgram,
                        'outlineWidth',
                    ),
                    CHESS_BOARD_OUTLINE_WIDTH,
                )
            }

            // Shows the board with its middle view, and then adds the others
            const startMovement = async () => {
                const [shapes] = await Promise.all([
                    loadBoardFile(scene.shapesURL, async shapesFile =>
                        readBoardShapes(await shapesFile.arrayBuffer()),
                    ),
                    requestPicture(CHESS_BOARD_MIDDLE_VIEW),
                ])
                requestNextPictures()
                while (
                    !signal.aborted &&
                    !areBoardProgramsReady(graphics, programs)
                ) {
                    await waitForFrame()
                }
                if (signal.aborted) return

                if (shapes) {
                    storage = storeBoardShapes(graphics, shapes)
                    prepareGraphics()
                }
                for (
                    let viewCount = 0;
                    viewCount < CHESS_BOARD_VIEW_COUNT;
                    viewCount++
                ) {
                    const {nextPicture, viewIndex} = requestNextPictures()
                    const picture = await nextPicture
                    if (!storage || !picture) break

                    await sendPicture(picture)
                    if (signal.aborted) return

                    storeBoardView(
                        graphics,
                        viewPrograms,
                        views,
                        storage,
                        scene,
                        viewIndex,
                    )
                    const isFirstView = loadedViews === CHESS_BOARD_NO_VIEWS
                    if (isFirstView && graphics.getError()) {
                        console.error('The graphics card has no room.')
                        break
                    }

                    loadedViews = addBoardView(loadedViews, viewIndex)
                    turnToMouse()
                    if (isFirstView) {
                        canvasObserver.observe(pageSection)
                        aimAtMouse()
                    }
                }

                if (loadedViews === CHESS_BOARD_NO_VIEWS) {
                    stopMovement()
                    return
                }

                graphics.deleteTexture(views.pictureTexture)
                leadingViews = 0
                turnToMouse()
                drawBoard()
            }

            window.addEventListener(
                'mousemove',
                ({clientX}) => {
                    boardTurn.mouse = findBoardTurn(clientX, window.innerWidth)
                    aimAtMouse()
                },
                {signal},
            )
            startMovement()

            return stopMovement
        }

        const mediaQueries = gsap.matchMedia()
        const firstFrame = requestAnimationFrame(() => {
            mediaQueries.add(CHESS_BOARD_MOVEMENT_MEDIA_QUERY, followMouse)
        })
        canvas?.addEventListener('webglcontextlost', replaceCanvas)

        return () => {
            cancelAnimationFrame(firstFrame)
            canvas?.removeEventListener('webglcontextlost', replaceCanvas)
            mediaQueries.revert()
        }
    }, [lostCanvasCount, scene])

    return (
        <>
            <div hidden={isSceneDrawn && scene.isSeeThrough}>{children}</div>
            <canvas
                className={classes.chessSceneLayer}
                key={lostCanvasCount}
                ref={canvasReference}
            ></canvas>
            {scene.notes.length > 0 && (
                <SharedChessSceneNotes
                    notes={scene.notes}
                    notesReference={notesReference}
                />
            )}
        </>
    )
}
