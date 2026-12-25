'use server'
import type {
    TypeContactFormResult,
    TypeContactFormSubmission,
} from '@/app/SharedTypes'
import {getContactSubmissionMessage} from '@/app/utils/contactFormHandler'

// Checks a contact form submission on the server and accepts it
export const submitContactForm = async (
    formSubmission: TypeContactFormSubmission,
): Promise<TypeContactFormResult> => {
    if (formSubmission?.honeypotValue) return {success: true, errorMessage: ''}

    const submissionMessage = getContactSubmissionMessage(formSubmission)
    if (submissionMessage) {
        return {success: false, errorMessage: submissionMessage}
    }

    return {success: true, errorMessage: ''}
}
