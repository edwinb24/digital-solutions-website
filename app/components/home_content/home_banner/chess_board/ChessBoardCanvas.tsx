'use client'
import type {TypeChessBoardViews} from '@/SharedTypes'
import {buildBoardPictureURL, findBoardTurn} from '@/utils/chessBoardHandler'
import {
    CHESS_BOARD_COLOR_VIEWS,
    CHESS_BOARD_DEPTH_VIEWS,
    CHESS_BOARD_FRAGMENT_SHADER,
    CHESS_BOARD_MIDDLE_VIEW,
    CHESS_BOARD_MOVEMENT,
    CHESS_BOARD_MOVEMENT_MEDIA_QUERY,
    CHESS_BOARD_RESTART_LIMIT,
    CHESS_BOARD_VERTEX_SHADER,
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
                depth: false,
                failIfMajorPerformanceCaveat: true,
            })
            if (!graphics) return

            const boardProgram = graphics.createProgram()
            const boardTurn = {
                aimed: CHESS_BOARD_MIDDLE_VIEW,
                current: CHESS_BOARD_MIDDLE_VIEW,
                drawn: CHESS_BOARD_MIDDLE_VIEW,
            }
            const boardViews = [
                CHESS_BOARD_COLOR_VIEWS,
                CHESS_BOARD_DEPTH_VIEWS,
            ]
            const movementController = new AbortController()
            const {signal} = movementController

            // Adds one of the two shaders that calculate the view to draw
            const addShader = (shaderType: number, shaderSource: string) => {
                const shader = graphics.createShader(shaderType)
                if (!shader) return

                graphics.shaderSource(shader, shaderSource)
                graphics.compileShader(shader)
                graphics.attachShader(boardProgram, shader)
            }

            // Makes a texture with an empty layer for each view of the board
            const createTexture = (
                {height, storageFormat, width}: TypeChessBoardViews,
                textureUnit: number,
            ) => {
                const texture = graphics.createTexture()

                graphics.activeTexture(graphics.TEXTURE0 + textureUnit)
                graphics.bindTexture(graphics.TEXTURE_2D_ARRAY, texture)
                graphics.texParameteri(
                    graphics.TEXTURE_2D_ARRAY,
                    graphics.TEXTURE_MIN_FILTER,
                    graphics.LINEAR,
                )
                graphics.texParameteri(
                    graphics.TEXTURE_2D_ARRAY,
                    graphics.TEXTURE_WRAP_S,
                    graphics.CLAMP_TO_EDGE,
                )
                graphics.texParameteri(
                    graphics.TEXTURE_2D_ARRAY,
                    graphics.TEXTURE_WRAP_T,
                    graphics.CLAMP_TO_EDGE,
                )
                graphics.texStorage3D(
                    graphics.TEXTURE_2D_ARRAY,
                    1,
                    graphics[storageFormat],
                    width,
                    height,
                    CHESS_BOARD_VIEW_COUNT,
                )

                return texture
            }

            // Fills the layers of a texture with every picture of one kind
            const loadViews = async (
                {folder, height, pictureFormat, width}: TypeChessBoardViews,
                textureUnit: number,
            ) => {
                const pictureFiles = await Promise.all(
                    Array.from(
                        {length: CHESS_BOARD_VIEW_COUNT},
                        async (_, viewIndex) => {
                            const response = await fetch(
                                buildBoardPictureURL(folder, viewIndex),
                                {priority: 'low', signal},
                            )

                            return response.blob()
                        },
                    ),
                )

                for (const [viewIndex, pictureFile] of pictureFiles.entries()) {
                    const picture = await createImageBitmap(pictureFile, {
                        colorSpaceConversion: 'none',
                        premultiplyAlpha: 'none',
                    })

                    signal.throwIfAborted()
                    graphics.activeTexture(graphics.TEXTURE0 + textureUnit)
                    graphics.texSubImage3D(
                        graphics.TEXTURE_2D_ARRAY,
                        0,
                        0,
                        0,
                        viewIndex,
                        width,
                        height,
                        1,
                        graphics[pictureFormat],
                        graphics.UNSIGNED_BYTE,
                        picture,
                    )
                    picture.close()
                }
            }

            // Shows the still picture again and frees the graphics card
            const stopMovement = () => {
                movementController.abort()
                gsap.killTweensOf(boardTurn)
                boardTextures.forEach(texture => {
                    graphics.deleteTexture(texture)
                })
                graphics.deleteProgram(boardProgram)
                graphics.clear(graphics.COLOR_BUFFER_BIT)
            }

            // Starts the movement when every picture is on the graphics card
            const startMovement = async () => {
                try {
                    await Promise.all(boardViews.map(loadViews))
                    const graphicsError = graphics.getError()
                    if (graphicsError !== graphics.NO_ERROR) {
                        throw new Error(`Graphics error ${graphicsError}`)
                    }
                } catch (e) {
                    if (signal.aborted) return

                    console.error(e)
                    stopMovement()
                    return
                }

                graphics.useProgram(boardProgram)
                boardViews.forEach(({uniformName}, textureUnit) => {
                    graphics.uniform1i(
                        graphics.getUniformLocation(boardProgram, uniformName),
                        textureUnit,
                    )
                })

                const turnLocation = graphics.getUniformLocation(
                    boardProgram,
                    'boardTurn',
                )
                const turnBoard = gsap.quickTo(boardTurn, 'current', {
                    duration: CHESS_BOARD_MOVEMENT.boardDuration,
                    ease: CHESS_BOARD_MOVEMENT.ease,
                    onUpdate: () => {
                        if (boardTurn.current === boardTurn.drawn) return

                        boardTurn.drawn = boardTurn.current
                        graphics.uniform1f(turnLocation, boardTurn.current)
                        graphics.drawArrays(graphics.TRIANGLES, 0, 3)
                    },
                })
                const aimBoard = gsap.quickTo(boardTurn, 'aimed', {
                    duration: CHESS_BOARD_MOVEMENT.mouseDuration,
                    ease: CHESS_BOARD_MOVEMENT.ease,
                    onUpdate: () => turnBoard(boardTurn.aimed),
                })

                window.addEventListener(
                    'mousemove',
                    ({clientX}) => {
                        aimBoard(findBoardTurn(clientX, window.innerWidth))
                    },
                    {signal},
                )
            }

            addShader(graphics.VERTEX_SHADER, CHESS_BOARD_VERTEX_SHADER)
            addShader(graphics.FRAGMENT_SHADER, CHESS_BOARD_FRAGMENT_SHADER)
            graphics.linkProgram(boardProgram)
            const boardTextures = boardViews.map(createTexture)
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
            height={CHESS_BOARD_COLOR_VIEWS.height}
            key={lostCanvasCount}
            ref={canvasReference}
            width={CHESS_BOARD_COLOR_VIEWS.width}
        ></canvas>
    )
}
