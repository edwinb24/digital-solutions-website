import {expect, test} from '@playwright/test'

test('shows the 404 page when the address is unknown', async ({page}) => {
    const response = await page.goto('/this-page-does-not-exist')

    const main = page.getByRole('main')
    expect(response?.status()).toBe(404)
    await expect(
        main.getByRole('heading', {level: 1, name: 'This square is empty.'}),
    ).toBeVisible()

    await main.getByRole('link', {name: 'Return to Home'}).click()
    await expect(page).toHaveURL('/')
})
