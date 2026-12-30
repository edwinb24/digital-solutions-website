import {buildBoardPictureURL, findBoardTurn} from '@/utils/chessBoardHandler'

const SCREEN_WIDTH = 1600

describe('buildBoardPictureURL', () => {
    it.each([
        ['first', 0, '/chess-board/color/view-01.avif'],
        ['last', 30, '/chess-board/color/view-31.avif'],
    ])('names the file of the %s view', (_, viewIndex, pictureURL) => {
        expect(buildBoardPictureURL('/chess-board/color', viewIndex)).toBe(
            pictureURL,
        )
    })
})

describe('findBoardTurn', () => {
    it.each([
        ['the left edge', 0, 30],
        ['the middle', 800, 15],
        ['a place between two views', 700, 16.875],
        ['the right edge', 1600, 0],
    ])('gives the turn for %s of the screen', (_, mousePosition, turn) => {
        expect(findBoardTurn(mousePosition, SCREEN_WIDTH)).toBe(turn)
    })

    it.each([
        ['left', -40, 30],
        ['right', 1640, 0],
    ])('stops at the last view past the %s edge', (_, mousePosition, turn) => {
        expect(findBoardTurn(mousePosition, SCREEN_WIDTH)).toBe(turn)
    })
})
