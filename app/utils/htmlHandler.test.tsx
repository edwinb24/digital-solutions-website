import {isUnsafeUrl, parseCmsHtml} from '@/app/utils/htmlHandler'
import {render, screen} from '@testing-library/react'

// Renders parsed CMS HTML and returns the container that holds it
const renderCmsHtml = (html: string | null | undefined) =>
    render(<>{parseCmsHtml(html)}</>).container

describe('parseCmsHtml', () => {
    it('renders headings, paragraphs and lists when the HTML is safe', () => {
        renderCmsHtml(
            '<h2>What we stand for</h2><p>Plain words.</p>' +
                '<ul><li>Security first.</li><li>Ownership.</li></ul>',
        )

        expect(
            screen.getByRole('heading', {name: 'What we stand for'}),
        ).toBeInTheDocument()
        expect(screen.getByText('Plain words.')).toBeInTheDocument()
        expect(screen.getAllByRole('listitem')).toHaveLength(2)
    })

    it('renders nothing when the HTML is empty or missing', () => {
        expect(renderCmsHtml(null)).toBeEmptyDOMElement()
        expect(renderCmsHtml(undefined)).toBeEmptyDOMElement()
        expect(renderCmsHtml('')).toBeEmptyDOMElement()
    })

    it('points a link at the site when it goes to the CMS domain', () => {
        renderCmsHtml(
            '<a href="https://api.e4digitalsolutions.com/about/">About</a>',
        )

        const aboutLink = screen.getByRole('link', {name: 'About'})

        expect(aboutLink).toHaveAttribute('href', '/about/')
    })

    it('points a link at the site when its attributes are upper case', () => {
        renderCmsHtml(
            '<a HREF="https://api.e4digitalsolutions.com/about/">About</a>',
        )

        const aboutLink = screen.getByRole('link', {name: 'About'})

        expect(aboutLink).toHaveAttribute('href', '/about/')
    })

    it('leaves a link unchanged when it goes to another site', () => {
        renderCmsHtml('<a href="https://nextjs.org/docs">Next.js docs</a>')

        const docsLink = screen.getByRole('link', {name: 'Next.js docs'})

        expect(docsLink).toHaveAttribute('href', 'https://nextjs.org/docs')
    })

    it('keeps the editor rel tokens when a link opens a new tab', () => {
        renderCmsHtml(
            '<a href="https://nextjs.org" target="_blank" ' +
                'rel="nofollow opener">Docs</a>',
        )

        const docsLink = screen.getByRole('link', {name: 'Docs'})

        expect(docsLink).toHaveAttribute('rel', 'nofollow noopener noreferrer')
    })

    it('adds a safe rel when TARGET and _BLANK are upper case', () => {
        renderCmsHtml(
            '<a HREF="https://nextjs.org" TARGET="_BLANK">Docs</a>',
        )

        const docsLink = screen.getByRole('link', {name: 'Docs'})

        expect(docsLink).toHaveAttribute('rel', 'noopener noreferrer')
    })

    it('keeps the editor rel when a link stays in the same tab', () => {
        renderCmsHtml('<a href="https://nextjs.org" rel="nofollow">Docs</a>')

        const docsLink = screen.getByRole('link', {name: 'Docs'})

        expect(docsLink).toHaveAttribute('rel', 'nofollow')
    })

    it('removes script, style and form tags when the CMS sends them', () => {
        const container = renderCmsHtml(
            '<p>Kept</p><script>alert(1)</script><style>p{}</style>' +
                '<form><input name="card"></form>',
        )

        expect(screen.getByText('Kept')).toBeInTheDocument()
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
        expect(container.querySelector('script, style, form')).toBeNull()
    })

    it('removes SVG animation when it could change a link', () => {
        const container = renderCmsHtml(
            '<svg><a href="/about/"><animate attributeName="href" ' +
                'values="javascript:alert(1)"></animate><text>Go</text>' +
                '</a></svg>',
        )

        expect(container.querySelector('animate')).toBeNull()
        expect(screen.getByText('Go')).toBeInTheDocument()
    })

    it('removes event handlers and script links when a link has them', () => {
        renderCmsHtml(
            '<a href="javascript:alert(1)" onclick="alert(1)">Bad link</a>',
        )

        const badLink = screen.getByText('Bad link')

        expect(badLink).not.toHaveAttribute('href')
        expect(badLink).not.toHaveAttribute('onclick')
    })

    it('removes srcdoc when an allowed iframe has it', () => {
        renderCmsHtml(
            '<iframe title="Video" srcdoc="<p>x</p>" ' +
                'src="https://www.youtube.com/embed/abc"></iframe>',
        )

        const videoFrame = screen.getByTitle('Video')

        expect(videoFrame).toHaveAttribute(
            'src',
            'https://www.youtube.com/embed/abc',
        )
        expect(videoFrame).not.toHaveAttribute('srcdoc')
    })

    it('removes an iframe when its source is not an allowed HTTPS host', () => {
        renderCmsHtml(
            '<iframe title="A" src="https://example.com/embed"></iframe>' +
                '<iframe title="B" src="http://www.youtube.com/embed/abc">' +
                '</iframe><iframe title="C"></iframe>' +
                '<iframe title="D" src="not a url"></iframe>',
        )

        expect(screen.queryByTitle('A')).not.toBeInTheDocument()
        expect(screen.queryByTitle('B')).not.toBeInTheDocument()
        expect(screen.queryByTitle('C')).not.toBeInTheDocument()
        expect(screen.queryByTitle('D')).not.toBeInTheDocument()
    })
})

describe('isUnsafeUrl', () => {
    it('flags script URLs when they hide characters or use capitals', () => {
        expect(isUnsafeUrl('java\nscript:alert(1)', 'a')).toBe(true)
        expect(isUnsafeUrl('JavaScript:alert(1)', 'a')).toBe(true)
        expect(isUnsafeUrl('vbscript:msgbox(1)', 'a')).toBe(true)
    })

    it('allows data URLs only when they are images on img elements', () => {
        expect(isUnsafeUrl('data:image/png;base64,AAAA', 'img')).toBe(false)
        expect(isUnsafeUrl('data:image/png;base64,AAAA', 'a')).toBe(true)
        expect(isUnsafeUrl('data:text/html,<p>x</p>', 'img')).toBe(true)
    })

    it('allows a URL when it is an ordinary web or relative address', () => {
        expect(isUnsafeUrl('https://e4digitalsolutions.com/', 'a')).toBe(false)
        expect(isUnsafeUrl('/contact', 'a')).toBe(false)
    })
})
