import type {
    TypeChessBoardPart,
    TypeChessBoardShapes,
    TypeChessBoardTexture,
} from '@/SharedTypes'
import {
    CHESS_BOARD_CORNER_LENGTH,
    CHESS_BOARD_DEPTH_TEXTURE,
    CHESS_BOARD_HIDDEN_EDGE,
    CHESS_BOARD_LIGHT_TEXTURE,
    CHESS_BOARD_PICTURE_TEXTURE,
    CHESS_BOARD_TINT_TEXTURE,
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

// Puts the shapes of the board on the graphics card
export const storeBoardShapes = (
    graphics: WebGL2RenderingContext,
    {corners, triangles}: TypeChessBoardShapes,
): Array<WebGLBuffer> => {
    const cornerBuffer = graphics.createBuffer()
    const triangleBuffer = graphics.createBuffer()
    const cornerSize = CHESS_BOARD_CORNER_LENGTH * corners.BYTES_PER_ELEMENT

    graphics.bindBuffer(graphics.ARRAY_BUFFER, cornerBuffer)
    graphics.bufferData(graphics.ARRAY_BUFFER, corners, graphics.STATIC_DRAW)
    graphics.bindBuffer(graphics.ELEMENT_ARRAY_BUFFER, triangleBuffer)
    graphics.bufferData(
        graphics.ELEMENT_ARRAY_BUFFER,
        triangles,
        graphics.STATIC_DRAW,
    )
    for (const attributeIndex of [0, 1]) {
        graphics.enableVertexAttribArray(attributeIndex)
        graphics.vertexAttribPointer(
            attributeIndex,
            CHESS_BOARD_CORNER_LENGTH / 2,
            graphics.SHORT,
            true,
            cornerSize,
            (attributeIndex * cornerSize) / 2,
        )
    }

    return [cornerBuffer, triangleBuffer]
}

// Draws every part of the board with the program in use
export const drawBoardParts = (
    graphics: WebGL2RenderingContext,
    parts: Array<TypeChessBoardPart>,
): void => {
    graphics.clear(graphics.DEPTH_BUFFER_BIT)
    for (const {firstTriangleCorner, place, triangleCornerCount} of parts) {
        graphics.vertexAttrib4fv(2, place)
        graphics.drawElements(
            graphics.TRIANGLES,
            triangleCornerCount,
            graphics.UNSIGNED_SHORT,
            firstTriangleCorner * Uint16Array.BYTES_PER_ELEMENT,
        )
    }
}

// Stores how far each view sees, which tells later what a view hides
export const storeBoardDepths = (
    graphics: WebGL2RenderingContext,
    program: WebGLProgram,
    depthViews: WebGLTexture,
    parts: Array<TypeChessBoardPart>,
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
        drawBoardParts(graphics, parts)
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
