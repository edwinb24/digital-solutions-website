'use client'
import {SERVER_URL} from '@/app/utils/constants'
import {HttpLink} from '@apollo/client'
import {
    ApolloClient,
    ApolloNextAppProvider,
    InMemoryCache,
} from '@apollo/client-integration-nextjs'
import type {ReactNode} from 'react'

// Creates the Apollo client for client components, in SSR and the browser
const makeClient = () => {
    return new ApolloClient({
        cache: new InMemoryCache(),
        devtools: {enabled: process.env.NODE_ENV !== 'production'},
        link: new HttpLink({uri: SERVER_URL}),
    })
}

// Makes the Apollo client available to every client component in the app
export function ApolloWrapper({children}: Readonly<{children: ReactNode}>) {
    return (
        <ApolloNextAppProvider makeClient={makeClient}>
            {children}
        </ApolloNextAppProvider>
    )
}
