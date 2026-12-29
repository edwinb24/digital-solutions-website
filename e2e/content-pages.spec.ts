import {expect, test} from '@playwright/test'

const CONTENT_PAGE_LINKS = [
    '/services',
    '/approach',
    '/insight',
    '/about',
    '/contact',
    '/code-review',
]

for (const link of CONTENT_PAGE_LINKS) {
    test(`shows the page when ${link} is loaded`, async ({page}) => {
        const response = await page.goto(link)

        const main = page.getByRole('main')
        expect(response?.status()).toBe(200)
        await expect(main.getByRole('heading', {level: 1})).toBeVisible()
        await expect(page.getByText('could not load.')).toHaveCount(0)
    })
}

test('shows the service when its link on the home page is clicked', async ({
    page,
}) => {
    await page.goto('/')

    const main = page.getByRole('main')

    await main.getByRole('link', {name: /Code Doctors/}).click()

    await expect(page).toHaveURL('/services#code-doctors')
    await expect(
        main.getByRole('heading', {level: 2, name: 'Code Doctors'}),
    ).toBeInViewport()
})

test('scrolls to the service when its jump link is clicked', async ({
    page,
}) => {
    await page.goto('/services')

    const main = page.getByRole('main')
    const serviceTitle = main.getByRole('heading', {
        level: 2,
        name: 'AI Solutions',
    })
    await expect(serviceTitle).not.toBeInViewport()

    await main.getByRole('link', {name: 'AI Solutions'}).click()

    await expect(serviceTitle).toBeInViewport()
})

test('shows the numbered steps when the approach page loads', async ({
    page,
}) => {
    await page.goto('/approach')

    const stepTitles = page.getByRole('main').getByRole('heading', {level: 3})

    await expect(stepTitles).toHaveText([
        'Step 1: Assess',
        'Step 2: Plan',
        'Step 3: Build',
        'Step 4: Hand over',
    ])
})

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
