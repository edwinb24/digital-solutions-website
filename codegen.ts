import type {CodegenConfig} from '@graphql-codegen/cli'

const config: CodegenConfig = {
    overwrite: true,
    schema:
        process.env.GRAPHQL_URL ||
        'https://api.e4digitalsolutions.com/graphql',
    documents: ['src/**/*.{ts,tsx}'],
    ignoreNoDocuments: true,
    generates: {
        './src/types/__generated__/graphql.ts': {
            plugins: ['typescript'],
        },
        './': {
            preset: 'near-operation-file',
            plugins: ['typescript-operations'],
            config: {
                defaultScalarType: 'unknown',
                importSchemaTypesFrom: './src/types/__generated__/graphql.ts',
                nonOptionalTypename: true,
                skipTypeNameForRoot: true,
            },
        },
    },
}

export default config
