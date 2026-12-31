import SharedClosingBand from '@/shared_components/closing_band/SharedClosingBand'
import SharedPageHero from '@/shared_components/page_hero/SharedPageHero'
import sharedClasses from '@/sharedStyles.module.css'
import {splitCmsList} from '@/utils/htmlHandler'
import Image from 'next/image'
import AboutValueEntry from './about_value_entry/AboutValueEntry'
import classes from './AboutContent.module.css'

// Renders the about page with its values in the hero and its story below
export default function AboutContent({
    title,
    content,
    featuredImageUrl,
    altText,
    heroEyebrow,
    heroLead,
}: {
    title: string
    content: string
    featuredImageUrl: string
    altText: string
    heroEyebrow: string
    heroLead: string
}) {
    const {listEntries, listTitle, otherContent} = splitCmsList(content)

    const valueEntries = listEntries.map((listEntry, index) => (
        <AboutValueEntry key={`${listEntry.title}_${index}`} {...listEntry} />
    ))

    const valueList = valueEntries.length > 0 && (
        <ul
            aria-label={listTitle || undefined}
            className={classes.aboutValues}
        >
            {valueEntries}
        </ul>
    )

    return (
        <main>
            <SharedPageHero
                details={valueList}
                eyebrow={heroEyebrow}
                isDark
                lead={heroLead}
                title={title}
            />
            <section
                className={`${sharedClasses.pageSection} ${classes.aboutStory}`}
            >
                <div
                    className={`${sharedClasses.pageWideWrapper} ${
                        featuredImageUrl ? classes.aboutStoryWithImage : ''
                    }`}
                >
                    {featuredImageUrl && (
                        <Image
                            alt={altText}
                            className={classes.aboutImage}
                            height={600}
                            preload
                            src={featuredImageUrl}
                            width={470}
                        />
                    )}
                    <div>
                        <h2 className={sharedClasses.sectionTitle}>
                            A small studio with a strong first move.
                        </h2>
                        <div className={classes.aboutDetails}>
                            {otherContent}
                        </div>
                    </div>
                </div>
            </section>
            <SharedClosingBand />
        </main>
    )
}
