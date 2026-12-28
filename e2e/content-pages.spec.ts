import {expect, test} from '@playwright/test'

const CONTENT_PAGE_LINKS = ['/contact', '/code-review', '/about', '/insight']

for (const link of CONTENT_PAGE_LINKS) {
    test(`shows the page when ${link} is loaded`, async ({page}) => {
        const response = await page.goto(link)

        const main = page.getByRole('main')
        expect(response?.status()).toBe(200)
        await expect(main.getByRole('heading', {level: 1})).toBeVisible()
        await expect(page.getByText('could not load.')).toHaveCount(0)
    })
}

test('shows an article when its link on the insight page is clicked', async ({
    page,
}) => {
    await page.goto('/insight')

    const main = page.getByRole('main')

    await main.getByRole('listitem').first().getByRole('link').first().click()

    await expect(page).toHaveURL(/\/insight\/[^/]+$/)
    await expect(main.getByRole('article')).toBeVisible()
    await expect(main.getByRole('heading', {level: 1})).toBeVisible()

    const response = await page.reload()

    expect(response?.status()).toBe(200)
    await expect(main.getByRole('article')).toBeVisible()
    await expect(page.getByText('could not load.')).toHaveCount(0)
})
