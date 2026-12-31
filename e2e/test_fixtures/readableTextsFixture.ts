import type {Page} from '@playwright/test'

// Lists the texts beside the pieces that the visitor can read
export const listReadableTexts = (page: Page): Promise<Array<string>> =>
    page
        .getByRole('listitem', {includeHidden: true})
        .filter({hasText: '.tsx'})
        .evaluateAll(notes =>
            notes
                .filter(note => {
                    const {left, right} = note.getBoundingClientRect()
                    const {opacity} = getComputedStyle(note)

                    return (
                        opacity === '1' && left > 0 && right < window.innerWidth
                    )
                })
                .flatMap(note => Array.from(note.querySelectorAll('p')))
                .filter(noteText => {
                    const {clipPath} = getComputedStyle(noteText)

                    return clipPath === 'inset(0px)'
                })
                .map(noteText => noteText.textContent),
        )
