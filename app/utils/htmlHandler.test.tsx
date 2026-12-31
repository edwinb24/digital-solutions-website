import {isUnsafeUrl, parseCmsHtml, splitCmsList} from '@/utils/htmlHandler'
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

    it('leaves a link unchanged when it goes to another site', () => {
        renderCmsHtml('<a href="https://nextjs.org/docs">Next.js docs</a>')

        const docsLink = screen.getByRole('link', {name: 'Next.js docs'})

        expect(docsLink).toHaveAttribute('href', 'https://nextjs.org/docs')
    })

    it('adds a safe rel when a link opens a new tab', () => {
        renderCmsHtml('<a href="https://nextjs.org" target="_blank">Docs</a>')

        const docsLink = screen.getByRole('link', {name: 'Docs'})

        expect(docsLink).toHaveAttribute('rel', 'noopener noreferrer')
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

    it('keeps an iframe when its host is the Twitch player', () => {
        renderCmsHtml(
            '<iframe title="Stream" ' +
                'src="https://player.twitch.tv/?channel=abc"></iframe>',
        )

        expect(screen.getByTitle('Stream')).toBeInTheDocument()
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

describe('splitCmsList', () => {
    it('takes the first list and its title out of the other text', () => {
        const {listEntries, listTitle, otherContent} = splitCmsList(
            '<p>Before</p>\n<h2>Values</h2>\n<ul>\n' +
                '<li><strong>Plain words.</strong> We state costs.</li>\n' +
                '<li>No bold title</li>\n</ul><p>After</p>',
        )
        const {container} = render(<>{otherContent}</>)

        expect(listTitle).toBe('Values')
        expect(listEntries.map(({title}) => title)).toEqual(['Plain words', ''])
        expect(container).toHaveTextContent(/^BeforeAfter$/)
    })

    it('gives the text of each item without its bold title', () => {
        const {listEntries} = splitCmsList(
            '<ul><li><strong>Speed.</strong> Fast <em>code</em>.</li>' +
                '<li>No bold title</li></ul>',
        )
        const itemTexts = listEntries.map(
            ({details}) => render(<p>{details}</p>).container.textContent,
        )

        expect(itemTexts.map(itemText => itemText?.trim())).toEqual([
            'Fast code.',
            'No bold title',
        ])
    })

    it('reads a title when it has other markup inside it', () => {
        const {listEntries, listTitle} = splitCmsList(
            '<h2>What <em>we</em> value</h2>' +
                '<ul><li><strong><em>Speed.</em></strong> Fast.</li></ul>',
        )

        expect(listTitle).toBe('What we value')
        expect(listEntries[0].title).toBe('Speed')
    })

    it('keeps the text above the list when it is not a heading', () => {
        const {listTitle, otherContent} = splitCmsList(
            '<p>Before</p><ul><li>Item</li></ul>',
        )

        expect(listTitle).toBe('')
        expect(otherContent).toHaveLength(1)
    })

    it('gives all text and no entries when there is no list', () => {
        const {listEntries, otherContent} = splitCmsList('<p>Only text</p>')

        expect(listEntries).toEqual([])
        expect(otherContent).toHaveLength(1)
    })

    it('removes unsafe links from the entries', () => {
        const {listEntries} = splitCmsList(
            '<ul><li><a href="javascript:alert(1)">Bad link</a></li></ul>',
        )
        render(<>{listEntries[0].details}</>)

        expect(screen.getByText('Bad link')).not.toHaveAttribute('href')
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
