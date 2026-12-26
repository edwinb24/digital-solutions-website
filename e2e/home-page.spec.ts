import {expect, test} from '@playwright/test'

test('shows the banner and both sections when loaded', async ({page}) => {
    const response = await page.goto('/')

    const main = page.getByRole('main')
    expect(response?.status()).toBe(200)
    await expect(main.getByRole('heading', {level: 1})).toBeVisible()
    await expect(main.getByRole('heading', {level: 2})).toHaveCount(2)
    await expect(page.getByText('could not load.')).toHaveCount(0)
})
