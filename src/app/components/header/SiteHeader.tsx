'use client'
import sharedClasses from '@/sharedStyles.module.css'
import {START_CONVERSATION_LINK} from '@/utils/constants'
import KnightIcon from '@/utils/icons/knightIcon'
import Link from 'next/link'
import {type KeyboardEvent, useRef, useState} from 'react'
import HamburgerMenu from './hamburger_menu/HamburgerMenu'
import NavigationMenu from './navigation_menu/NavigationMenu'
import classes from './SiteHeader.module.css'

// Renders the site header with the logo, the menu and the call to action
export default function SiteHeader() {
    const [hamburgerOpen, setHamburgerOpen] = useState(false)
    const hamburgerReference = useRef<HTMLButtonElement>(null)

    // Closes the menu and returns focus to its button on Escape
    const handleEscapeKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        if (e.key !== 'Escape' || !hamburgerOpen) return
        setHamburgerOpen(false)
        hamburgerReference.current?.focus()
    }

    const openMenuPanelClass = hamburgerOpen
        ? classes.siteHeaderMenuPanelOpen
        : ''

    return (
        <header className={classes.siteHeader}>
            <div
                className={`${sharedClasses.pageWideWrapper} ${classes.siteHeaderContent}`}
                role='presentation'
                onKeyDown={handleEscapeKeyDown}
            >
                <Link className={classes.siteHeaderLogo} href='/'>
                    <KnightIcon className={classes.siteHeaderLogoIcon} />
                    <span>E4 Digital</span>
                </Link>
                <HamburgerMenu
                    hamburgerOpen={hamburgerOpen}
                    ref={hamburgerReference}
                    onToggle={() => setHamburgerOpen(open => !open)}
                />
                <div
                    className={`${classes.siteHeaderMenuPanel} ${openMenuPanelClass}`}
                    role='presentation'
                    onClick={() => setHamburgerOpen(false)}
                >
                    <NavigationMenu />
                    <Link
                        className={classes.siteHeaderCallToAction}
                        href={START_CONVERSATION_LINK.link}
                    >
                        {START_CONVERSATION_LINK.title}{' '}
                        <span aria-hidden='true'>{'→'}</span>
                    </Link>
                </div>
            </div>
        </header>
    )
}
