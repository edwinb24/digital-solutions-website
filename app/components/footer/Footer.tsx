import sharedClasses from '@/sharedStyles.module.css'
import type {TypeMenuLink} from '@/SharedTypes'
import {COMPANY_NAME} from '@/utils/constants'
import KnightIcon from '@/utils/icons/knightIcon'
import Link from 'next/link'
import classes from './Footer.module.css'

// Renders the site footer with the logo and the menu links
export default function Footer({menuLinks}: {menuLinks: Array<TypeMenuLink>}) {
    const footerLinks = menuLinks.map((menuLink, index) => (
        <li key={menuLink.id}>
            {index > 0 && (
                <span
                    aria-hidden='true'
                    className={classes.footerLinksSeparator}
                >
                    {'·'}
                </span>
            )}
            <Link className={classes.footerLink} href={menuLink.link}>
                {menuLink.title}
            </Link>
        </li>
    ))

    return (
        <footer className={classes.footer}>
            <div
                className={`${sharedClasses.pageWideWrapper} ${classes.footerContent}`}
            >
                <div className={classes.footerLogo}>
                    <KnightIcon className={classes.footerLogoIcon} />
                    <span>{COMPANY_NAME}</span>
                </div>
                <nav aria-label='Footer'>
                    <ul className={classes.footerLinks}>{footerLinks}</ul>
                </nav>
            </div>
        </footer>
    )
}
