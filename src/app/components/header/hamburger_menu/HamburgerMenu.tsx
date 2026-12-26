import type {Ref} from 'react'
import classes from './HamburgerMenu.module.css'

// Renders the button that opens and closes the menu on phones
export default function HamburgerMenu({
    hamburgerOpen,
    onToggle,
    ref,
}: {
    hamburgerOpen: boolean
    onToggle: () => void
    ref: Ref<HTMLButtonElement>
}) {
    const openBarTopClass = hamburgerOpen ? classes.hamburgerBarTopOpen : ''
    const openBarMiddleClass = hamburgerOpen
        ? classes.hamburgerBarMiddleOpen
        : ''
    const openBarBottomClass = hamburgerOpen
        ? classes.hamburgerBarBottomOpen
        : ''

    return (
        <button
            aria-expanded={hamburgerOpen}
            aria-label={hamburgerOpen ? 'Close menu' : 'Open menu'}
            className={classes.hamburger}
            ref={ref}
            type='button'
            onClick={onToggle}
        >
            <span
                className={`${classes.hamburgerBarTop} ${openBarTopClass}`}
            ></span>
            <span
                className={`${classes.hamburgerBarMiddle} ${openBarMiddleClass}`}
            ></span>
            <span
                className={`${classes.hamburgerBarBottom} ${openBarBottomClass}`}
            ></span>
        </button>
    )
}
