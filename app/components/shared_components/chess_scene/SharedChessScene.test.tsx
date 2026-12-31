import {CHESS_BOARD_SCENE, KNIGHT_SCENE} from '@/utils/constants'
import {render} from '@testing-library/react'
import SharedChessScene from './SharedChessScene'

const CONDITIONS_FOR_MOVEMENT = [
    '(hover: hover)',
    '(min-width: 851px)',
    '(pointer: fine)',
    '(prefers-reduced-motion: no-preference)',
]

describe('SharedChessScene', () => {
    it('starts as a still picture that fits the screen', () => {
        const {container} = render(
            <SharedChessScene scene={CHESS_BOARD_SCENE} />,
        )

        const desktopPicture = container.querySelector('img')
        const mobilePicture = container.querySelector('source')

        expect(desktopPicture).toHaveAttribute(
            'src',
            '/chess-board/desktop.avif',
        )
        expect(mobilePicture).toHaveAttribute(
            'srcset',
            '/chess-board/mobile.avif',
        )
        expect(mobilePicture).toHaveAttribute(
            'media',
            'only screen and (max-width: 850px)',
        )
    })

    it.each([
        ['chessboard', CHESS_BOARD_SCENE],
        ['single piece', KNIGHT_SCENE],
    ])('loads the still picture of a %s early', (_, scene) => {
        const {container} = render(<SharedChessScene scene={scene} />)

        const desktopPicture = container.querySelector('img')

        expect(desktopPicture).toHaveAttribute('loading', 'eager')
    })

    it('gives small screens an empty picture in place of a piece', () => {
        const {container} = render(<SharedChessScene scene={KNIGHT_SCENE} />)

        const mobilePicture = container.querySelector('source')
        expect(mobilePicture?.srcset).toMatch(/^data:image/)
        expect(mobilePicture).toHaveAttribute(
            'media',
            'only screen and (max-width: 850px)',
        )
    })

    it('downloads its first files early, only where the board moves', () => {
        render(<SharedChessScene scene={CHESS_BOARD_SCENE} />)

        const preloadLinks = Array.from(document.head.querySelectorAll('link'))
        const preloadedFiles = preloadLinks.map(
            ({href}) => new URL(href).pathname,
        )

        expect(preloadedFiles).toEqual([
            '/chess-board/shapes.bin',
            '/chess-board/color/view-16.avif',
        ])
        preloadLinks.forEach(({media}) => {
            expect(media.split(' and ').toSorted()).toEqual(
                CONDITIONS_FOR_MOVEMENT,
            )
        })
    })

    it('is hidden from assistive technology because it is decorative', () => {
        const {container} = render(
            <SharedChessScene scene={CHESS_BOARD_SCENE} />,
        )

        const boardLayers = Array.from(
            container.querySelectorAll('img, canvas, ul'),
        )

        expect(boardLayers).toHaveLength(3)
        boardLayers.forEach(boardLayer => {
            expect(
                boardLayer.closest("[aria-hidden='true']"),
            ).toBeInTheDocument()
        })
    })
})
