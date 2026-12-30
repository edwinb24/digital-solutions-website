import {expect, type Page, test} from '@playwright/test'

const BOARD_AREA = {height: 300, width: 1280, x: 0, y: 200}
const HALF_DEGREE_DIFFERENCE = 2.6
const MOVEMENT_POLLING = {intervals: [250], timeout: 30000}
const SCREEN_MIDDLE = 640
const SCREEN_PART_FOR_HALF_DEGREE = 27
const SCROLL_DISTANCE = 150
const STILL_BOARD_DIFFERENCE = 0.3
const TURNED_BOARD_DIFFERENCE = 5

// Takes a picture of the middle of the banner, also after a scroll
const takeBoardPicture = async (
    page: Page,
    scrollDistance = 0,
): Promise<string> => {
    const boardPicture = await page.screenshot({
        clip: {...BOARD_AREA, y: BOARD_AREA.y - scrollDistance},
    })

    return `data:image/png;base64,${boardPicture.toString('base64')}`
}

// Averages how far the colors of two pictures are apart, from 0 to 255
const comparePictures = (
    page: Page,
    boardPictures: Array<string>,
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
        canvas.height = images[0].height
        canvas.width = images[0].width
        drawingContext.globalCompositeOperation = 'difference'
        images.forEach(image => drawingContext.drawImage(image, 0, 0))
        const colorValues = Array.from(
            drawingContext.getImageData(0, 0, canvas.width, canvas.height).data,
        ).filter((_, valueIndex) => valueIndex % 4 < 3)

        return (
            colorValues.reduce((total, colorValue) => total + colorValue, 0) /
            colorValues.length
        )
    }, boardPictures)

test('shows the banner and both sections when loaded', async ({page}) => {
    const response = await page.goto('/')

    const main = page.getByRole('main')
    expect(response?.status()).toBe(200)
    await expect(main.getByRole('heading', {level: 1})).toBeVisible()
    await expect(main.getByRole('heading', {level: 2})).toHaveCount(2)
    await expect(page.getByText('could not load.')).toHaveCount(0)
})

test('turns the chessboard only with sideways mouse movement', async ({
    isMobile,
    page,
}) => {
    test.skip(isMobile, 'Screens with a mouse only')
    test.slow()
    await page.goto('/', {waitUntil: 'networkidle'})
    const stillPicture = await takeBoardPicture(page)

    // Measures how far the board has turned away from the still picture
    const measureTurn = async (scrollDistance = 0): Promise<number> =>
        comparePictures(page, [
            stillPicture,
            await takeBoardPicture(page, scrollDistance),
        ])

    await expect
        .poll(async () => {
            await page.mouse.move(SCREEN_MIDDLE, 300)
            await page.mouse.move(0, 300)

            return measureTurn()
        }, MOVEMENT_POLLING)
        .toBeGreaterThan(TURNED_BOARD_DIFFERENCE)

    await page.mouse.move(SCREEN_MIDDLE - SCREEN_PART_FOR_HALF_DEGREE, 300)
    await expect
        .poll(measureTurn, MOVEMENT_POLLING)
        .toBeLessThan(HALF_DEGREE_DIFFERENCE)

    await page.mouse.move(SCREEN_MIDDLE, 300)
    await expect
        .poll(measureTurn, MOVEMENT_POLLING)
        .toBeLessThan(STILL_BOARD_DIFFERENCE)

    await page.mouse.move(SCREEN_MIDDLE, 700)
    await page.mouse.wheel(0, SCROLL_DISTANCE)
    await expect
        .poll(() => page.evaluate(() => window.scrollY))
        .toBe(SCROLL_DISTANCE)
    for (let pictureCount = 0; pictureCount < 5; pictureCount += 1) {
        expect(await measureTurn(SCROLL_DISTANCE)).toBeLessThan(
            STILL_BOARD_DIFFERENCE,
        )
    }
})

test('downloads one still chessboard when nothing may move', async ({
    isMobile,
    page,
}) => {
    const boardPictures: Array<string> = []
    page.on('request', request => {
        const {pathname} = new URL(request.url())
        if (pathname.startsWith('/chess-board/')) boardPictures.push(pathname)
    })
    if (!isMobile) await page.emulateMedia({reducedMotion: 'reduce'})

    await page.goto('/', {waitUntil: 'networkidle'})

    expect(boardPictures).toEqual([
        isMobile
            ? '/chess-board/mobile.avif'
            : '/chess-board/color/view-13.avif',
    ])
})
