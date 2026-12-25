// Moves keyboard focus to an element once React attaches it
export const focusElement = (element: HTMLElement | null): void => {
    element?.focus()
}
