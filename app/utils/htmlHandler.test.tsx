import {isUnsafeUrl, parseCmsHtml} from '@/app/utils/htmlHandler'
import {render, screen} from '@testing-library/react'

// Renders parsed CMS HTML and returns the container that holds it
const renderCmsHtml = (html: string | null | undefined) =>
    render(<>{parseCmsHtml(html)}</>).container

describe('parseCmsHtml', () => {
    it('renders headings, paragraphs and lists from the CMS', () => {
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

    it('points links to the CMS domain at the same path on the site', () => {
        renderCmsHtml(
            '<a href="https://api.e4digitalsolutions.com/about/">About</a>',
        )

        expect(screen.getByRole('link', {name: 'About'})).toHaveAttribute(
            'href',
            '/about/',
        )
    })

    it('leaves links to other sites unchanged', () => {
        renderCmsHtml('<a href="https://nextjs.org/docs">Next.js docs</a>')

        expect(
            screen.getByRole('link', {name: 'Next.js docs'}),
        ).toHaveAttribute('href', 'https://nextjs.org/docs')
    })

    it('adds a safe rel when a link opens in a new tab', () => {
        renderCmsHtml(
            '<a href="https://nextjs.org" target="_blank" rel="opener">Docs</a>',
        )

        expect(screen.getByRole('link', {name: 'Docs'})).toHaveAttribute(
            'rel',
            'noopener noreferrer',
        )
    })

    it('removes script, style and form elements', () => {
        const container = renderCmsHtml(
            '<p>Kept</p><script>alert(1)</script><style>p{}</style>' +
                '<form><input name="card"></form>',
        )

        expect(screen.getByText('Kept')).toBeInTheDocument()
        expect(container.querySelector('script')).toBeNull()
        expect(container.querySelector('style')).toBeNull()
        expect(container.querySelector('form')).toBeNull()
        expect(container.querySelector('input')).toBeNull()
    })

    it('removes event handler attributes and script links', () => {
        renderCmsHtml(
            '<a href="javascript:alert(1)" onclick="alert(1)">Bad link</a>',
        )

        const badLink = screen.getByText('Bad link')
        expect(badLink).not.toHaveAttribute('href')
        expect(badLink).not.toHaveAttribute('onclick')
    })

    it('removes the srcdoc attribute from an allowed iframe', () => {
        const container = renderCmsHtml(
            '<iframe title="Video" srcdoc="<p>x</p>" ' +
                'src="https://www.youtube.com/embed/abc"></iframe>',
        )

        const iframe = container.querySelector('iframe')
        expect(iframe).toHaveAttribute('src', 'https://www.youtube.com/embed/abc')
        expect(iframe).not.toHaveAttribute('srcdoc')
    })

    it('removes iframes from hosts that are not allowed', () => {
        const container = renderCmsHtml(
            '<iframe title="A" src="https://example.com/embed"></iframe>' +
                '<iframe title="B" src="http://www.youtube.com/embed/abc">' +
                '</iframe><iframe title="C"></iframe>' +
                '<iframe title="D" src="not a url"></iframe>',
        )

        expect(container.querySelector('iframe')).toBeNull()
    })
})

describe('isUnsafeUrl', () => {
    it('flags script URLs even with hidden characters or capitals', () => {
        expect(isUnsafeUrl('java\nscript:alert(1)', 'a')).toBe(true)
        expect(isUnsafeUrl('JavaScript:alert(1)', 'a')).toBe(true)
        expect(isUnsafeUrl('vbscript:msgbox(1)', 'a')).toBe(true)
    })

    it('allows data images only on img elements', () => {
        expect(isUnsafeUrl('data:image/png;base64,AAAA', 'img')).toBe(false)
        expect(isUnsafeUrl('data:image/png;base64,AAAA', 'a')).toBe(true)
        expect(isUnsafeUrl('data:text/html,<p>x</p>', 'img')).toBe(true)
    })

    it('allows ordinary web and relative URLs', () => {
        expect(isUnsafeUrl('https://e4digitalsolutions.com/', 'a')).toBe(false)
        expect(isUnsafeUrl('/contact', 'a')).toBe(false)
    })
})
