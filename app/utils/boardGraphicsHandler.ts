import type {
    TypeChessBoardPart,
    TypeChessBoardPrograms,
    TypeChessBoardShapes,
    TypeChessBoardStorage,
    TypeChessBoardTexture,
    TypeChessBoardViewPrograms,
    TypeChessBoardViewRange,
    TypeChessBoardViews,
    TypeChessScene,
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
    graphics.getExtension('KHR_parallel_shader_compile')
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

// Tells whether the graphics card has built all programs
export const areBoardProgramsReady = (
    graphics: WebGL2RenderingContext,
    programs: Array<WebGLProgram>,
): boolean => {
    const buildStatus = graphics.getExtension('KHR_parallel_shader_compile')

    return (
        !buildStatus ||
        programs.every(program =>
            graphics.getProgramParameter(
                program,
                buildStatus.COMPLETION_STATUS_KHR,
            ),
        )
    )
}

// Makes a texture with a layer for each view that it stores
const createBoardTexture = (
    graphics: WebGL2RenderingContext,
    {
        layerCount,
        pictureShare,
        storageFormat,
        textureUnit,
    }: TypeChessBoardTexture,
    {pictures}: TypeChessScene,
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
        pictures.width * pictureShare,
        pictures.height * pictureShare,
        layerCount,
    )

    return texture
}

// Chooses the texture layer that the graphics card draws into
const chooseBoardLayer = (
    graphics: WebGL2RenderingContext,
    attachment: number,
    texture: WebGLTexture | null,
    viewIndex = 0,
): void => {
    graphics.framebufferTextureLayer(
        graphics.FRAMEBUFFER,
        attachment,
        texture,
        0,
        viewIndex,
    )
}

// Reserves the memory of all views early, because this takes a long time
export const createBoardViews = (
    graphics: WebGL2RenderingContext,
    scene: TypeChessScene,
): TypeChessBoardViews => {
    const layerFrame = graphics.createFramebuffer()
    const [depthViews, lightViews, pictureTexture, tintViews] = [
        CHESS_BOARD_DEPTH_TEXTURE,
        CHESS_BOARD_LIGHT_TEXTURE,
        CHESS_BOARD_PICTURE_TEXTURE,
        CHESS_BOARD_TINT_TEXTURE,
    ].map(boardTexture => createBoardTexture(graphics, boardTexture, scene))
    const viewTextures: Array<[number, WebGLTexture]> = [
        [graphics.DEPTH_ATTACHMENT, depthViews],
        [graphics.COLOR_ATTACHMENT0, lightViews],
        [graphics.COLOR_ATTACHMENT0, tintViews],
    ]

    graphics.bindFramebuffer(graphics.FRAMEBUFFER, layerFrame)
    for (const [attachment, texture] of viewTextures) {
        chooseBoardLayer(graphics, attachment, texture)
        graphics.clear(graphics.COLOR_BUFFER_BIT | graphics.DEPTH_BUFFER_BIT)
        chooseBoardLayer(graphics, attachment, null)
    }
    graphics.bindFramebuffer(graphics.FRAMEBUFFER, null)

    return {depthViews, layerFrame, lightViews, pictureTexture, tintViews}
}

// Frees the memory of all views
export const deleteBoardViews = (
    graphics: WebGL2RenderingContext,
    {layerFrame, ...textures}: TypeChessBoardViews,
): void => {
    graphics.deleteFramebuffer(layerFrame)
    Object.values(textures).forEach(texture => graphics.deleteTexture(texture))
}

// Tells a program how the scene looks, and where it finds its textures
export const prepareBoardProgram = (
    graphics: WebGL2RenderingContext,
    program: WebGLProgram,
    {camera, isSeeThrough, lineWidth, pictures}: TypeChessScene,
): void => {
    const pictureShape = pictures.height / pictures.width
    const sceneValues: Array<[string, Array<number>]> = [
        ['boardMiddle', camera.boardMiddle],
        ['middleHeading', [camera.middleHeading]],
        ['paperOpacity', [Number(!isSeeThrough)]],
        ['pictureLineWidth', [lineWidth]],
        ['picturePixels', [pictures.width, pictures.height]],
        [
            'pictureSize',
            [camera.pictureWidth, camera.pictureWidth * pictureShape],
        ],
        ['pitch', [camera.pitch]],
        ['verticalPosition', [pictures.verticalPosition]],
    ]

    graphics.useProgram(program)
    for (const [uniformName, values] of sceneValues) {
        const uniform = graphics.getUniformLocation(program, uniformName)
        if (values.length === 3) graphics.uniform3fv(uniform, values)
        else if (values.length === 2) graphics.uniform2fv(uniform, values)
        else graphics.uniform1fv(uniform, values)
    }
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
    graphics.clear(graphics.COLOR_BUFFER_BIT | graphics.DEPTH_BUFFER_BIT)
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
    loadedViews: TypeChessBoardViewRange,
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
    graphics.uniform2f(
        graphics.getUniformLocation(programs.woodProgram, 'loadedViews'),
        loadedViews.first,
        loadedViews.last,
    )
    drawBoardWood(graphics, storage, border)
    drawBoardDraft(graphics, programs, storage, border)
}

// Sends one strip of a picture to the graphics card
export const sendPictureStrip = (
    graphics: WebGL2RenderingContext,
    picture: ImageBitmap,
    {pictures}: TypeChessScene,
    stripIndex: number,
    stripCount: number,
): void => {
    const stripHeight = pictures.height / stripCount
    const firstRow = stripIndex * stripHeight

    graphics.activeTexture(
        graphics.TEXTURE0 + CHESS_BOARD_PICTURE_TEXTURE.textureUnit,
    )
    graphics.pixelStorei(graphics.UNPACK_SKIP_ROWS, firstRow)
    graphics.texSubImage3D(
        graphics.TEXTURE_2D_ARRAY,
        0,
        0,
        firstRow,
        0,
        pictures.width,
        stripHeight,
        1,
        graphics.RGBA,
        graphics.UNSIGNED_BYTE,
        picture,
    )
    graphics.pixelStorei(graphics.UNPACK_SKIP_ROWS, 0)
}

// Stores how far a view sees, which tells later what the view hides
const storeBoardDepth = (
    graphics: WebGL2RenderingContext,
    program: WebGLProgram,
    depthViews: WebGLTexture,
    storage: TypeChessBoardStorage,
    {pictures}: TypeChessScene,
    viewIndex: number,
): void => {
    const {pictureShare} = CHESS_BOARD_DEPTH_TEXTURE
    const {depthTolerance, outlineWidth, slopeTolerance} =
        CHESS_BOARD_HIDDEN_EDGE

    graphics.useProgram(program)
    graphics.uniform1f(
        graphics.getUniformLocation(program, 'boardTurn'),
        viewIndex,
    )
    graphics.uniform1f(
        graphics.getUniformLocation(program, 'outlineWidth'),
        outlineWidth,
    )
    graphics.uniform2f(
        graphics.getUniformLocation(program, 'visibleShare'),
        1,
        1,
    )
    graphics.viewport(
        0,
        0,
        pictures.width * pictureShare,
        pictures.height * pictureShare,
    )
    graphics.enable(graphics.POLYGON_OFFSET_FILL)
    graphics.polygonOffset(slopeTolerance, depthTolerance)
    chooseBoardLayer(
        graphics,
        graphics.DEPTH_ATTACHMENT,
        depthViews,
        viewIndex,
    )
    drawBoardWood(graphics, storage, -CHESS_BOARD_BORDER_REACH)
    chooseBoardLayer(graphics, graphics.DEPTH_ATTACHMENT, null)
    graphics.disable(graphics.POLYGON_OFFSET_FILL)
}

// Stores the sent picture as a layer of light and a smaller layer of tint
const storeBoardPicture = (
    graphics: WebGL2RenderingContext,
    program: WebGLProgram,
    lightViews: WebGLTexture,
    tintViews: WebGLTexture,
    {pictures}: TypeChessScene,
    viewIndex: number,
): void => {
    const layers: Array<[WebGLTexture, TypeChessBoardTexture]> = [
        [lightViews, CHESS_BOARD_LIGHT_TEXTURE],
        [tintViews, CHESS_BOARD_TINT_TEXTURE],
    ]

    graphics.useProgram(program)
    for (const [texture, {pictureShare}] of layers) {
        chooseBoardLayer(
            graphics,
            graphics.COLOR_ATTACHMENT0,
            texture,
            viewIndex,
        )
        graphics.viewport(
            0,
            0,
            pictures.width * pictureShare,
            pictures.height * pictureShare,
        )
        graphics.uniform1i(
            graphics.getUniformLocation(program, 'isTint'),
            Number(texture === tintViews),
        )
        graphics.drawArrays(graphics.TRIANGLES, 0, 3)
    }
    chooseBoardLayer(graphics, graphics.COLOR_ATTACHMENT0, null)
}

// Adds the view of the picture that was sent last to the board
export const storeBoardView = (
    graphics: WebGL2RenderingContext,
    {depthProgram, pictureProgram}: TypeChessBoardViewPrograms,
    {depthViews, layerFrame, lightViews, tintViews}: TypeChessBoardViews,
    storage: TypeChessBoardStorage,
    scene: TypeChessScene,
    viewIndex: number,
): void => {
    graphics.bindFramebuffer(graphics.FRAMEBUFFER, layerFrame)
    storeBoardDepth(
        graphics,
        depthProgram,
        depthViews,
        storage,
        scene,
        viewIndex,
    )
    storeBoardPicture(
        graphics,
        pictureProgram,
        lightViews,
        tintViews,
        scene,
        viewIndex,
    )
    graphics.bindFramebuffer(graphics.FRAMEBUFFER, null)
    graphics.viewport(
        0,
        0,
        graphics.drawingBufferWidth,
        graphics.drawingBufferHeight,
    )
}
