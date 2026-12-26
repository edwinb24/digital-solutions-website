import {render, screen, within} from '@testing-library/react'
import ContactContent from './ContactContent'

describe('ContactContent', () => {
    it('shows the hero, the three next steps and the form', () => {
        render(<ContactContent />)

        const nextSteps = within(screen.getByRole('list')).getAllByRole(
            'listitem',
        )

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Start a conversation.',
            }),
        ).toBeInTheDocument()
        expect(nextSteps.map(nextStep => nextStep.textContent)).toEqual([
            expect.stringMatching(/^1We read your message/),
            expect.stringMatching(/^2We reply by email/),
            expect.stringMatching(/^3When it is a fit/),
        ])
        expect(
            screen.getByRole('button', {name: 'Send message'}),
        ).toBeInTheDocument()
    })

    it('links visitors with code to the code review page', () => {
        render(<ContactContent />)

        expect(
            screen.getByRole('link', {name: 'Book a code review'}),
        ).toHaveAttribute('href', '/code-review')
    })
})
