import {parseCmsHtml} from '@/app/utils/htmlHandler'
import {render, screen} from '@testing-library/react'
import type serverHtmlToDom from 'html-dom-parser/lib/server/html-to-dom'

jest.mock('html-dom-parser', () => ({
    __esModule: true,
    default: jest.requireActual<{default: typeof serverHtmlToDom}>(
        'html-dom-parser/lib/server/html-to-dom',
    ).default,
}))

describe('parseCmsHtml with the server parser', () => {
    it('points a link at the site when HREF is upper case', () => {
        render(
            <>
                {parseCmsHtml(
                    '<a HREF="https://api.e4digitalsolutions.com/about/">' +
                        'About</a>',
                )}
            </>,
        )

        const aboutLink = screen.getByRole('link', {name: 'About'})

        expect(aboutLink).toHaveAttribute('href', '/about/')
    })

    it('adds a safe rel when TARGET opens a new tab', () => {
        render(
            <>
                {parseCmsHtml(
                    '<a HREF="https://nextjs.org" TARGET="_blank" ' +
                        'REL="nofollow">Docs</a>',
                )}
            </>,
        )

        const docsLink = screen.getByRole('link', {name: 'Docs'})

        expect(docsLink).toHaveAttribute('rel', 'nofollow noopener noreferrer')
        expect(docsLink).toHaveAttribute('target', '_blank')
    })

    it('keeps an allowed iframe when SRC is upper case', () => {
        render(
            <>
                {parseCmsHtml(
                    '<iframe title="Video" ' +
                        'SRC="https://www.youtube.com/embed/abc"></iframe>',
                )}
            </>,
        )

        expect(screen.getByTitle('Video')).toBeInTheDocument()
    })

    it('removes an iframe when a second SRC points at another host', () => {
        render(
            <>
                {parseCmsHtml(
                    '<iframe title="Video" ' +
                        'src="https://www.youtube.com/embed/abc" ' +
                        'SRC="https://example.com/embed"></iframe>',
                )}
            </>,
        )

        expect(screen.queryByTitle('Video')).not.toBeInTheDocument()
    })
})
