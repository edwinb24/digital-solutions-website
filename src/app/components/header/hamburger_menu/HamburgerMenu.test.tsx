import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import HamburgerMenu from './HamburgerMenu'

describe('HamburgerMenu', () => {
    it('offers to open the menu when it is closed', () => {
        render(
            <HamburgerMenu
                hamburgerOpen={false}
                ref={null}
                onToggle={jest.fn()}
            />,
        )

        expect(
            screen.getByRole('button', {name: 'Open menu'}),
        ).toHaveAttribute('aria-expanded', 'false')
    })

    it('offers to close the menu when it is open', () => {
        render(
            <HamburgerMenu hamburgerOpen ref={null} onToggle={jest.fn()} />,
        )

        expect(
            screen.getByRole('button', {name: 'Close menu'}),
        ).toHaveAttribute('aria-expanded', 'true')
    })

    it('toggles on click, Enter and Space', async () => {
        const onToggle = jest.fn()
        render(
            <HamburgerMenu
                hamburgerOpen={false}
                ref={null}
                onToggle={onToggle}
            />,
        )
        const menuButton = screen.getByRole('button')

        await userEvent.click(menuButton)
        await userEvent.keyboard('{Enter}')
        await userEvent.keyboard(' ')

        expect(onToggle).toHaveBeenCalledTimes(3)
    })
})
