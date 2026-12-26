import sharedClasses from '@/sharedStyles.module.css'
import {COMPANY_NAME, MENU_PAGE_LINKS} from '@/utils/constants'
import KnightIcon from '@/utils/icons/knightIcon'
import Link from 'next/link'
import classes from './Footer.module.css'

// Renders the site footer with the logo and the menu links
export default function Footer() {
    const footerLinks = MENU_PAGE_LINKS.map((pageLink, index) => (
        <li key={pageLink.id}>
            {index > 0 && (
                <span
                    aria-hidden='true'
                    className={classes.footerLinksSeparator}
                >
                    {'·'}
                </span>
            )}
            <Link className={classes.footerLink} href={pageLink.link}>
                {pageLink.title}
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
