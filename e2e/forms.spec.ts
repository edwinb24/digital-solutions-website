import {expect, test} from '@playwright/test'

const FORMS = [
    {
        link: '/contact',
        fieldNames: ['Name', 'Email', 'Company', 'Topic', 'Message'],
        buttonName: 'Send message',
        loggedMessage: 'Contact form clicked',
    },
    {
        link: '/code-review',
        fieldNames: [
            'Name',
            'Email',
            'Company',
            'Topic',
            'Where is your code?',
            'Message',
        ],
        buttonName: 'Request a code review',
        loggedMessage: 'Code review form clicked',
    },
]

for (const {link, fieldNames, buttonName, loggedMessage} of FORMS) {
    test(`only logs a message when the ${link} button is clicked`, async ({
        page,
    }) => {
        await page.goto(link, {waitUntil: 'networkidle'})

        const main = page.getByRole('main')
        for (const fieldName of fieldNames) {
            await expect(main.getByLabel(fieldName)).toBeVisible()
        }

        const formMessages: Array<string> = []
        const requestedUrls: Array<string> = []
        page.on('console', message => {
            const text = message.text()
            if (text.includes('form clicked')) formMessages.push(text)
        })
        page.on('request', request => {
            const url = request.url()
            if (!url.includes('/_next/')) requestedUrls.push(url)
        })
        await main.getByRole('button', {name: buttonName}).click()

        await expect.poll(() => formMessages).toEqual([loggedMessage])
        await expect(page).toHaveURL(link)
        expect(requestedUrls).toEqual([])
    })
}
