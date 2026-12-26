import {MENU_PAGE_LINKS, START_CONVERSATION_LINK} from '@/utils/constants'
import {expect, type Page, test} from '@playwright/test'

// Finds the main navigation inside the site header
const getMainNavigation = (page: Page) =>
    page
        .getByRole('banner')
        .getByRole('navigation', {name: 'Main'})

test.describe('Navigation menu on desktop', () => {
    test.skip(({isMobile}) => isMobile, 'Desktop layout only')

    test('shows every menu link when loaded', async ({page}) => {
        await page.goto('/')

        const mainNavigation = getMainNavigation(page)
        for (const pageLink of MENU_PAGE_LINKS) {
            await expect(
                mainNavigation.getByRole('link', {
                    exact: true,
                    name: pageLink.title,
                }),
            ).toBeVisible()
        }
    })

    test('shows the call to action when loaded', async ({page}) => {
        await page.goto('/')

        await expect(
            page.getByRole('banner').getByRole('link', {
                name: START_CONVERSATION_LINK.title,
            }),
        ).toBeVisible()
    })

    test('hides the menu button when loaded', async ({page}) => {
        await page.goto('/')

        await expect(getMainNavigation(page)).toBeVisible()
        await expect(
            page.getByRole('button', {name: 'Open menu'}),
        ).toBeHidden()
    })
})

test.describe('Navigation menu on mobile', () => {
    test.skip(({isMobile}) => !isMobile, 'Mobile layout only')

    test('hides the menu links when loaded', async ({page}) => {
        await page.goto('/')

        await expect(
            page.getByRole('button', {name: 'Open menu'}),
        ).toBeVisible()
        for (const pageLink of MENU_PAGE_LINKS) {
            await expect(
                getMainNavigation(page).getByRole('link', {
                    exact: true,
                    name: pageLink.title,
                }),
            ).toBeHidden()
        }
    })

    test('shows the menu links when the button is pressed', async ({page}) => {
        await page.goto('/')

        await page
            .getByRole('button', {name: 'Open menu'})
            .click()

        await expect(
            page.getByRole('button', {name: 'Close menu'}),
        ).toHaveAttribute('aria-expanded', 'true')
        for (const pageLink of MENU_PAGE_LINKS) {
            await expect(
                getMainNavigation(page).getByRole('link', {
                    exact: true,
                    name: pageLink.title,
                }),
            ).toBeVisible()
        }
    })

    test('hides the menu when the button is pressed again', async ({page}) => {
        await page.goto('/')
        await page
            .getByRole('button', {name: 'Open menu'})
            .click()
        await expect(getMainNavigation(page)).toBeVisible()

        await page
            .getByRole('button', {name: 'Close menu'})
            .click()

        await expect(getMainNavigation(page)).toBeHidden()
    })

    test('hides the menu when a link is clicked', async ({page}) => {
        await page.goto('/')
        await page
            .getByRole('button', {name: 'Open menu'})
            .click()
        await expect(getMainNavigation(page)).toBeVisible()

        await getMainNavigation(page)
            .getByRole('link', {exact: true, name: MENU_PAGE_LINKS[0].title})
            .click()

        await expect(getMainNavigation(page)).toBeHidden()
    })

    test('closes the menu and refocuses the button on Escape', async ({
        page,
    }) => {
        await page.goto('/')
        await page
            .getByRole('button', {name: 'Open menu'})
            .click()
        await expect(getMainNavigation(page)).toBeVisible()
        await getMainNavigation(page)
            .getByRole('link', {exact: true, name: MENU_PAGE_LINKS[0].title})
            .focus()

        await page.keyboard.press('Escape')

        await expect(getMainNavigation(page)).toBeHidden()
        await expect(
            page.getByRole('button', {name: 'Open menu'}),
        ).toBeFocused()
    })
})
