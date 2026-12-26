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
            screen.getAllByRole('option').map(option => option.textContent),
        ).toEqual([
            'Code review',
            'General question',
            'AI integration',
            'New application',
        ])
        expect(
            screen.getByLabelText('Where is your code?'),
        ).toHaveAccessibleDescription(/Do not send passwords here/)
    })

    it('only logs the click when the button is clicked', async () => {
        const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation()
        const fetchMock = jest.fn()
        globalThis.fetch = fetchMock
        render(<CodeReviewForm />)
        await userEvent.type(screen.getByLabelText('Name'), 'Ana')

        await userEvent.click(screen.getByRole('button'))

        expect(consoleLogSpy).toHaveBeenCalledTimes(1)
        expect(fetchMock).not.toHaveBeenCalled()
        expect(screen.getByLabelText('Name')).toHaveValue('Ana')
        expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
        consoleLogSpy.mockRestore()
    })
})
