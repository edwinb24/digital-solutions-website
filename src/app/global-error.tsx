'use client'

// Replaces the whole layout with an error page when the root layout fails
export default function GlobalError() {
    return (
        <html lang='en'>
            <body
                style={{
                    backgroundColor: '#202023',
                    color: '#eeeeee',
                    fontFamily: 'Arial, Helvetica, sans-serif',
                    padding: '120px 20px',
                    textAlign: 'center',
                }}
            >
                <h1>Sorry, E4 Digital Solutions could not load.</h1>
                <p>Please come back in a few minutes.</p>
            </body>
        </html>
    )
}
