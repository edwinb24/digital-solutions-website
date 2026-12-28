import SharedClosingBand from '@/shared_components/closing_band/SharedClosingBand'
import SharedPageHero from '@/shared_components/page_hero/SharedPageHero'
import sharedClasses from '@/sharedStyles.module.css'
import {parseCmsHtml} from '@/utils/htmlHandler'
import Image from 'next/image'
import classes from './AboutContent.module.css'

// Renders the about page with its CMS text next to the featured image
export default function AboutContent({
    title,
    content,
    featuredImageUrl,
    altText,
}: {
    title: string
    content: string
    featuredImageUrl: string
    altText: string
}) {
    return (
        <main>
            <SharedPageHero title={title} />
            <div
                className={`${sharedClasses.pageWideWrapper} ${classes.aboutLayout}`}
            >
                <div className={classes.aboutDetails}>
                    {parseCmsHtml(content)}
                </div>
                {featuredImageUrl && (
                    <Image
                        alt={altText}
                        className={classes.aboutImage}
                        height={400}
                        preload
                        src={featuredImageUrl}
                        width={400}
                    />
                )}
            </div>
            <SharedClosingBand />
        </main>
    )
}
