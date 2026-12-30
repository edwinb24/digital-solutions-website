import {render} from '@testing-library/react'
import ChessBoard from './ChessBoard'

describe('ChessBoard', () => {
    it('starts as a still picture of the middle view for each screen', () => {
        const {container} = render(<ChessBoard />)

        const desktopPicture = container.querySelector('img')
        const mobilePicture = container.querySelector('source')

        expect(desktopPicture).toHaveAttribute(
            'src',
            '/chess-board/color/view-16.avif',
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

    it('is hidden from assistive technology because it is decorative', () => {
        const {container} = render(<ChessBoard />)

        const boardLayers = Array.from(
            container.querySelectorAll('img, canvas'),
        )

        expect(boardLayers).toHaveLength(2)
        boardLayers.forEach(boardLayer => {
            expect(
                boardLayer.closest("[aria-hidden='true']"),
            ).toBeInTheDocument()
        })
    })
})
