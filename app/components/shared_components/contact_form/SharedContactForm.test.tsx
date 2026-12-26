import {
    CONTACT_FORM_CHECK_FIELDS_MESSAGE,
    CONTACT_FORM_CODE_LOCATION_HELP,
    CONTACT_FORM_FAILED_MESSAGE,
    CONTACT_FORM_FIELD_RULES,
    CONTACT_FORM_INVALID_EMAIL_MESSAGE,
    CONTACT_FORM_KIND,
    CONTACT_FORM_SEND_ANOTHER_LABEL,
    CONTACT_FORM_SENDING_LABEL,
    CONTACT_FORM_SUCCESS_TITLE,
    CONTACT_TOPIC,
} from '@/app/utils/constants'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {submitContactForm} from './actions/submitContactForm'
import SharedContactForm from './SharedContactForm'

jest.mock('./actions/submitContactForm', () => ({
    submitContactForm: jest.fn(),
}))

const submitContactFormMock = jest.mocked(submitContactForm)

// Types valid values into the fields that every contact form has
const fillRequiredFields = async () => {
    await userEvent.type(screen.getByLabelText('Name'), 'Ada Lovelace')
    await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com')
    await userEvent.type(
        screen.getByLabelText('Message'),
        'Can you help us plan a new application?',
    )
}

describe('SharedContactForm', () => {
    afterEach(() => {
        jest.restoreAllMocks()
    })

    beforeEach(() => {
        submitContactFormMock.mockReset()
        submitContactFormMock.mockResolvedValue({
            success: true,
            errorMessage: '',
        })
    })

    it('shows the general fields when it is the contact form', () => {
        render(<SharedContactForm formKind={CONTACT_FORM_KIND.contact} />)

        expect(
            screen.getByRole('heading', {name: 'Send us a message'}),
        ).toBeInTheDocument()
        expect(screen.getByRole('combobox', {name: 'Topic'})).toHaveValue(
            CONTACT_TOPIC['general-question'],
        )
        expect(
            screen.queryByLabelText('Where is your code?'),
        ).not.toBeInTheDocument()
        expect(
            screen.getByRole('button', {name: 'Send message'}),
        ).toBeInTheDocument()
    })

    it('asks for the code when it is the review form', () => {
        render(
            <SharedContactForm formKind={CONTACT_FORM_KIND['code-review']} />,
        )

        expect(screen.getByRole('combobox', {name: 'Topic'})).toHaveValue(
            CONTACT_TOPIC['code-review'],
        )
        expect(
            screen.getByRole('textbox', {name: 'Where is your code?'}),
        ).toHaveAccessibleDescription(CONTACT_FORM_CODE_LOCATION_HELP)
    })

    it('links an error to a field when it is left empty', async () => {
        render(<SharedContactForm formKind={CONTACT_FORM_KIND.contact} />)
        const nameField = screen.getByRole('textbox', {name: 'Name'})

        await userEvent.click(nameField)
        await userEvent.tab()

        expect(nameField).toHaveAttribute('aria-invalid', 'true')
        expect(nameField).toHaveAccessibleDescription(
            CONTACT_FORM_FIELD_RULES.name.requiredMessage,
        )
    })

    it('clears the error when the visitor types again', async () => {
        render(<SharedContactForm formKind={CONTACT_FORM_KIND.contact} />)
        const emailField = screen.getByRole('textbox', {name: 'Email'})
        await userEvent.type(emailField, 'ada@example')
        await userEvent.tab()
        expect(emailField).toHaveAttribute('aria-invalid', 'true')
        expect(emailField).toHaveAccessibleDescription(
            CONTACT_FORM_INVALID_EMAIL_MESSAGE,
        )

        await userEvent.type(emailField, '.com')

        expect(
            screen.queryByText(CONTACT_FORM_INVALID_EMAIL_MESSAGE),
        ).not.toBeInTheDocument()
        expect(emailField).toHaveAttribute('aria-invalid', 'false')
    })

    it('sends nothing when required fields are missing', async () => {
        render(<SharedContactForm formKind={CONTACT_FORM_KIND.contact} />)
        await userEvent.type(screen.getByLabelText('Name'), 'Ada Lovelace')

        await userEvent.click(
            screen.getByRole('button', {name: 'Send message'}),
        )

        expect(submitContactFormMock).not.toHaveBeenCalled()
        expect(screen.getByRole('alert')).toHaveTextContent(
            CONTACT_FORM_CHECK_FIELDS_MESSAGE,
        )
        expect(screen.getByLabelText('Name')).toHaveValue('Ada Lovelace')
        expect(
            screen.getByRole('textbox', {name: 'Email'}),
        ).toHaveAccessibleDescription(
            CONTACT_FORM_FIELD_RULES.email.requiredMessage,
        )
    })

    it('thanks the visitor when the message is sent', async () => {
        render(
            <SharedContactForm formKind={CONTACT_FORM_KIND['code-review']} />,
        )
        await fillRequiredFields()
        await userEvent.type(
            screen.getByLabelText('Where is your code?'),
            'https://github.com/example/shop',
        )

        await userEvent.click(
            screen.getByRole('button', {name: 'Request a code review'}),
        )

        expect(submitContactFormMock).toHaveBeenCalledWith({
            formKind: CONTACT_FORM_KIND['code-review'],
            fieldValues: {
                name: 'Ada Lovelace',
                email: 'ada@example.com',
                company: '',
                topic: CONTACT_TOPIC['code-review'],
                codeLocation: 'https://github.com/example/shop',
                message: 'Can you help us plan a new application?',
            },
            honeypotValue: '',
        })
        expect(screen.getByRole('status')).toHaveTextContent(
            CONTACT_FORM_SUCCESS_TITLE,
        )
        expect(screen.getByText(CONTACT_FORM_SUCCESS_TITLE)).toHaveFocus()

        await userEvent.click(
            screen.getByRole('button', {
                name: CONTACT_FORM_SEND_ANOTHER_LABEL,
            }),
        )

        expect(screen.getByLabelText('Name')).toHaveValue('')
        expect(screen.getByRole('status')).toBeEmptyDOMElement()
    })

    it('disables the button when the request is running', async () => {
        submitContactFormMock.mockReturnValue(new Promise(() => {}))
        render(<SharedContactForm formKind={CONTACT_FORM_KIND.contact} />)
        await fillRequiredFields()

        await userEvent.click(
            screen.getByRole('button', {name: 'Send message'}),
        )

        expect(
            screen.getByRole('button', {name: CONTACT_FORM_SENDING_LABEL}),
        ).toBeDisabled()
    })

    it('keeps the values when the server rejects them', async () => {
        submitContactFormMock.mockResolvedValue({
            success: false,
            errorMessage: CONTACT_FORM_CHECK_FIELDS_MESSAGE,
        })
        render(<SharedContactForm formKind={CONTACT_FORM_KIND.contact} />)
        await fillRequiredFields()

        await userEvent.click(
            screen.getByRole('button', {name: 'Send message'}),
        )

        expect(screen.getByRole('alert')).toHaveTextContent(
            CONTACT_FORM_CHECK_FIELDS_MESSAGE,
        )
        expect(screen.getByLabelText('Email')).toHaveValue('ada@example.com')
    })

    it('shows the failure message when the request fails', async () => {
        const requestError = new Error('Network down')
        submitContactFormMock.mockRejectedValue(requestError)
        const consoleErrorSpy = jest
            .spyOn(console, 'error')
            .mockImplementation(() => {})
        render(<SharedContactForm formKind={CONTACT_FORM_KIND.contact} />)
        await fillRequiredFields()

        await userEvent.click(
            screen.getByRole('button', {name: 'Send message'}),
        )

        expect(screen.getByRole('alert')).toHaveTextContent(
            CONTACT_FORM_FAILED_MESSAGE,
        )
        expect(consoleErrorSpy).toHaveBeenCalledWith(requestError)
    })

    it('sends the honeypot value when a bot fills it', async () => {
        render(<SharedContactForm formKind={CONTACT_FORM_KIND.contact} />)

        await userEvent.type(screen.getByLabelText('Website'), 'spam.example')
        await userEvent.click(
            screen.getByRole('button', {name: 'Send message'}),
        )

        expect(submitContactFormMock).toHaveBeenCalledWith(
            expect.objectContaining({honeypotValue: 'spam.example'}),
        )
        expect(screen.getByRole('status')).toHaveTextContent(
            CONTACT_FORM_SUCCESS_TITLE,
        )
    })
})
