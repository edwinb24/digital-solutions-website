import {CHESS_BOARD_VIEW_COUNT} from '@/utils/constants'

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
