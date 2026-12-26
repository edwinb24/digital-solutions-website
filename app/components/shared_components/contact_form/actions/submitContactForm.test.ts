import type {TypeContactFormSubmission} from '@/app/SharedTypes'
import {
    CONTACT_FORM_CHECK_FIELDS_MESSAGE,
    CONTACT_FORM_KIND,
    CONTACT_TOPIC,
} from '@/app/utils/constants'
import {submitContactForm} from './submitContactForm'

// Returns a valid contact form submission with chosen changes
const createSubmission = (
    submissionChanges: Partial<TypeContactFormSubmission> = {},
): TypeContactFormSubmission => ({
    formKind: CONTACT_FORM_KIND.contact,
    fieldValues: {
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        company: 'Analytical Engines',
        topic: CONTACT_TOPIC['general-question'],
        codeLocation: '',
        message: 'Can you help us plan a new application?',
    },
    honeypotValue: '',
    ...submissionChanges,
})

describe('submitContactForm', () => {
    it('returns success when every field is valid', async () => {
        const formResult = await submitContactForm(createSubmission())

        expect(formResult).toEqual({success: true, errorMessage: ''})
    })

    it('returns the check-fields message when a field is invalid', async () => {
        const submission = createSubmission()
        submission.fieldValues.name = ''

        const formResult = await submitContactForm(submission)

        expect(formResult).toEqual({
            success: false,
            errorMessage: CONTACT_FORM_CHECK_FIELDS_MESSAGE,
        })
    })

    it('skips the field checks when a bot fills the honeypot', async () => {
        const submission = createSubmission({honeypotValue: 'spam.example'})
        submission.fieldValues.email = 'not an email'

        const formResult = await submitContactForm(submission)

        expect(formResult).toEqual({success: true, errorMessage: ''})
    })
})
