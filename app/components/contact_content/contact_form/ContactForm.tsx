'use client'
import formClasses from '@/globalFormStyles.module.css'

// Renders the contact form, whose button only logs the click
export default function ContactForm() {
    return (
        <div className={formClasses.formCard}>
            <h2 className={formClasses.formTitle}>Send us a message</h2>
            <p className={formClasses.formDescription}>
                All fields are required unless they say optional.
            </p>
            <form className={formClasses.form}>
                <label className={formClasses.formField}>
                    Name
                    <input
                        autoComplete='name'
                        className={formClasses.formFieldField}
                        name='name'
                        type='text'
                    />
                </label>
                <label className={formClasses.formField}>
                    Email
                    <input
                        autoComplete='email'
                        className={formClasses.formFieldField}
                        name='email'
                        type='email'
                    />
                </label>
                <label className={formClasses.formField}>
                    {'Company '}
                    <span className={formClasses.formFieldNote}>
                        (optional)
                    </span>
                    <input
                        autoComplete='organization'
                        className={formClasses.formFieldField}
                        name='company'
                        type='text'
                    />
                </label>
                <label className={formClasses.formField}>
                    Topic
                    <select
                        className={formClasses.formFieldField}
                        name='topic'
                    >
                        <option>General question</option>
                        <option>Code review</option>
                        <option>AI integration</option>
                        <option>New application</option>
                    </select>
                </label>
                <label className={formClasses.textFieldWrapper}>
                    Message
                    <textarea
                        className={formClasses.formFieldField}
                        name='message'
                        rows={6}
                    ></textarea>
                </label>
                <div className={formClasses.formFieldSubmitButton}>
                    <button
                        className={formClasses.submitButton}
                        type='button'
                        onClick={() => console.log('Contact form clicked')}
                    >
                        Send message
                    </button>
                    <p className={formClasses.formFieldNote}>
                        We use your details only to reply to you.
                    </p>
                </div>
            </form>
        </div>
    )
}
