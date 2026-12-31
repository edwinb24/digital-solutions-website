import {buildBoardPictureURL} from '@/utils/chessBoardHandler'
import {
    CHESS_BOARD_DESKTOP_IMAGE,
    CHESS_BOARD_MIDDLE_VIEW,
    CHESS_BOARD_MOBILE_IMAGE,
    CHESS_BOARD_MOVEMENT_MEDIA_QUERY,
    CHESS_BOARD_PICTURES,
    CHESS_BOARD_SHAPES_URL,
    NARROW_SCREEN_MEDIA_QUERY,
} from '@/utils/constants'
import Image from 'next/image'
import classes from './ChessBoard.module.css'
import ChessBoardCanvas from './ChessBoardCanvas'

// Shows the decorative chessboard, first as a still picture
export default function ChessBoard() {
    const firstFileURLs = [
        CHESS_BOARD_SHAPES_URL,
        buildBoardPictureURL(
            CHESS_BOARD_PICTURES.folder,
            CHESS_BOARD_MIDDLE_VIEW,
        ),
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
        <div aria-hidden='true' className={classes.chessBoard}>
            {firstFileLinks}
            <picture>
                <source
                    height={CHESS_BOARD_MOBILE_IMAGE.height}
                    media={NARROW_SCREEN_MEDIA_QUERY}
                    srcSet={CHESS_BOARD_MOBILE_IMAGE.url}
                    width={CHESS_BOARD_MOBILE_IMAGE.width}
                />
                <Image
                    alt=''
                    className={classes.chessBoardLayer}
                    fetchPriority='high'
                    height={CHESS_BOARD_DESKTOP_IMAGE.height}
                    loading='eager'
                    src={CHESS_BOARD_DESKTOP_IMAGE.url}
                    width={CHESS_BOARD_DESKTOP_IMAGE.width}
                />
            </picture>
            <ChessBoardCanvas />
        </div>
    )
}
