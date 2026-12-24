import {
    BOOK_CODE_REVIEW_LINK,
    GLOBAL_ERROR_TITLE,
    PAGE_ERROR_TITLE,
} from '@/app/utils/constants'
import {expect, test} from '@playwright/test'

test.describe('Home page', () => {
    test('responds with status 200 when visited', async ({page}) => {
        const response = await page.goto('/')

        expect(response?.status()).toBe(200)
    })

    test('shows the main heading when loaded', async ({page}) => {
        await page.goto('/')

        await expect(page.getByRole('heading', {level: 1})).toBeVisible()
    })

    test('shows the banner and both sections when loaded', async ({page}) => {
        await page.goto('/')

        const main = page.getByRole('main')
        await expect(
            main.getByRole('link', {name: BOOK_CODE_REVIEW_LINK.title}),
        ).toBeVisible()
        await expect(main.getByRole('heading', {level: 2})).toHaveCount(2)
    })

    test('shows no error page when loaded', async ({page}) => {
        await page.goto('/', {waitUntil: 'networkidle'})

        await expect(page.getByRole('heading', {level: 1})).toBeVisible()
        for (const errorTitle of [PAGE_ERROR_TITLE, GLOBAL_ERROR_TITLE]) {
            await expect(
                page.getByRole('heading', {name: errorTitle}),
            ).toHaveCount(0)
        }
    })
})
