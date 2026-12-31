import {CHESS_BOARD_SCENE} from '@/utils/constants'

export type CardObject = {
    content: unknown
    isLinked: boolean
    layers: Array<Array<string>>
    rows: Array<string>
    shaderCount: number
    values: Record<string, Array<number>>
}

export type DrawnPart = {
    firstItem: number
    itemCount: number
    place: Array<number>
    turn: number
}

export type BoardDrawing = {
    draftParts: Array<DrawnPart>
    isStillPicture: boolean
    lineParts: Array<DrawnPart>
    pictures: Array<string>
    woodParts: Array<DrawnPart>
}

export const BROKEN_PICTURE = 'broken picture'

// Stands in for a graphics card, and remembers what its canvas has shown
export const createGraphicsCard = (graphicsError = 0) => {
    const chosenLayers: Record<string, Array<string> | undefined> = {}
    const drawings: Array<BoardDrawing> = []
    const keptObjects = new Set<CardObject>()
    const unitTextures: Array<CardObject> = []
    let activeUnit = 0
    let boundBuffer: CardObject
    let firstLine = 0
    let isCanvasChosen = true
    let partPlace: Array<number> = []
    let skippedRowCount = 0
    let usedProgram: CardObject

    // Adds an object, which stays on the card until the page deletes it
    const createObject = () => {
        const cardObject: CardObject = {
            content: null,
            isLinked: false,
            layers: [],
            rows: [],
            shaderCount: 0,
            values: {},
        }
        keptObjects.add(cardObject)

        return cardObject
    }

    // Removes an object from the card
    const deleteObject = (cardObject: CardObject) => {
        keptObjects.delete(cardObject)
    }

    // Changes a value of a program, but only while that program is in use
    const setValue = (
        {program, valueName}: {program: CardObject; valueName: string},
        ...value: Array<number>
    ) => {
        if (program === usedProgram) program.values[valueName] = value
    }

    // Describes the part that the page draws now
    const describePart = (firstItem: number, itemCount: number) => ({
        firstItem,
        itemCount,
        place: partPlace,
        turn: usedProgram.values.boardTurn[0],
    })

    // Names the picture that was sent last, if all its rows are in place
    const nameSentPicture = () => {
        const {rows} = unitTextures[usedProgram.values.pictures[0]]
        const [pictureURL] = rows[0].split(' ')
        const isWhole =
            rows.length === CHESS_BOARD_SCENE.pictures.height &&
            rows.every((row, rowIndex) => row === `${pictureURL} ${rowIndex}`)

        return isWhole ? pictureURL : BROKEN_PICTURE
    }

    // Names the picture of a view, if the card has stored it completely
    const nameStoredPicture = (viewIndex: number) => {
        const {depthViews, lightViews, tintViews} = usedProgram.values
        const [depthLayer, lightLayer, tintLayer] = [
            depthViews,
            lightViews,
            tintViews,
        ].map(([textureUnit]) => unitTextures[textureUnit].layers[viewIndex])
        const [pictureURL] = String(lightLayer).split(' ')
        const isComplete =
            String(lightLayer) === `${pictureURL} light` &&
            String(tintLayer) === `${pictureURL} tint` &&
            depthLayer.length > 0 &&
            depthLayer.every(depth => depth === `depth ${viewIndex}`)

        return isComplete ? pictureURL : BROKEN_PICTURE
    }

    const card = {
        COLOR_BUFFER_BIT: 1,
        DEPTH_BUFFER_BIT: 2,
        TEXTURE0: 0,
        activeTexture: (textureUnit: number) => {
            activeUnit = textureUnit
        },
        attachShader: (program: CardObject) => {
            program.shaderCount++
        },
        bindBuffer: (_: string, buffer: CardObject) => {
            boundBuffer = buffer
        },
        bindFramebuffer: (_: string, frame: CardObject | null) => {
            isCanvasChosen = !frame
        },
        bindTexture: (_: string, texture: CardObject) => {
            unitTextures[activeUnit] = texture
        },
        bufferData: (_: string, content: unknown) => {
            boundBuffer.content = content
        },
        clear: (clearedValues: number) => {
            if (!isCanvasChosen) return

            drawings.push({
                draftParts: [],
                isStillPicture: clearedValues === card.COLOR_BUFFER_BIT,
                lineParts: [],
                pictures: [],
                woodParts: [],
            })
        },
        createBuffer: createObject,
        createFramebuffer: createObject,
        createProgram: createObject,
        createShader: () => ({}),
        createTexture: createObject,
        deleteBuffer: deleteObject,
        deleteFramebuffer: deleteObject,
        deleteProgram: deleteObject,
        deleteTexture: deleteObject,
        drawArrays: (_: string, firstCorner: number, cornerCount: number) => {
            if (isCanvasChosen) {
                const draftPart = describePart(firstCorner, cornerCount)
                drawings.at(-1)?.draftParts.push(draftPart)
                return
            }

            const pictureKind = usedProgram.values.isTint[0] ? 'tint' : 'light'
            chosenLayers.COLOR_ATTACHMENT0?.push(
                `${nameSentPicture()} ${pictureKind}`,
            )
        },
        drawArraysInstanced: (...drawSettings: Array<unknown>) => {
            const lineCount = Number(drawSettings.at(-1))
            drawings.at(-1)?.lineParts.push(describePart(firstLine, lineCount))
        },
        drawElements: (...drawSettings: Array<unknown>) => {
            const [, cornerCount, , byteOffset] = drawSettings.map(Number)
            const woodPart = describePart(
                byteOffset / Uint16Array.BYTES_PER_ELEMENT,
                cornerCount,
            )
            if (!isCanvasChosen) {
                chosenLayers.DEPTH_ATTACHMENT?.push(`depth ${woodPart.turn}`)
                return
            }

            const drawing = drawings.at(-1)!
            drawing.woodParts.push(woodPart)
            if (drawing.pictures.length > 0) return

            const [firstView, lastView] = usedProgram.values.loadedViews
            for (let view = firstView; view <= lastView; view++) {
                drawing.pictures.push(nameStoredPicture(view))
            }
        },
        framebufferTextureLayer: (
            _: string,
            attachment: string,
            texture: CardObject | null,
            __: number,
            layerIndex: number,
        ) => {
            chosenLayers[attachment] = texture?.layers[layerIndex]
        },
        getError: () => graphicsError,
        getExtension: (): object | null => ({}),
        getProgramParameter: ({isLinked}: CardObject) => isLinked,
        getUniformLocation: (program: CardObject, valueName: string) => ({
            program,
            valueName,
        }),
        linkProgram: (program: CardObject) => {
            program.isLinked = program.shaderCount === 2
        },
        pixelStorei: (_: string, rowCount: number) => {
            skippedRowCount = rowCount
        },
        texStorage3D: (...storageSettings: Array<unknown>) => {
            unitTextures[activeUnit].layers = Array.from(
                {length: Number(storageSettings.at(-1))},
                () => [],
            )
        },
        texSubImage3D: (...pictureSettings: Array<unknown>) => {
            const [firstRow, , , rowCount] = pictureSettings
                .slice(3)
                .map(Number)
            const {pictureURL} = pictureSettings.at(-1) as {pictureURL: string}

            for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
                unitTextures[activeUnit].rows[firstRow + rowIndex] =
                    `${pictureURL} ${skippedRowCount + rowIndex}`
            }
        },
        uniform1f: setValue,
        uniform1fv: (
            valuePlace: Parameters<typeof setValue>[0],
            values: Array<number>,
        ) => setValue(valuePlace, ...values),
        uniform1i: setValue,
        uniform2f: setValue,
        useProgram: (program: CardObject) => {
            usedProgram = program
        },
        vertexAttrib4fv: (_: number, place: Array<number>) => {
            partPlace = place
        },
        vertexAttribPointer: (...readSettings: Array<unknown>) => {
            const [attributeIndex] = readSettings
            const [lineSize, byteOffset] = readSettings.slice(4).map(Number)
            if (attributeIndex === 0) firstLine = byteOffset / lineSize
        },
    }

    return {
        drawings,
        graphics: new Proxy(card, {
            get: (_, name) =>
                Reflect.get(card, name) ??
                (name === String(name).toUpperCase() ? name : () => undefined),
        }) as unknown as WebGL2RenderingContext,
        keptObjects,
    }
}
