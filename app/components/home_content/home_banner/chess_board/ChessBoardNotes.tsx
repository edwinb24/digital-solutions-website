import {CHESS_BOARD_NOTES} from '@/utils/constants'
import type {RefObject} from 'react'
import classes from './ChessBoardNotes.module.css'

// Renders the code notes that stand beside some pieces of the chessboard
export default function ChessBoardNotes({
    notesReference,
}: {
    notesReference: RefObject<HTMLUListElement | null>
}) {
    const noteEntries = CHESS_BOARD_NOTES.map(note => (
        <li
            className={`${classes.chessBoardNote} ${
                note.isRightOfPiece ? classes.chessBoardNoteRight : ''
            }`}
            key={`${note.place.join()}_${note.isRightOfPiece}`}
        >
            <div className={classes.chessBoardNoteText}>
                <p className={classes.chessBoardNoteFile}>{note.fileName}</p>
                <p className={classes.chessBoardNoteDraft}>
                    <span className={classes.chessBoardNoteDraftMark}>
                        {'// TODO: '}
                    </span>
                    {note.draftText}
                </p>
                <p className={classes.chessBoardNoteFinished}>
                    <span className={classes.chessBoardNoteFinishedMark}>
                        {'✓ '}
                    </span>
                    {note.finishedText}
                </p>
            </div>
            <span className={classes.chessBoardNoteLine}></span>
        </li>
    ))

    return (
        <ul className={classes.chessBoardNotes} ref={notesReference}>
            {noteEntries}
        </ul>
    )
}
