import {render, screen} from '@testing-library/react'
import CodeReviewContent from './CodeReviewContent'

describe('CodeReviewContent', () => {
    it('shows the promise, the four areas and each section title', () => {
        render(<CodeReviewContent />)

        const sectionTitles = screen.getAllByRole('heading', {level: 2})
        const cardTitles = screen.getAllByRole('heading', {level: 3})

        expect(screen.getByRole('heading', {level: 1})).toHaveTextContent(
            'Know what is wrong with your code before it costs you.',
        )
        expect(sectionTitles.map(title => title.textContent)).toEqual([
            'What we look at',
            'What you receive',
            'How it works',
            'Request your review',
            'Code review request',
        ])
        expect(cardTitles.map(title => title.textContent)).toEqual([
            'Security',
            'Performance',
            'Code structure',
            'Interface',
            'Only a question?',
        ])
    })

    it('points the hero button at the form', () => {
        const {container} = render(<CodeReviewContent />)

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
        render(<CodeReviewContent />)

        expect(
            screen.getByRole('link', {name: 'About Code Doctors'}),
        ).toHaveAttribute('href', '/services#code-doctors')
        expect(
            screen.getByRole('link', {name: 'Start a conversation'}),
        ).toHaveAttribute('href', '/contact')
    })
})
