'use client'
import formClasses from '@/globalFormStyles.module.css'

// Renders the code review form, whose button only logs the click
export default function CodeReviewForm() {
    return (
        <div className={formClasses.formCard} id='review-form'>
            <h2 className={formClasses.formTitle}>Code review request</h2>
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
                        <option>Code review</option>
                        <option>General question</option>
                        <option>AI integration</option>
                        <option>New application</option>
                    </select>
                </label>
                <div className={formClasses.textFieldWrapper}>
                    <label>
                        Where is your code?
                        <input
                            aria-describedby='code-location-help'
                            autoComplete='off'
                            className={formClasses.formFieldField}
                            name='codeLocation'
                            type='text'
                        />
                    </label>
                    <p
                        className={formClasses.formFieldNote}
                        id='code-location-help'
                    >
                        For example a GitHub or GitLab repository, or a live
                        web address. Do not send passwords here.
                    </p>
                </div>
                <label className={formClasses.textFieldWrapper}>
                    Message
                    <textarea
                        className={formClasses.formFieldField}
                        name='message'
                        rows={5}
                    ></textarea>
                </label>
                <div className={formClasses.formFieldSubmitButton}>
                    <button
                        className={formClasses.submitButton}
                        type='button'
                        onClick={() => console.log('Code review form clicked')}
                    >
                        Request a code review
                    </button>
                    <p className={formClasses.formFieldNote}>
                        We use your details only to reply to you.
                    </p>
                </div>
            </form>
        </div>
    )
}
