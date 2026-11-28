import type {CodegenConfig} from '@graphql-codegen/cli'
import {existsSync} from 'node:fs'

// Builds the HTTP Basic header that lets Codegen introspect the private schema
const buildCmsAuthorizationHeader = (): string => {
    if (existsSync('.env.local')) process.loadEnvFile('.env.local')

    const cmsUserName = process.env.CODEGEN_CMS_USER_NAME
    const cmsApplicationPassword = process.env.CODEGEN_CMS_APPLICATION_PASSWORD

    if (!cmsUserName || !cmsApplicationPassword) {
        throw new Error(
            'Set CODEGEN_CMS_USER_NAME and CODEGEN_CMS_APPLICATION_PASSWORD in .env.local before running yarn codegen.',
        )
    }

    const encodedCredentials = Buffer.from(
        `${cmsUserName}:${cmsApplicationPassword}`,
    ).toString('base64')

    return `Basic ${encodedCredentials}`
}

const config: CodegenConfig = {
    overwrite: true,
    schema: [
        {
            'https://api.e4digitalsolutions.com/graphql': {
                headers: {Authorization: buildCmsAuthorizationHeader()},
            },
        },
    ],
    documents: ['app/**/*.{ts,tsx}'],
    ignoreNoDocuments: true,
    generates: {
        './types/__generated__/graphql.ts': {
            plugins: ['typescript'],
        },
        './': {
            preset: 'near-operation-file',
            plugins: ['typescript-operations'],
            config: {
                defaultScalarType: 'unknown',
                importSchemaTypesFrom: './types/__generated__/graphql.ts',
                nonOptionalTypename: true,
                skipTypeNameForRoot: true,
            },
        },
    },
}

export default config
