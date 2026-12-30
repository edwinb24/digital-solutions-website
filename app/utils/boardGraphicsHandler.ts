import type {
    TypeChessBoardPart,
    TypeChessBoardPrograms,
    TypeChessBoardShapes,
    TypeChessBoardStorage,
    TypeChessBoardTexture,
} from '@/SharedTypes'
import {findBoardBorder, findPartChange} from '@/utils/chessBoardHandler'
import {
    CHESS_BOARD_ATTRIBUTE_LENGTH,
    CHESS_BOARD_BORDER_REACH,
    CHESS_BOARD_DEPTH_TEXTURE,
    CHESS_BOARD_DRAFT_CORNER_LENGTH,
    CHESS_BOARD_HIDDEN_EDGE,
    CHESS_BOARD_LIGHT_TEXTURE,
    CHESS_BOARD_LINE_LENGTH,
    CHESS_BOARD_PICTURE_TEXTURE,
    CHESS_BOARD_TINT_TEXTURE,
    CHESS_BOARD_WOOD_CORNER_LENGTH,
} from '@/utils/constants'

// Starts to build a program for the graphics card from its two shaders
export const buildBoardProgram = (
    graphics: WebGL2RenderingContext,
    vertexShaderSource: string,
    fragmentShaderSource: string,
): WebGLProgram => {
    const program = graphics.createProgram()
    const shaderSources: Array<[number, string]> = [
        [graphics.VERTEX_SHADER, vertexShaderSource],
        [graphics.FRAGMENT_SHADER, fragmentShaderSource],
    ]

    for (const [shaderType, shaderSource] of shaderSources) {
        const shader = graphics.createShader(shaderType)
        if (!shader) break

        graphics.shaderSource(shader, shaderSource)
        graphics.compileShader(shader)
        graphics.attachShader(program, shader)
    }
    graphics.linkProgram(program)

    return program
}

// Makes a texture with an empty layer for each view that it stores
export const createBoardTexture = (
    graphics: WebGL2RenderingContext,
    {
        height,
        layerCount,
        storageFormat,
        textureUnit,
        width,
    }: TypeChessBoardTexture,
): WebGLTexture => {
    const texture = graphics.createTexture()
    const textureSettings: Array<[number, number]> = [
        [graphics.TEXTURE_MAG_FILTER, graphics.LINEAR],
        [graphics.TEXTURE_MIN_FILTER, graphics.LINEAR],
        [graphics.TEXTURE_WRAP_S, graphics.CLAMP_TO_EDGE],
        [graphics.TEXTURE_WRAP_T, graphics.CLAMP_TO_EDGE],
    ]
    if (storageFormat === 'DEPTH_COMPONENT16') {
        textureSettings.push([
            graphics.TEXTURE_COMPARE_MODE,
            graphics.COMPARE_REF_TO_TEXTURE,
        ])
    }

    graphics.activeTexture(graphics.TEXTURE0 + textureUnit)
    graphics.bindTexture(graphics.TEXTURE_2D_ARRAY, texture)
    for (const [setting, value] of textureSettings) {
        graphics.texParameteri(graphics.TEXTURE_2D_ARRAY, setting, value)
    }
    graphics.texStorage3D(
        graphics.TEXTURE_2D_ARRAY,
        1,
        graphics[storageFormat],
        width,
        height,
        layerCount,
    )

    return texture
}

// Tells a program where it finds the textures that it reads
export const connectBoardTextures = (
    graphics: WebGL2RenderingContext,
    program: WebGLProgram,
): void => {
    graphics.useProgram(program)
    for (const {textureUnit, uniformName} of [
        CHESS_BOARD_DEPTH_TEXTURE,
        CHESS_BOARD_LIGHT_TEXTURE,
        CHESS_BOARD_PICTURE_TEXTURE,
        CHESS_BOARD_TINT_TEXTURE,
    ]) {
        graphics.uniform1i(
            graphics.getUniformLocation(program, uniformName),
            textureUnit,
        )
    }
}

// Tells the graphics card how to read a list of corners or lines
const pointBoardAttributes = (
    graphics: WebGL2RenderingContext,
    itemLength: number,
    firstItem = 0,
): void => {
    const itemSize = itemLength * Int16Array.BYTES_PER_ELEMENT
    const attributeCount = itemLength / CHESS_BOARD_ATTRIBUTE_LENGTH

    for (
        let attributeIndex = 0;
        attributeIndex < attributeCount;
        attributeIndex++
    ) {
        graphics.enableVertexAttribArray(attributeIndex)
        graphics.vertexAttribPointer(
            attributeIndex,
            CHESS_BOARD_ATTRIBUTE_LENGTH,
            graphics.SHORT,
            true,
            itemSize,
            firstItem * itemSize + (attributeIndex * itemSize) / attributeCount,
        )
    }
}

// Puts the shapes and the lines of the board on the graphics card
export const storeBoardShapes = (
    graphics: WebGL2RenderingContext,
    {
        draftCorners,
        lines,
        parts,
        woodCorners,
        woodTriangles,
    }: TypeChessBoardShapes,
): TypeChessBoardStorage => {
    const itemLists: Array<[Int16Array<ArrayBuffer>, number]> = [
        [woodCorners, CHESS_BOARD_WOOD_CORNER_LENGTH],
        [draftCorners, CHESS_BOARD_DRAFT_CORNER_LENGTH],
        [lines, CHESS_BOARD_LINE_LENGTH],
    ]
    const triangleBuffer = graphics.createBuffer()
    const [woodCorner, draftCorner, line] = itemLists.map(
        ([items, itemLength]) => {
            const array = graphics.createVertexArray()
            const buffer = graphics.createBuffer()

            graphics.bindVertexArray(array)
            graphics.bindBuffer(graphics.ARRAY_BUFFER, buffer)
            graphics.bufferData(
                graphics.ARRAY_BUFFER,
                items,
                graphics.STATIC_DRAW,
            )
            pointBoardAttributes(graphics, itemLength)

            return {array, buffer}
        },
    )

    for (
        let attributeIndex = 0;
        attributeIndex < CHESS_BOARD_LINE_LENGTH / CHESS_BOARD_ATTRIBUTE_LENGTH;
        attributeIndex++
    ) {
        graphics.vertexAttribDivisor(attributeIndex, 1)
    }
    graphics.bindVertexArray(woodCorner.array)
    graphics.bindBuffer(graphics.ELEMENT_ARRAY_BUFFER, triangleBuffer)
    graphics.bufferData(
        graphics.ELEMENT_ARRAY_BUFFER,
        woodTriangles,
        graphics.STATIC_DRAW,
    )

    return {
        buffers: [
            woodCorner.buffer,
            draftCorner.buffer,
            line.buffer,
            triangleBuffer,
        ],
        draftCornerArray: draftCorner.array,
        lineArray: line.array,
        lineBuffer: line.buffer,
        parts,
        woodCornerArray: woodCorner.array,
    }
}

// Tells the program in use where a part stands and how far it has changed
const placeBoardPart = (
    graphics: WebGL2RenderingContext,
    {place, tone}: TypeChessBoardPart,
    change: number,
): void => {
    graphics.vertexAttrib4fv(4, place)
    graphics.vertexAttrib2f(5, change, tone)
}

// Draws the wood of every part that has started to change
const drawBoardWood = (
    graphics: WebGL2RenderingContext,
    {parts, woodCornerArray}: TypeChessBoardStorage,
    border: number,
): void => {
    graphics.clear(graphics.DEPTH_BUFFER_BIT)
    graphics.bindVertexArray(woodCornerArray)
    for (const part of parts) {
        const change = findPartChange(part, border)
        if (change < -part.changeSpan) continue

        placeBoardPart(graphics, part, change)
        graphics.drawElements(
            graphics.TRIANGLES,
            part.woodCornerCount,
            graphics.UNSIGNED_SHORT,
            part.firstWoodCorner * Uint16Array.BYTES_PER_ELEMENT,
        )
    }
}

// Draws the draft of every part that isn't all wood yet
const drawBoardDraft = (
    graphics: WebGL2RenderingContext,
    {draftProgram, lineProgram}: TypeChessBoardPrograms,
    {draftCornerArray, lineArray, lineBuffer, parts}: TypeChessBoardStorage,
    border: number,
): void => {
    const draftParts = parts
        .filter(part => findPartChange(part, border) < part.changeSpan)
        .reverse()

    graphics.enable(graphics.BLEND)
    graphics.useProgram(draftProgram)
    graphics.bindVertexArray(draftCornerArray)
    for (const part of draftParts) {
        placeBoardPart(graphics, part, findPartChange(part, border))
        graphics.drawArrays(
            graphics.TRIANGLES,
            part.firstDraftCorner,
            part.draftCornerCount,
        )
    }

    graphics.depthMask(false)
    graphics.disable(graphics.CULL_FACE)
    graphics.useProgram(lineProgram)
    graphics.bindVertexArray(lineArray)
    graphics.bindBuffer(graphics.ARRAY_BUFFER, lineBuffer)
    for (const part of draftParts) {
        placeBoardPart(graphics, part, findPartChange(part, border))
        pointBoardAttributes(graphics, CHESS_BOARD_LINE_LENGTH, part.firstLine)
        graphics.drawArraysInstanced(
            graphics.TRIANGLE_STRIP,
            0,
            4,
            part.lineCount,
        )
    }
    graphics.depthMask(true)
    graphics.enable(graphics.CULL_FACE)
    graphics.disable(graphics.BLEND)
}

// Draws the board from the side to which it has turned
export const drawBoardView = (
    graphics: WebGL2RenderingContext,
    programs: TypeChessBoardPrograms,
    storage: TypeChessBoardStorage,
    boardTurn: number,
): void => {
    const border = findBoardBorder(boardTurn)

    for (const program of Object.values(programs)) {
        graphics.useProgram(program)
        graphics.uniform1f(
            graphics.getUniformLocation(program, 'boardTurn'),
            boardTurn,
        )
    }
    graphics.useProgram(programs.woodProgram)
    drawBoardWood(graphics, storage, border)
    drawBoardDraft(graphics, programs, storage, border)
}

// Stores how far each view sees, which tells later what a view hides
export const storeBoardDepths = (
    graphics: WebGL2RenderingContext,
    program: WebGLProgram,
    depthViews: WebGLTexture,
    storage: TypeChessBoardStorage,
): void => {
    const {height, layerCount, width} = CHESS_BOARD_DEPTH_TEXTURE
    const {depthTolerance, outlineWidth, slopeTolerance} =
        CHESS_BOARD_HIDDEN_EDGE

    // Chooses the texture layer that the graphics card draws the depth into
    const chooseLayer = (texture: WebGLTexture | null, viewIndex: number) =>
        graphics.framebufferTextureLayer(
            graphics.FRAMEBUFFER,
            graphics.DEPTH_ATTACHMENT,
            texture,
            0,
            viewIndex,
        )

    graphics.useProgram(program)
    graphics.uniform1f(
        graphics.getUniformLocation(program, 'outlineWidth'),
        outlineWidth,
    )
    graphics.uniform2f(
        graphics.getUniformLocation(program, 'visibleShare'),
        1,
        1,
    )
    graphics.viewport(0, 0, width, height)
    graphics.enable(graphics.POLYGON_OFFSET_FILL)
    graphics.polygonOffset(slopeTolerance, depthTolerance)
    for (let viewIndex = 0; viewIndex < layerCount; viewIndex++) {
        chooseLayer(depthViews, viewIndex)
        graphics.uniform1f(
            graphics.getUniformLocation(program, 'boardTurn'),
            viewIndex,
        )
        drawBoardWood(graphics, storage, -CHESS_BOARD_BORDER_REACH)
    }
    graphics.disable(graphics.POLYGON_OFFSET_FILL)
    chooseLayer(null, 0)
}

// Stores a picture as a layer of light and a smaller layer of tint
export const storeBoardPicture = (
    graphics: WebGL2RenderingContext,
    program: WebGLProgram,
    lightViews: WebGLTexture,
    tintViews: WebGLTexture,
    picture: ImageBitmap,
    viewIndex: number,
): void => {
    const layers: Array<[WebGLTexture, TypeChessBoardTexture]> = [
        [lightViews, CHESS_BOARD_LIGHT_TEXTURE],
        [tintViews, CHESS_BOARD_TINT_TEXTURE],
    ]

    graphics.useProgram(program)
    graphics.activeTexture(
        graphics.TEXTURE0 + CHESS_BOARD_PICTURE_TEXTURE.textureUnit,
    )
    graphics.texSubImage3D(
        graphics.TEXTURE_2D_ARRAY,
        0,
        0,
        0,
        0,
        CHESS_BOARD_PICTURE_TEXTURE.width,
        CHESS_BOARD_PICTURE_TEXTURE.height,
        1,
        graphics.RGBA,
        graphics.UNSIGNED_BYTE,
        picture,
    )
    for (const [texture, {height, width}] of layers) {
        graphics.framebufferTextureLayer(
            graphics.FRAMEBUFFER,
            graphics.COLOR_ATTACHMENT0,
            texture,
            0,
            viewIndex,
        )
        graphics.viewport(0, 0, width, height)
        graphics.uniform1i(
            graphics.getUniformLocation(program, 'isTint'),
            Number(texture === tintViews),
        )
        graphics.drawArrays(graphics.TRIANGLES, 0, 3)
    }
}
