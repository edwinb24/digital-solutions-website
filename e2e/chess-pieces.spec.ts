import {expect, type Page, test} from '@playwright/test'
import {listReadableTexts} from './test_fixtures/readableTextsFixture'

const LEFT_EDGE = 0
const MOUSE_HEIGHT = 300
const RIGHT_EDGE = 1919
const SLOW_POLLING = {intervals: [250], timeout: 30000}

const PIECE_PAGES = [
    {
        finishedTasks: [
            '✓ AI connected',
            '✓ bugs removed',
            '✓ calls automated',
        ],
        link: '/services',
        piece: 'rook',
        tasks: [
            '// TODO: connect the AI',
            '// TODO: remove the bugs',
            '// TODO: automate calls',
        ],
    },
    {
        finishedTasks: [
            '✓ risks listed',
            '✓ costs agreed',
            '✓ each step tested',
            '✓ docs written',
        ],
        link: '/approach',
        piece: 'knight',
        tasks: [
            '// TODO: list the risks',
            '// TODO: agree on costs',
            '// TODO: test each step',
            '// TODO: write the docs',
        ],
    },
    {
        finishedTasks: ['✓ gaps closed', '✓ delays cut', '✓ tests automated'],
        link: '/insight',
        piece: 'bishop',
        tasks: [
            '// TODO: close the gaps',
            '// TODO: cut the delays',
            '// TODO: automate tests',
        ],
    },
]

// Records which files of the chess pieces the page downloads
const recordPieceFiles = (page: Page): Array<string> => {
    const pieceFiles: Array<string> = []
    page.on('request', request => {
        const {pathname} = new URL(request.url())
        if (pathname.startsWith('/chess-pieces/')) pieceFiles.push(pathname)
    })

    return pieceFiles
}

for (const {link, piece} of PIECE_PAGES) {
    test(`downloads at most a still ${piece} when nothing may move`, async ({
        isMobile,
        page,
    }) => {
        const pieceFiles = recordPieceFiles(page)

        await page.goto(link, {waitUntil: 'networkidle'})

        expect(pieceFiles).toEqual(
            isMobile ? [] : [`/chess-pieces/${piece}/still.avif`],
        )
    })
}

test.describe('chess pieces with a mouse', () => {
    test.skip(({isMobile}) => isMobile, 'Screens with a mouse only')
    test.use({
        contextOptions: {reducedMotion: 'no-preference'},
        deviceScaleFactor: 0.25,
        viewport: {height: 720, width: 1920},
    })

    for (const {finishedTasks, link, piece, tasks} of PIECE_PAGES) {
        test(`finishes the tasks beside the ${piece} with the mouse`, async ({
            page,
        }) => {
            test.slow()
            await page.goto(link)
            await expect
                .poll(() => listReadableTexts(page), SLOW_POLLING)
                .toHaveLength(tasks.length)

            await page.mouse.move(LEFT_EDGE, MOUSE_HEIGHT)
            await expect
                .poll(() => listReadableTexts(page), SLOW_POLLING)
                .toEqual(finishedTasks)

            await page.mouse.move(RIGHT_EDGE, MOUSE_HEIGHT)
            await expect
                .poll(() => listReadableTexts(page), SLOW_POLLING)
                .toEqual(tasks)
        })
    }
})
