'use client'
import formClasses from '@/app/globalFormStyles.module.css'
import type {TypeContactFormFieldName} from '@/app/SharedTypes'
import {
    CONTACT_FORM_CHECK_FIELDS_MESSAGE,
    CONTACT_FORM_CODE_LOCATION_HELP,
    CONTACT_FORM_CODE_LOCATION_LABEL,
    CONTACT_FORM_COMPANY_LABEL,
    CONTACT_FORM_EMAIL_LABEL,
    CONTACT_FORM_FAILED_MESSAGE,
    CONTACT_FORM_HONEYPOT_FIELD_NAME,
    CONTACT_FORM_HONEYPOT_LABEL,
    type CONTACT_FORM_KIND,
    CONTACT_FORM_MESSAGE_LABEL,
    CONTACT_FORM_NAME_LABEL,
    CONTACT_FORM_OPTIONAL_LABEL,
    CONTACT_FORM_PRIVACY_NOTE,
    CONTACT_FORM_SEND_ANOTHER_LABEL,
    CONTACT_FORM_SENDING_LABEL,
    CONTACT_FORM_SETTINGS,
    CONTACT_FORM_SUCCESS_TEXT,
    CONTACT_FORM_SUCCESS_TITLE,
    CONTACT_FORM_TOPIC_LABEL,
    CONTACT_TOPIC_LABELS,
} from '@/app/utils/constants'
import {
    checkContactFormFields,
    createContactFormFields,
    getContactFieldMessage,
    getContactFieldValues,
} from '@/app/utils/contactFormHandler'
import {CheckCircleOutlined} from '@mui/icons-material'
import {
    type ChangeEvent,
    type FocusEvent,
    type SubmitEvent,
    useCallback,
    useState,
} from 'react'
import {submitContactForm} from './actions/submitContactForm'
import classes from './SharedContactForm.module.css'

// Renders the contact form card that checks the fields and confirms sending
export default function SharedContactForm({
    formKind,
}: {
    formKind: CONTACT_FORM_KIND
}) {
    const [formFields, setFormFields] = useState(() =>
        createContactFormFields(formKind),
    )
    const [formSubmitting, setFormSubmitting] = useState(false)
    const [formErrorMessage, setFormErrorMessage] = useState('')
    const [showSuccessMessage, setShowSuccessMessage] = useState(false)

    // Moves keyboard focus to the thank-you title once it shows
    const focusSuccessTitle = useCallback(
        (successTitle: HTMLParagraphElement | null) => successTitle?.focus(),
        [],
    )

    // Saves a typed value and clears the field's message
    const handleFieldChange = (
        fieldName: TypeContactFormFieldName,
        value: string,
    ) => {
        setFormFields(previousFields => ({
            ...previousFields,
            [fieldName]: {
                ...previousFields[fieldName],
                value,
                validationMessage: '',
            },
        }))
    }

    // Checks a field when the visitor leaves it and shows its message
    const validateField = (
        fieldName: TypeContactFormFieldName,
        value: string,
    ) => {
        setFormFields(previousFields => ({
            ...previousFields,
            [fieldName]: {
                value,
                validationMessage: getContactFieldMessage(
                    fieldName,
                    value,
                    formKind,
                ),
                edited: true,
            },
        }))
    }

    // Resets every field to its empty starting value
    const clearFields = () => setFormFields(createContactFormFields(formKind))

    // Shows the empty form again after a message was sent
    const handleSendAnotherMessage = () => setShowSuccessMessage(false)

    // Checks every field, then sends the form to the server action
    const handleFormSubmission = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        const honeypotValue = String(
            new FormData(e.currentTarget).get(
                CONTACT_FORM_HONEYPOT_FIELD_NAME,
            ) || '',
        )
        const checkedFields = checkContactFormFields(formFields, formKind)
        setFormFields(checkedFields)

        const fieldsValid = Object.values(checkedFields).every(
            checkedField => !checkedField.validationMessage,
        )
        if (!fieldsValid && !honeypotValue) {
            setFormErrorMessage(CONTACT_FORM_CHECK_FIELDS_MESSAGE)
            return
        }

        setFormErrorMessage('')
        setFormSubmitting(true)
        try {
            const formResult = await submitContactForm({
                formKind,
                fieldValues: getContactFieldValues(checkedFields),
                honeypotValue,
            })
            if (formResult.success) {
                clearFields()
                setShowSuccessMessage(true)
            } else {
                setFormErrorMessage(formResult.errorMessage)
            }
        } catch (e) {
            setFormErrorMessage(CONTACT_FORM_FAILED_MESSAGE)
            console.error(e)
        }
        setFormSubmitting(false)
    }

    // Returns the ID of a field's input, help text or error message
    const getFieldElementId = (fieldName: string, suffix = '') =>
        `${formKind}-${fieldName}${suffix}`

    // Returns the IDs of the help text and the message that describe a field
    const getFieldDescription = (
        fieldName: TypeContactFormFieldName,
        hasHelpText = false,
    ) =>
        [
            hasHelpText ? getFieldElementId(fieldName, '-help') : '',
            formFields[fieldName].validationMessage
                ? getFieldElementId(fieldName, '-error')
                : '',
        ]
            .filter(Boolean)
            .join(' ') || undefined

    // Returns the props that every input of a field shares
    const getFieldControlProps = (
        fieldName: TypeContactFormFieldName,
        hasHelpText = false,
    ) => ({
        'aria-describedby': getFieldDescription(fieldName, hasHelpText),
        'aria-invalid': formFields[fieldName].validationMessage !== '',
        id: getFieldElementId(fieldName),
        name: fieldName,
        value: formFields[fieldName].value,
        onBlur: (
            e: FocusEvent<
                HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
            >,
        ) => validateField(fieldName, e.currentTarget.value),
        onChange: (
            e: ChangeEvent<
                HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
            >,
        ) => handleFieldChange(fieldName, e.currentTarget.value),
    })

    // Returns a field's input class, marked invalid when it has a message
    const getInputClassName = (
        fieldName: TypeContactFormFieldName,
        baseClassName: string,
    ) =>
        formFields[fieldName].validationMessage
            ? `${baseClassName} ${formClasses.formInputInvalid}`
            : baseClassName

    // Renders the message under a field when it has one
    const renderFieldMessage = (fieldName: TypeContactFormFieldName) =>
        formFields[fieldName].validationMessage ? (
            <p
                className={formClasses.formFieldErrorMessage}
                id={getFieldElementId(fieldName, '-error')}
            >
                {formFields[fieldName].validationMessage}
            </p>
        ) : null

    const formSettings = CONTACT_FORM_SETTINGS[formKind]

    const topicOptions = formSettings.topics.map(topic => (
        <option key={topic} value={topic}>
            {CONTACT_TOPIC_LABELS[topic]}
        </option>
    ))

    const codeLocationField = formSettings.showCodeLocationField ? (
        <div className={formClasses.formFieldWide}>
            <label
                className={formClasses.formLabel}
                htmlFor={getFieldElementId('codeLocation')}
            >
                {CONTACT_FORM_CODE_LOCATION_LABEL}
            </label>
            <input
                autoComplete='url'
                className={getInputClassName(
                    'codeLocation',
                    formClasses.formInput,
                )}
                required
                type='text'
                {...getFieldControlProps('codeLocation', true)}
            />
            <p
                className={formClasses.formFieldHelp}
                id={getFieldElementId('codeLocation', '-help')}
            >
                {CONTACT_FORM_CODE_LOCATION_HELP}
            </p>
            {renderFieldMessage('codeLocation')}
        </div>
    ) : null

    const successMessage = showSuccessMessage ? (
        <div className={classes.contactFormThanks}>
            <span className={classes.contactFormThanksIcon}>
                <CheckCircleOutlined aria-hidden='true' fontSize='inherit' />
            </span>
            <p
                className={classes.contactFormThanksTitle}
                ref={focusSuccessTitle}
                tabIndex={-1}
            >
                {CONTACT_FORM_SUCCESS_TITLE}
            </p>
            <p className={classes.contactFormThanksText}>
                {CONTACT_FORM_SUCCESS_TEXT}
            </p>
            <button
                className={formClasses.formSecondaryButton}
                type='button'
                onClick={handleSendAnotherMessage}
            >
                {CONTACT_FORM_SEND_ANOTHER_LABEL}
            </button>
        </div>
    ) : null

    const contactForm = showSuccessMessage ? null : (
        <>
            <h2 className={classes.contactFormCardTitle}>
                {formSettings.title}
            </h2>
            <p className={classes.contactFormCardNote}>{formSettings.note}</p>
            <form
                className={formClasses.form}
                noValidate
                onSubmit={handleFormSubmission}
            >
                <div className={formClasses.formField}>
                    <label
                        className={formClasses.formLabel}
                        htmlFor={getFieldElementId('name')}
                    >
                        {CONTACT_FORM_NAME_LABEL}
                    </label>
                    <input
                        autoComplete='name'
                        className={getInputClassName(
                            'name',
                            formClasses.formInput,
                        )}
                        required
                        type='text'
                        {...getFieldControlProps('name')}
                    />
                    {renderFieldMessage('name')}
                </div>
                <div className={formClasses.formField}>
                    <label
                        className={formClasses.formLabel}
                        htmlFor={getFieldElementId('email')}
                    >
                        {CONTACT_FORM_EMAIL_LABEL}
                    </label>
                    <input
                        autoComplete='email'
                        className={getInputClassName(
                            'email',
                            formClasses.formInput,
                        )}
                        required
                        type='email'
                        {...getFieldControlProps('email')}
                    />
                    {renderFieldMessage('email')}
                </div>
                <div className={formClasses.formField}>
                    <label
                        className={formClasses.formLabel}
                        htmlFor={getFieldElementId('company')}
                    >
                        {`${CONTACT_FORM_COMPANY_LABEL} `}
                        <span className={formClasses.formLabelOptional}>
                            {CONTACT_FORM_OPTIONAL_LABEL}
                        </span>
                    </label>
                    <input
                        autoComplete='organization'
                        className={getInputClassName(
                            'company',
                            formClasses.formInput,
                        )}
                        type='text'
                        {...getFieldControlProps('company')}
                    />
                    {renderFieldMessage('company')}
                </div>
                <div className={formClasses.formField}>
                    <label
                        className={formClasses.formLabel}
                        htmlFor={getFieldElementId('topic')}
                    >
                        {CONTACT_FORM_TOPIC_LABEL}
                    </label>
                    <select
                        autoComplete='off'
                        className={getInputClassName(
                            'topic',
                            formClasses.formInput,
                        )}
                        required
                        {...getFieldControlProps('topic')}
                    >
                        {topicOptions}
                    </select>
                    {renderFieldMessage('topic')}
                </div>
                {codeLocationField}
                <div className={formClasses.formFieldWide}>
                    <label
                        className={formClasses.formLabel}
                        htmlFor={getFieldElementId('message')}
                    >
                        {CONTACT_FORM_MESSAGE_LABEL}
                    </label>
                    <textarea
                        autoComplete='off'
                        className={getInputClassName(
                            'message',
                            formClasses.formTextarea,
                        )}
                        required
                        {...getFieldControlProps('message')}
                    ></textarea>
                    {renderFieldMessage('message')}
                </div>
                <div aria-hidden='true' className={formClasses.formHoneypot}>
                    <label
                        htmlFor={getFieldElementId(
                            CONTACT_FORM_HONEYPOT_FIELD_NAME,
                        )}
                    >
                        {CONTACT_FORM_HONEYPOT_LABEL}
                    </label>
                    <input
                        autoComplete='off'
                        id={getFieldElementId(
                            CONTACT_FORM_HONEYPOT_FIELD_NAME,
                        )}
                        name={CONTACT_FORM_HONEYPOT_FIELD_NAME}
                        tabIndex={-1}
                        type='text'
                    />
                </div>
                <div className={formClasses.formActions}>
                    <button
                        className={formClasses.submitButton}
                        disabled={formSubmitting}
                        type='submit'
                    >
                        {formSubmitting
                            ? CONTACT_FORM_SENDING_LABEL
                            : formSettings.submitLabel}
                    </button>
                    <p className={formClasses.formPrivacyNote}>
                        {CONTACT_FORM_PRIVACY_NOTE}
                    </p>
                </div>
                {formErrorMessage && (
                    <p className={formClasses.formErrorMessage} role='alert'>
                        {formErrorMessage}
                    </p>
                )}
            </form>
        </>
    )

    return (
        <div className={classes.contactFormCard}>
            <div aria-live='polite' role='status'>
                {successMessage}
            </div>
            {contactForm}
        </div>
    )
}
