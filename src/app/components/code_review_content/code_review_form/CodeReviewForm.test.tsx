import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CodeReviewForm from './CodeReviewForm'

describe('CodeReviewForm', () => {
    it('shows its fields with "Code review" selected when loaded', () => {
        render(<CodeReviewForm />)

        const fieldLabels = [
            'Name',
            'Email',
            'Company (optional)',
            'Where is your code?',
            'Message',
        ]

        fieldLabels.forEach(fieldLabel => {
            expect(
                screen.getByRole('textbox', {name: fieldLabel}),
            ).toBeInTheDocument()
        })
        expect(screen.getByLabelText('Topic')).toHaveValue('Code review')
        expect(
            screen.getByLabelText('Where is your code?'),
        ).toHaveAccessibleDescription(/Do not send passwords here/)
    })

    it('only logs the click when the button is clicked', async () => {
        const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation()
        render(<CodeReviewForm />)

        await userEvent.click(screen.getByRole('button'))

        expect(consoleLogSpy).toHaveBeenCalledTimes(1)
        expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
        consoleLogSpy.mockRestore()
    })
})
