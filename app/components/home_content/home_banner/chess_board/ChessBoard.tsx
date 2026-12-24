import {buildChessBoardSquares} from '@/app/utils/chessBoardHandler'
import {
    CHESS_BOARD_PIECES,
    CHESS_PIECE_ICONS,
    PIECE_COLOR,
} from '@/app/utils/constants'
import classes from './ChessBoard.module.css'

// Draws the decorative top-down chessboard with the pieces from constants
export default function ChessBoard() {
    const boardSquares = buildChessBoardSquares(CHESS_BOARD_PIECES).map(
        ({name, dark, boardPiece}) => {
            const squareColorClass = dark
                ? classes.chessBoardDarkSquare
                : classes.chessBoardLightSquare
            const squareHighlightClass = boardPiece?.highlighted
                ? classes.chessBoardHighlightedSquare
                : ''
            const pieceColorClass =
                boardPiece?.pieceColor === PIECE_COLOR.muted
                    ? classes.chessBoardMutedPiece
                    : ''

            const pieceIcon = boardPiece ? (
                <span
                    className={`${classes.chessBoardPiece} ${pieceColorClass}`}
                >
                    {CHESS_PIECE_ICONS.get(boardPiece.chessPiece)}
                </span>
            ) : null

            return (
                <div
                    className={`${classes.chessBoardSquare} ${squareColorClass} ${squareHighlightClass}`}
                    key={name}
                >
                    {pieceIcon}
                </div>
            )
        },
    )

    return (
        <div aria-hidden='true' className={classes.chessBoard}>
            {boardSquares}
        </div>
    )
}
