import '@testing-library/jest-dom'

if (typeof window !== 'undefined') {
    window.matchMedia = () =>
        ({
            addEventListener: () => {},
            matches: false,
            removeEventListener: () => {},
        }) as unknown as MediaQueryList
}
