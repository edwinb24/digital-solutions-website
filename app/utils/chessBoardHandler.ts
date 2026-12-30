import type {TypeChessBoardShapes} from '@/SharedTypes'
import {
    CHESS_BOARD_CORNER_LENGTH,
    CHESS_BOARD_PART_LENGTH,
    CHESS_BOARD_PICTURES,
    CHESS_BOARD_VIEW_COUNT,
} from '@/utils/constants'

// Builds the address of a picture that shows one view of the chessboard
export const buildBoardPictureURL = (
    folder: string,
    viewIndex: number,
): string => `${folder}/view-${String(viewIndex + 1).padStart(2, '0')}.avif`

// Finds how many views the board turns for a mouse position on the screen
export const findBoardTurn = (
    mousePosition: number,
    screenWidth: number,
): number => {
    const mouseShare = Math.min(Math.max(mousePosition / screenWidth, 0), 1)

    return (1 - mouseShare) * (CHESS_BOARD_VIEW_COUNT - 1)
}

// Finds the size of a picture of the board that covers a whole area
export const findCoveringScale = (width: number, height: number): number =>
    Math.max(
        width / CHESS_BOARD_PICTURES.width,
        height / CHESS_BOARD_PICTURES.height,
    )

// Reads the shapes of the pieces, the board and the table from their file
export const readBoardShapes = (
    shapesFile: ArrayBuffer,
): TypeChessBoardShapes => {
    const lengths = new Uint32Array(shapesFile, 0, 3)
    const [partCount, cornerCount, triangleCornerCount] = lengths
    const partValues = new Float32Array(
        shapesFile,
        lengths.byteLength,
        partCount * CHESS_BOARD_PART_LENGTH,
    )
    const corners = new Int16Array(
        shapesFile,
        partValues.byteOffset + partValues.byteLength,
        cornerCount * CHESS_BOARD_CORNER_LENGTH,
    )
    const triangles = new Uint16Array(
        shapesFile,
        corners.byteOffset + corners.byteLength,
        triangleCornerCount,
    )
    const parts = Array.from({length: partCount}, (_, partIndex) => {
        const [firstTriangleCorner, partTriangleCornerCount, ...place] =
            partValues.subarray(
                partIndex * CHESS_BOARD_PART_LENGTH,
                (partIndex + 1) * CHESS_BOARD_PART_LENGTH,
            )

        return {
            firstTriangleCorner,
            place,
            triangleCornerCount: partTriangleCornerCount,
        }
    })

    return {corners, parts, triangles}
}
