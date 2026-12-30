'use client'
import type {TypeChessBoardPart} from '@/SharedTypes'
import {
    buildBoardProgram,
    connectBoardTextures,
    createBoardTexture,
    drawBoardParts,
    storeBoardDepths,
    storeBoardPicture,
    storeBoardShapes,
} from '@/utils/boardGraphicsHandler'
import {
    buildBoardPictureURL,
    findBoardTurn,
    findCoveringScale,
    readBoardShapes,
} from '@/utils/chessBoardHandler'
import {
    CHESS_BOARD_COLOR_FRAGMENT_SHADER,
    CHESS_BOARD_DEPTH_FRAGMENT_SHADER,
    CHESS_BOARD_DEPTH_TEXTURE,
    CHESS_BOARD_LIGHT_TEXTURE,
    CHESS_BOARD_MIDDLE_VIEW,
    CHESS_BOARD_MOVEMENT,
    CHESS_BOARD_MOVEMENT_MEDIA_QUERY,
    CHESS_BOARD_OUTLINE_WIDTH,
    CHESS_BOARD_PICTURE_FRAGMENT_SHADER,
    CHESS_BOARD_PICTURE_TEXTURE,
    CHESS_BOARD_PICTURE_VERTEX_SHADER,
    CHESS_BOARD_PICTURES,
    CHESS_BOARD_RESTART_LIMIT,
    CHESS_BOARD_SHAPE_VERTEX_SHADER,
    CHESS_BOARD_SHAPES_URL,
    CHESS_BOARD_TINT_TEXTURE,
    CHESS_BOARD_VIEW_COUNT,
} from '@/utils/constants'
import {gsap} from 'gsap'
import {useEffect, useRef, useState} from 'react'
import classes from './ChessBoard.module.css'

// Turns the chessboard smoothly to the left and right with the mouse
export default function ChessBoardCanvas() {
    const canvasReference = useRef<HTMLCanvasElement>(null)
    const [lostCanvasCount, setLostCanvasCount] = useState(0)

    useEffect(() => {
        if (lostCanvasCount > CHESS_BOARD_RESTART_LIMIT) return

        const canvas = canvasReference.current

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
            const boardProgram = buildBoardProgram(
                graphics,
                CHESS_BOARD_SHAPE_VERTEX_SHADER,
                CHESS_BOARD_COLOR_FRAGMENT_SHADER,
            )
            const depthProgram = buildBoardProgram(
                graphics,
                CHESS_BOARD_SHAPE_VERTEX_SHADER,
                CHESS_BOARD_DEPTH_FRAGMENT_SHADER,
            )
            const pictureProgram = buildBoardProgram(
                graphics,
                CHESS_BOARD_PICTURE_VERTEX_SHADER,
                CHESS_BOARD_PICTURE_FRAGMENT_SHADER,
            )
            const programs = [boardProgram, depthProgram, pictureProgram]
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
                shapeBuffers.push(...storeBoardShapes(graphics, shapes))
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
                    shapes.parts,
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

                return shapes.parts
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
            }

            // Starts the movement when the board is on the graphics card
            const startMovement = async () => {
                let boardParts: Array<TypeChessBoardPart>
                try {
                    boardParts = await loadBoard()
                } catch (e) {
                    if (signal.aborted) return

                    console.error(e)
                    stopMovement()
                    return
                }

                graphics.useProgram(boardProgram)
                graphics.uniform1f(
                    graphics.getUniformLocation(boardProgram, 'outlineWidth'),
                    CHESS_BOARD_OUTLINE_WIDTH,
                )
                const shareLocation = graphics.getUniformLocation(
                    boardProgram,
                    'visibleShare',
                )
                const turnLocation = graphics.getUniformLocation(
                    boardProgram,
                    'boardTurn',
                )

                // Draws the board from the side to which it has turned
                const drawBoard = () => {
                    boardTurn.drawn = boardTurn.current
                    graphics.uniform1f(turnLocation, boardTurn.current)
                    drawBoardParts(graphics, boardParts)
                }

                // Gives the canvas exactly one pixel for each screen pixel
                const fitCanvas = () => {
                    const {clientHeight, clientWidth} = canvas
                    const coveringScale = findCoveringScale(
                        clientWidth,
                        clientHeight,
                    )
                    const pixelScale = Math.min(
                        window.devicePixelRatio,
                        1 / coveringScale,
                    )

                    canvas.height = Math.round(clientHeight * pixelScale)
                    canvas.width = Math.round(clientWidth * pixelScale)
                    graphics.viewport(0, 0, canvas.width, canvas.height)
                    graphics.uniform2f(
                        shareLocation,
                        clientWidth /
                            (CHESS_BOARD_PICTURES.width * coveringScale),
                        clientHeight /
                            (CHESS_BOARD_PICTURES.height * coveringScale),
                    )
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
        <canvas
            className={classes.chessBoardLayer}
            key={lostCanvasCount}
            ref={canvasReference}
        ></canvas>
    )
}
