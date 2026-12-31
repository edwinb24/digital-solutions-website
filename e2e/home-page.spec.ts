import {type BrowserContext, expect, type Page, test} from '@playwright/test'

const BANNER_AREA = {height: 300, width: 1920, x: 0, y: 200}
const BOARD_FILE_COUNT = 33
const EVERY_FINISHED_TASK = [
    '✓ API keys hidden',
    '✓ requests limited',
    '✓ login checked',
    '✓ 214 tests pass',
]
const EVERY_TODO = [
    '// TODO: hide API keys',
    '// TODO: limit requests',
    '// TODO: check the login',
    '// TODO: write the tests',
]
const LARGEST_DIFFERENCE = 4
const LARGEST_NOISE = 0.1
const LEFT_EDGE = 0
const MOUSE_HEIGHT = 300
const RIGHT_EDGE = 1919
const SCREEN_MIDDLE = 960
const SCROLL_DISTANCE = 160
const SLOW_POLLING = {intervals: [250], timeout: 30000}

// Takes a picture of the middle of the banner, also after a scroll
const takeBannerPicture = async (
    page: Page,
    scrollDistance = 0,
): Promise<string> => {
    const bannerPicture = await page.screenshot({
        clip: {...BANNER_AREA, y: BANNER_AREA.y - scrollDistance},
    })

    return `data:image/png;base64,${bannerPicture.toString('base64')}`
}

// Takes a picture of the banner with a still picture of the chessboard
const takeStillPicture = async (
    context: BrowserContext,
    fileName: string,
): Promise<string> => {
    const page = await context.newPage()
    await page.emulateMedia({reducedMotion: 'reduce'})
    await page.route('**/chess-board/desktop.avif', route =>
        route.fulfill({path: `public/chess-board/${fileName}`}),
    )
    await page.goto('/')
    await page.evaluate(() =>
        Promise.all(
            Array.from(document.images)
                .filter(image => image.loading === 'eager')
                .map(image => image.decode()),
        ),
    )
    const stillPicture = await takeBannerPicture(page)
    await page.close()

    return stillPicture
}

// Averages how far two pictures are apart, from 0 to 255, seen from far away
const comparePictures = (
    page: Page,
    bannerPictures: Array<string>,
): Promise<number> =>
    page.evaluate(async pictureURLs => {
        const canvas = document.createElement('canvas')
        const drawingContext = canvas.getContext('2d')!
        const images = pictureURLs.map(pictureURL => {
            const image = new Image()
            image.src = pictureURL

            return image
        })
        await Promise.all(images.map(image => image.decode()))
        canvas.height = 19
        canvas.width = 120
        drawingContext.globalCompositeOperation = 'difference'
        drawingContext.imageSmoothingQuality = 'high'
        images.forEach(image =>
            drawingContext.drawImage(image, 0, 0, canvas.width, canvas.height),
        )
        const colorValues = Array.from(
            drawingContext.getImageData(0, 0, canvas.width, canvas.height).data,
        ).filter((_, valueIndex) => valueIndex % 4 < 3)

        return (
            colorValues.reduce((total, colorValue) => total + colorValue, 0) /
            colorValues.length
        )
    }, bannerPictures)

// Measures how far the banner is from a picture of it
const measureDifference = async (
    page: Page,
    bannerPicture: string,
    scrollDistance = 0,
): Promise<number> =>
    comparePictures(page, [
        bannerPicture,
        await takeBannerPicture(page, scrollDistance),
    ])

// Lists the texts beside the pieces that the visitor can read
const listReadableTexts = (page: Page): Promise<Array<string>> =>
    page
        .getByRole('listitem', {includeHidden: true})
        .filter({hasText: '.tsx'})
        .evaluateAll(notes =>
            notes
                .filter(note => {
                    const {left, right} = note.getBoundingClientRect()
                    const {opacity} = getComputedStyle(note)

                    return (
                        opacity === '1' && left > 0 && right < window.innerWidth
                    )
                })
                .flatMap(note => Array.from(note.querySelectorAll('p')))
                .filter(noteText => {
                    const {clipPath} = getComputedStyle(noteText)

                    return clipPath === 'inset(0px)'
                })
                .map(noteText => noteText.textContent),
        )

// Records which files of the chessboard the page downloads
const recordBoardFiles = (page: Page): Array<string> => {
    const boardFiles: Array<string> = []
    page.on('request', request => {
        const {pathname} = new URL(request.url())
        if (pathname.startsWith('/chess-board/')) boardFiles.push(pathname)
    })

    return boardFiles
}

test('shows the banner and both sections when loaded', async ({page}) => {
    const response = await page.goto('/')

    const main = page.getByRole('main')
    expect(response?.status()).toBe(200)
    await expect(main.getByRole('heading', {level: 1})).toBeVisible()
    await expect(main.getByRole('heading', {level: 2})).toHaveCount(2)
    await expect(page.getByText('could not load.')).toHaveCount(0)
})

test('downloads one still chessboard when nothing may move', async ({
    isMobile,
    page,
}) => {
    const boardFiles = recordBoardFiles(page)
    await page.emulateMedia({
        reducedMotion: isMobile ? 'no-preference' : 'reduce',
    })

    await page.goto('/', {waitUntil: 'networkidle'})

    expect(boardFiles).toEqual([
        isMobile ? '/chess-board/mobile.avif' : '/chess-board/desktop.avif',
    ])
})

test.describe('chessboard with a mouse', () => {
    test.skip(({isMobile}) => isMobile, 'Screens with a mouse only')
    test.use({
        contextOptions: {reducedMotion: 'no-preference'},
        deviceScaleFactor: 0.25,
        viewport: {height: 720, width: 1920},
    })

    test('turns a drawing into finished wood with the mouse', async ({
        context,
        page,
    }) => {
        test.slow()
        const middlePicture = await takeStillPicture(context, 'desktop.avif')
        const leftEdgePicture = await takeStillPicture(
            context,
            'color/view-31.avif',
        )
        const rightEdgePicture = await takeStillPicture(
            context,
            'color/view-01.avif',
        )

        await page.goto('/')
        await expect
            .poll(() => listReadableTexts(page), SLOW_POLLING)
            .toEqual([
                ...EVERY_TODO.slice(0, 2),
                ...EVERY_FINISHED_TASK.slice(2),
            ])
        await expect
            .poll(() => measureDifference(page, middlePicture), SLOW_POLLING)
            .toBeLessThan(LARGEST_DIFFERENCE)

        await page.mouse.move(LEFT_EDGE, MOUSE_HEIGHT)
        await expect
            .poll(() => measureDifference(page, leftEdgePicture), SLOW_POLLING)
            .toBeLessThan(LARGEST_DIFFERENCE)
        await expect
            .poll(() => listReadableTexts(page), SLOW_POLLING)
            .toEqual(EVERY_FINISHED_TASK)

        await page.mouse.move(RIGHT_EDGE, MOUSE_HEIGHT)
        await expect
            .poll(() => listReadableTexts(page), SLOW_POLLING)
            .toEqual(EVERY_TODO)
        await expect
            .poll(
                async () =>
                    (await measureDifference(page, rightEdgePicture)) <
                    (await measureDifference(page, leftEdgePicture)),
                SLOW_POLLING,
            )
            .toBe(true)
    })

    test('stays still when the mouse moves down or the page scrolls', async ({
        page,
    }) => {
        test.slow()
        await page.goto('/')
        await expect
            .poll(() => listReadableTexts(page), SLOW_POLLING)
            .toHaveLength(EVERY_TODO.length)
        await page.mouse.move(SCREEN_MIDDLE, MOUSE_HEIGHT)
        const bannerPicture = await takeBannerPicture(page)

        await page.mouse.move(SCREEN_MIDDLE, MOUSE_HEIGHT * 2)
        await page.mouse.wheel(0, SCROLL_DISTANCE)

        await expect
            .poll(() => page.evaluate(() => window.scrollY))
            .toBe(SCROLL_DISTANCE)
        for (let pictureCount = 0; pictureCount < 5; pictureCount++) {
            const difference = await measureDifference(
                page,
                bannerPicture,
                SCROLL_DISTANCE,
            )
            expect(difference).toBeLessThan(LARGEST_NOISE)
        }
    })

    test('downloads each file of the chessboard once', async ({page}) => {
        test.slow()
        const boardFiles = recordBoardFiles(page)

        await page.goto('/')

        await expect
            .poll(() => new Set(boardFiles).size, SLOW_POLLING)
            .toBe(BOARD_FILE_COUNT)
        expect(boardFiles).toHaveLength(BOARD_FILE_COUNT)
    })
})
