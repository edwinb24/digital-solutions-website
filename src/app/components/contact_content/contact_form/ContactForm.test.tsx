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
        expect(
            screen.getAllByRole('option').map(option => option.textContent),
        ).toEqual([
            'General question',
            'Code review',
            'AI integration',
            'New application',
        ])
    })

    it('only logs the click when the button is clicked', async () => {
        const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation()
        const fetchMock = jest.fn()
        globalThis.fetch = fetchMock
        render(<ContactForm />)
        await userEvent.type(screen.getByLabelText('Name'), 'Ana')

        await userEvent.click(screen.getByRole('button'))

        expect(consoleLogSpy).toHaveBeenCalledTimes(1)
        expect(fetchMock).not.toHaveBeenCalled()
        expect(screen.getByLabelText('Name')).toHaveValue('Ana')
        expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
        consoleLogSpy.mockRestore()
    })
})
