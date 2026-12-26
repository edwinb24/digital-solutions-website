import {MENU_PAGE_LINKS, START_CONVERSATION_LINK} from '@/utils/constants'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Header from './Header'

describe('Header', () => {
    it('links to the home page, the menu pages and the contact page', () => {
        render(<Header />)

        const headerLinks = screen.getAllByRole('link')

        expect(headerLinks.map(link => link.getAttribute('href'))).toEqual([
            '/',
            ...MENU_PAGE_LINKS.map(pageLink => pageLink.link),
            START_CONVERSATION_LINK.link,
        ])
    })

    it('opens and closes the menu when its button is clicked', async () => {
        render(<Header />)

        await userEvent.click(screen.getByRole('button', {name: 'Open menu'}))
        const openMenuButton = screen.getByRole('button', {name: 'Close menu'})
        expect(openMenuButton).toHaveAttribute('aria-expanded', 'true')

        await userEvent.click(openMenuButton)
        expect(
            screen.getByRole('button', {name: 'Open menu'}),
        ).toHaveAttribute('aria-expanded', 'false')
    })

    it('closes the menu when one of its links is clicked', async () => {
        render(<Header />)
        await userEvent.click(screen.getByRole('button'))

        await userEvent.click(screen.getByRole('link', {name: 'Services'}))

        expect(
            screen.getByRole('button', {name: 'Open menu'}),
        ).toBeInTheDocument()
    })
})
