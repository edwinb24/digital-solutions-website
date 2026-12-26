import {MENU_PAGE_LINKS} from '@/utils/constants'
import {expect, test} from '@playwright/test'

test('shows every menu link when the screen is wide', async ({
    isMobile,
    page,
}) => {
    test.skip(isMobile, 'Desktop layout only')
    await page.goto('/')

    const header = page.getByRole('banner')
    for (const {title} of MENU_PAGE_LINKS) {
        await expect(header.getByRole('link', {name: title})).toBeVisible()
    }
    await expect(header.getByRole('button')).toBeHidden()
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
    await menu.getByRole('link', {name: MENU_PAGE_LINKS[0].title}).click()
    await expect(menu).toBeHidden()
})
