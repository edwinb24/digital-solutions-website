import {buildBoardPictureURL} from '@/utils/chessBoardHandler'
import {
    CHESS_BOARD_COLOR_VIEWS,
    CHESS_BOARD_MIDDLE_VIEW,
    CHESS_BOARD_MOBILE_IMAGE,
    NARROW_SCREEN_MEDIA_QUERY,
} from '@/utils/constants'
import Image from 'next/image'
import classes from './ChessBoard.module.css'
import ChessBoardCanvas from './ChessBoardCanvas'

// Shows the decorative wooden chessboard, first as a still picture
export default function ChessBoard() {
    return (
        <div aria-hidden='true' className={classes.chessBoard}>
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
                    height={CHESS_BOARD_COLOR_VIEWS.height}
                    loading='eager'
                    src={buildBoardPictureURL(
                        CHESS_BOARD_COLOR_VIEWS.folder,
                        CHESS_BOARD_MIDDLE_VIEW,
                    )}
                    width={CHESS_BOARD_COLOR_VIEWS.width}
                />
            </picture>
            <ChessBoardCanvas />
        </div>
    )
}
