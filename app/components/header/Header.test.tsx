import type {TypeMenuLink} from '@/SharedTypes'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {usePathname} from 'next/navigation'
import Header from './Header'

jest.mock('next/navigation', () => ({usePathname: jest.fn()}))

const usePathnameMock = jest.mocked(usePathname)

const menuLinksFixture: Array<TypeMenuLink> = [
    {id: 'services', link: '/services', title: 'Services'},
    {id: 'approach', link: '/approach', title: 'Approach'},
    {id: 'insight', link: '/insight', title: 'Insight'},
    {id: 'about', link: '/about', title: 'About'},
]

describe('Header', () => {
    beforeEach(() => {
        usePathnameMock.mockReturnValue('/')
    })

    it('links to the home page, the menu pages and the contact page', () => {
        render(<Header menuLinks={menuLinksFixture} />)

        const headerLinks = screen.getAllByRole('link')

        expect(headerLinks.map(link => link.getAttribute('href'))).toEqual([
            '/',
            '/services',
            '/approach',
            '/insight',
            '/about',
            '/contact',
        ])
    })

    it.each([
        ['/services', 'Services'],
        ['/approach', 'Approach'],
        ['/insight', 'Insight'],
        ['/insight/five-security-checks-before-launch', 'Insight'],
        ['/about', 'About'],
    ])('marks only the link of the current page on %s', (path, title) => {
        usePathnameMock.mockReturnValue(path)

        render(<Header menuLinks={menuLinksFixture} />)

        const currentLinks = screen.getAllByRole('link', {current: 'page'})
        expect(currentLinks.map(link => link.textContent)).toEqual([title])
    })

    it.each(['/', '/contact', '/code-review', '/about-us'])(
        'marks no menu link on %s',
        path => {
            usePathnameMock.mockReturnValue(path)

            render(<Header menuLinks={menuLinksFixture} />)

            expect(
                screen.queryByRole('link', {current: 'page'}),
            ).not.toBeInTheDocument()
        },
    )

    it('opens and closes the menu when its button is clicked', async () => {
        render(<Header menuLinks={menuLinksFixture} />)

        await userEvent.click(screen.getByRole('button', {name: 'Open menu'}))
        const openMenuButton = screen.getByRole('button', {name: 'Close menu'})
        expect(openMenuButton).toHaveAttribute('aria-expanded', 'true')

        await userEvent.click(openMenuButton)
        expect(
            screen.getByRole('button', {name: 'Open menu'}),
        ).toHaveAttribute('aria-expanded', 'false')
    })

    it('closes the menu when one of its links is clicked', async () => {
        render(<Header menuLinks={menuLinksFixture} />)
        await userEvent.click(screen.getByRole('button'))

        await userEvent.click(screen.getByRole('link', {name: 'Services'}))

        expect(
            screen.getByRole('button', {name: 'Open menu'}),
        ).toBeInTheDocument()
    })
})
