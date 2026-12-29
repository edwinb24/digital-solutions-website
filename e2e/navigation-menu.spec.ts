import {expect, test} from '@playwright/test'

const MENU_TITLES = ['Services', 'Approach', 'Insight', 'About']

test('shows every menu link when the screen is wide', async ({
    isMobile,
    page,
}) => {
    test.skip(isMobile, 'Desktop layout only')
    await page.goto('/')

    const header = page.getByRole('banner')
    for (const title of MENU_TITLES) {
        await expect(header.getByRole('link', {name: title})).toBeVisible()
    }
    await expect(header.getByRole('button')).toBeHidden()
})

test('opens each page and marks its link when the menu is used', async ({
    isMobile,
    page,
}) => {
    await page.goto('/')

    const menu = page.getByRole('navigation', {name: 'Main'})

    for (const title of MENU_TITLES) {
        if (isMobile) {
            await page.getByRole('button', {name: 'Open menu'}).click()
        }
        await menu.getByRole('link', {name: title}).click()

        await expect(page).toHaveURL(`/${title.toLowerCase()}`)
        await expect(
            page.getByRole('main').getByRole('heading', {level: 1}),
        ).toBeVisible()
        await expect(
            page
                .getByRole('banner')
                .getByRole('link', {name: title, includeHidden: true}),
        ).toHaveAttribute('aria-current', 'page')
    }
})

test('opens and closes the menu when the screen is narrow', async ({
    isMobile,
    page,
}) => {
    test.skip(!isMobile, 'Mobile layout only')
    await page.goto('/')

    const menu = page.getByRole('navigation', {name: 'Main'})
    await expect(menu).toBeHidden()

    await page.getByRole('button', {name: 'Open menu'}).click()
    await expect(menu).toBeVisible()

    await page.getByRole('button', {name: 'Close menu'}).click()
    await expect(menu).toBeHidden()

    await page.getByRole('button', {name: 'Open menu'}).click()
    await menu.getByRole('link', {name: MENU_TITLES[0]}).click()
    await expect(menu).toBeHidden()
})
