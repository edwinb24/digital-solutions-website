import type {TypeChessScene} from '@/SharedTypes'
import {buildBoardPictureURL} from '@/utils/chessBoardHandler'
import {
    CHESS_BOARD_MIDDLE_VIEW,
    CHESS_BOARD_MOVEMENT_MEDIA_QUERY,
    NARROW_SCREEN_MEDIA_QUERY,
} from '@/utils/constants'
import Image from 'next/image'
import classes from './SharedChessScene.module.css'
import SharedChessSceneCanvas from './SharedChessSceneCanvas'

// Shows a decorative chess scene, first as a still picture
export default function SharedChessScene({scene}: {scene: TypeChessScene}) {
    const {desktopImage, mobileImage, pictures, shapesURL} = scene

    const firstFileURLs = [
        shapesURL,
        buildBoardPictureURL(pictures.folder, CHESS_BOARD_MIDDLE_VIEW),
    ]
    const firstFileLinks = firstFileURLs.map(fileURL => (
        <link
            as='fetch'
            crossOrigin='anonymous'
            fetchPriority='low'
            href={fileURL}
            key={fileURL}
            media={CHESS_BOARD_MOVEMENT_MEDIA_QUERY}
            rel='preload'
        />
    ))

    return (
        <div aria-hidden='true' className={classes.chessScene}>
            {firstFileLinks}
            <SharedChessSceneCanvas scene={scene}>
                <picture>
                    {mobileImage && (
                        <source
                            height={mobileImage.height}
                            media={NARROW_SCREEN_MEDIA_QUERY}
                            srcSet={mobileImage.url}
                            width={mobileImage.width}
                        />
                    )}
                    <Image
                        alt=''
                        className={classes.chessSceneLayer}
                        fetchPriority='high'
                        height={desktopImage.height}
                        loading={mobileImage ? 'eager' : 'lazy'}
                        src={desktopImage.url}
                        width={desktopImage.width}
                    />
                </picture>
            </SharedChessSceneCanvas>
        </div>
    )
}
