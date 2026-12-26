import type {CodegenConfig} from '@graphql-codegen/cli'

const config: CodegenConfig = {
    overwrite: true,
    schema:
        process.env.GRAPHQL_URL ||
        'https://api.e4digitalsolutions.com/graphql',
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
