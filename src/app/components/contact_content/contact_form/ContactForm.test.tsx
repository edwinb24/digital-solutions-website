import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ContactForm from './ContactForm'

describe('ContactForm', () => {
    it('shows its fields with "General question" selected when loaded', () => {
        render(<ContactForm />)

        const fieldLabels = ['Name', 'Email', 'Company (optional)', 'Message']

        fieldLabels.forEach(fieldLabel => {
            expect(
                screen.getByRole('textbox', {name: fieldLabel}),
            ).toBeInTheDocument()
        })
        expect(screen.getByLabelText('Topic')).toHaveValue('General question')
    })

    it('only logs the click when the button is clicked', async () => {
        const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation()
        render(<ContactForm />)

        await userEvent.click(screen.getByRole('button'))

        expect(consoleLogSpy).toHaveBeenCalledTimes(1)
        expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
        consoleLogSpy.mockRestore()
    })
})
