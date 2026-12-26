import type {
    TypeContactFormField,
    TypeContactFormFieldName,
    TypeContactFormSubmission,
} from '@/app/SharedTypes'
import {
    CONTACT_FORM_CHECK_FIELDS_MESSAGE,
    CONTACT_FORM_FIELD_NAMES,
    CONTACT_FORM_FIELD_RULES,
    CONTACT_FORM_INVALID_EMAIL_MESSAGE,
    CONTACT_FORM_INVALID_TOPIC_MESSAGE,
    CONTACT_FORM_KIND,
    CONTACT_FORM_SETTINGS,
    CONTACT_FORM_TOO_LONG_MESSAGE,
    CONTACT_TOPIC,
    EMAIL_ADDRESS_PATTERN,
} from '@/app/utils/constants'

// Checks whether a value is one of the contact form topics
export const isContactTopic = (value: unknown): value is CONTACT_TOPIC =>
    Object.values(CONTACT_TOPIC).includes(value as CONTACT_TOPIC)

// Checks whether a value is one of the contact form kinds
export const isContactFormKind = (value: unknown): value is CONTACT_FORM_KIND =>
    Object.values(CONTACT_FORM_KIND).includes(value as CONTACT_FORM_KIND)

// Returns the message for a contact form field, or '' when it is valid
export const getContactFieldMessage = (
    fieldName: TypeContactFormFieldName,
    value: string,
    formKind: CONTACT_FORM_KIND,
): string => {
    const fieldRule = CONTACT_FORM_FIELD_RULES[fieldName]
    const trimmedValue = value.trim()
    const fieldRequired =
        fieldRule.required ||
        (fieldName === 'codeLocation' &&
            CONTACT_FORM_SETTINGS[formKind].showCodeLocationField)

    if (!trimmedValue) return fieldRequired ? fieldRule.requiredMessage : ''
    if (trimmedValue.length > fieldRule.maximumLength) {
        return CONTACT_FORM_TOO_LONG_MESSAGE
    }
    if (fieldName === 'email' && !EMAIL_ADDRESS_PATTERN.test(trimmedValue)) {
        return CONTACT_FORM_INVALID_EMAIL_MESSAGE
    }
    if (fieldName === 'topic' && !isContactTopic(trimmedValue)) {
        return CONTACT_FORM_INVALID_TOPIC_MESSAGE
    }
    return ''
}

// Creates the empty field state of a contact form with its first topic chosen
export const createContactFormFields = (
    formKind: CONTACT_FORM_KIND,
): Record<TypeContactFormFieldName, TypeContactFormField> => {
    const firstTopic = CONTACT_FORM_SETTINGS[formKind].topics[0]

    return Object.fromEntries(
        CONTACT_FORM_FIELD_NAMES.map(fieldName => [
            fieldName,
            {
                value: fieldName === 'topic' ? firstTopic : '',
                validationMessage: '',
                edited: false,
            },
        ]),
    ) as Record<TypeContactFormFieldName, TypeContactFormField>
}

// Marks every contact form field as edited and adds its validation message
export const checkContactFormFields = (
    formFields: Record<TypeContactFormFieldName, TypeContactFormField>,
    formKind: CONTACT_FORM_KIND,
): Record<TypeContactFormFieldName, TypeContactFormField> =>
    Object.fromEntries(
        CONTACT_FORM_FIELD_NAMES.map(fieldName => [
            fieldName,
            {
                value: formFields[fieldName].value,
                validationMessage: getContactFieldMessage(
                    fieldName,
                    formFields[fieldName].value,
                    formKind,
                ),
                edited: true,
            },
        ]),
    ) as Record<TypeContactFormFieldName, TypeContactFormField>

// Returns the value of every contact form field, keyed by the field name
export const getContactFieldValues = (
    formFields: Record<TypeContactFormFieldName, TypeContactFormField>,
): Record<TypeContactFormFieldName, string> =>
    Object.fromEntries(
        CONTACT_FORM_FIELD_NAMES.map(fieldName => [
            fieldName,
            formFields[fieldName].value,
        ]),
    ) as Record<TypeContactFormFieldName, string>

// Returns why a contact form submission is invalid, or '' when it is valid
export const getContactSubmissionMessage = (
    formSubmission: TypeContactFormSubmission,
): string => {
    if (!isContactFormKind(formSubmission?.formKind)) {
        return CONTACT_FORM_CHECK_FIELDS_MESSAGE
    }

    const invalidFieldName = CONTACT_FORM_FIELD_NAMES.find(fieldName => {
        const fieldValue: unknown = formSubmission.fieldValues?.[fieldName]
        return (
            typeof fieldValue !== 'string' ||
            getContactFieldMessage(
                fieldName,
                fieldValue,
                formSubmission.formKind,
            ) !== ''
        )
    })

    return invalidFieldName ? CONTACT_FORM_CHECK_FIELDS_MESSAGE : ''
}
