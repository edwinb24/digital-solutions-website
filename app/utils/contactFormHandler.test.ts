import type {TypeContactFormSubmission} from '@/app/SharedTypes'
import {
    CONTACT_FORM_CHECK_FIELDS_MESSAGE,
    CONTACT_FORM_FIELD_RULES,
    CONTACT_FORM_INVALID_EMAIL_MESSAGE,
    CONTACT_FORM_INVALID_TOPIC_MESSAGE,
    CONTACT_FORM_KIND,
    CONTACT_FORM_TOO_LONG_MESSAGE,
    CONTACT_TOPIC,
} from '@/app/utils/constants'
import {
    checkContactFormFields,
    createContactFormFields,
    getContactFieldMessage,
    getContactFieldValues,
    getContactSubmissionMessage,
    isContactFormKind,
    isContactTopic,
} from '@/app/utils/contactFormHandler'

// Returns a complete, valid code review submission with chosen changes
const createSubmission = (
    submissionChanges: Partial<TypeContactFormSubmission> = {},
): TypeContactFormSubmission => ({
    formKind: CONTACT_FORM_KIND['code-review'],
    fieldValues: {
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        company: '',
        topic: CONTACT_TOPIC['code-review'],
        codeLocation: 'https://github.com/example/shop',
        message: 'Please review our checkout.',
    },
    honeypotValue: '',
    ...submissionChanges,
})

describe('isContactTopic and isContactFormKind', () => {
    it('accepts a value when it is one of the enum members', () => {
        expect(isContactTopic(CONTACT_TOPIC['ai-integration'])).toBe(true)
        expect(isContactFormKind(CONTACT_FORM_KIND.contact)).toBe(true)
    })

    it('rejects a value when it is not one of the enum members', () => {
        expect(isContactTopic('Pricing')).toBe(false)
        expect(isContactFormKind(42)).toBe(false)
    })
})

describe('getContactFieldMessage', () => {
    it('asks for a value when a required field is empty', () => {
        const fieldMessage = getContactFieldMessage(
            'name',
            '   ',
            CONTACT_FORM_KIND.contact,
        )

        expect(fieldMessage).toBe(CONTACT_FORM_FIELD_RULES.name.requiredMessage)
    })

    it('accepts an empty value when the field is optional', () => {
        const fieldMessage = getContactFieldMessage(
            'company',
            '',
            CONTACT_FORM_KIND.contact,
        )

        expect(fieldMessage).toBe('')
    })

    it('asks where the code is when the review form has no location', () => {
        expect(
            getContactFieldMessage(
                'codeLocation',
                '',
                CONTACT_FORM_KIND['code-review'],
            ),
        ).toBe(CONTACT_FORM_FIELD_RULES.codeLocation.requiredMessage)
        expect(
            getContactFieldMessage(
                'codeLocation',
                '',
                CONTACT_FORM_KIND.contact,
            ),
        ).toBe('')
    })

    it('reports a long value when it passes the field limit', () => {
        const fieldMessage = getContactFieldMessage(
            'name',
            'a'.repeat(CONTACT_FORM_FIELD_RULES.name.maximumLength + 1),
            CONTACT_FORM_KIND.contact,
        )

        expect(fieldMessage).toBe(CONTACT_FORM_TOO_LONG_MESSAGE)
    })

    it('reports the email when it has no valid address format', () => {
        const fieldMessage = getContactFieldMessage(
            'email',
            'ada@example',
            CONTACT_FORM_KIND.contact,
        )

        expect(fieldMessage).toBe(CONTACT_FORM_INVALID_EMAIL_MESSAGE)
    })

    it('reports the topic when it is not in the list', () => {
        const fieldMessage = getContactFieldMessage(
            'topic',
            'Pricing',
            CONTACT_FORM_KIND.contact,
        )

        expect(fieldMessage).toBe(CONTACT_FORM_INVALID_TOPIC_MESSAGE)
    })

    it('accepts the value when it is valid', () => {
        const fieldMessage = getContactFieldMessage(
            'email',
            ' ada@example.com ',
            CONTACT_FORM_KIND.contact,
        )

        expect(fieldMessage).toBe('')
    })
})

describe('createContactFormFields', () => {
    it('chooses the first form topic when the fields are created', () => {
        const contactFields = createContactFormFields(
            CONTACT_FORM_KIND.contact,
        )
        const reviewFields = createContactFormFields(
            CONTACT_FORM_KIND['code-review'],
        )

        expect(contactFields.topic.value).toBe(
            CONTACT_TOPIC['general-question'],
        )
        expect(reviewFields.topic.value).toBe(CONTACT_TOPIC['code-review'])
        expect(contactFields.name).toEqual({
            value: '',
            validationMessage: '',
            edited: false,
        })
    })
})

describe('checkContactFormFields and getContactFieldValues', () => {
    it('marks every field and keeps its value when the form is checked', () => {
        const formFields = createContactFormFields(CONTACT_FORM_KIND.contact)
        formFields.name.value = 'Ada'

        const checkedFields = checkContactFormFields(
            formFields,
            CONTACT_FORM_KIND.contact,
        )

        expect(checkedFields.name).toEqual({
            value: 'Ada',
            validationMessage: '',
            edited: true,
        })
        expect(checkedFields.email.validationMessage).toBe(
            CONTACT_FORM_FIELD_RULES.email.requiredMessage,
        )
        expect(getContactFieldValues(checkedFields).name).toBe('Ada')
    })
})

describe('getContactSubmissionMessage', () => {
    it('accepts the submission when every field is valid', () => {
        expect(getContactSubmissionMessage(createSubmission())).toBe('')
    })

    it('rejects the submission when a field is invalid', () => {
        const submission = createSubmission()
        submission.fieldValues.email = 'not an email'

        expect(getContactSubmissionMessage(submission)).toBe(
            CONTACT_FORM_CHECK_FIELDS_MESSAGE,
        )
    })

    it('rejects the submission when the form kind is unknown', () => {
        const submission = createSubmission({
            formKind: 'newsletter' as CONTACT_FORM_KIND,
        })

        expect(getContactSubmissionMessage(submission)).toBe(
            CONTACT_FORM_CHECK_FIELDS_MESSAGE,
        )
    })

    it('rejects the submission when a field is not text', () => {
        const submission = createSubmission({
            fieldValues: {
                ...createSubmission().fieldValues,
                message: 42 as unknown as string,
            },
        })

        expect(getContactSubmissionMessage(submission)).toBe(
            CONTACT_FORM_CHECK_FIELDS_MESSAGE,
        )
    })
})
