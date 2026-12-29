import {render, screen} from '@testing-library/react'
import CodeReviewContent from './CodeReviewContent'

const codeReviewPageFixture = {
    heroEyebrow: 'Written report',
    heroLead: 'We read your code and list the problems by risk.',
    title: 'Know what is wrong with your code.',
    content:
        '<section><h2>What we look at</h2><h3>Security</h3><p>Exposed keys.</p></section><section><h2>What you receive</h2><ul><li>A written report.</li></ul></section>',
}

describe('CodeReviewContent', () => {
    it('shows the CMS title and text above the form', () => {
        render(<CodeReviewContent {...codeReviewPageFixture} />)

        const sectionTitles = screen.getAllByRole('heading', {level: 2})

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Know what is wrong with your code.',
            }),
        ).toBeInTheDocument()
        expect(screen.getByText('Written report')).toBeInTheDocument()
        expect(
            screen.getByText(
                'We read your code and list the problems by risk.',
            ),
        ).toBeInTheDocument()
        expect(sectionTitles.map(title => title.textContent)).toEqual([
            'What we look at',
            'What you receive',
            'Request your review',
            'Code review request',
        ])
        expect(
            screen.getByRole('heading', {level: 3, name: 'Security'}),
        ).toBeInTheDocument()
        expect(screen.getByText('Exposed keys.')).toBeInTheDocument()
        expect(screen.getByText('A written report.')).toBeInTheDocument()
    })

    it('points the hero button at the form', () => {
        const {container} = render(
            <CodeReviewContent {...codeReviewPageFixture} />,
        )

        const heroButton = screen.getByRole('link', {
            name: 'Request a code review',
        })
        const linkedElement = container.querySelector(
            heroButton.getAttribute('href') || '',
        )

        expect(linkedElement).toContainElement(
            screen.getByRole('button', {name: 'Request a code review'}),
        )
    })

    it('links to Code Doctors and to the contact page', () => {
        render(<CodeReviewContent {...codeReviewPageFixture} />)

        expect(
            screen.getByRole('link', {name: 'About Code Doctors'}),
        ).toHaveAttribute('href', '/services#code-doctors')
        expect(
            screen.getByRole('link', {name: 'Start a conversation'}),
        ).toHaveAttribute('href', '/contact')
    })
})
