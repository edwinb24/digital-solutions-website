import {focusElement} from '@/app/utils/focusHandler'

describe('focusElement', () => {
    it('moves focus to the element when it is attached', () => {
        const focusTarget = document.createElement('p')
        focusTarget.tabIndex = -1
        document.body.append(focusTarget)

        focusElement(focusTarget)

        expect(focusTarget).toHaveFocus()
        focusTarget.remove()
    })

    it('does nothing when the element is detached', () => {
        expect(() => focusElement(null)).not.toThrow()
    })
})
