import type {Config} from 'jest'
import nextJest from 'next/jest.js'

const createJestConfig = nextJest({dir: './'})

const ESM_ONLY_PACKAGES = [
    'dom-serializer',
    'domelementtype',
    'domhandler',
    'domutils',
    'entities',
    'htmlparser2',
]

const TRANSPILED_PACKAGES_PATTERN_START = '/node_modules/(?!.pnpm)(?!('

const jestConfig: Config = {
    collectCoverageFrom: [
        'app/**/*.{ts,tsx}',
        '!**/*.generated.ts',
        '!types/__generated__/**',
        '!app/components/lib/**',
        '!**/page.tsx',
        '!**/layout.tsx',
        '!**/*.test.*',
    ],
    coverageDirectory: '<rootDir>/coverage',
    coverageProvider: 'v8',
    coverageThreshold: {
        global: {
            branches: 80,
            functions: 80,
            lines: 80,
            statements: 80,
        },
        './app/utils/': {
            branches: 95,
            functions: 100,
            lines: 95,
            statements: 95,
        },
    },
    moduleNameMapper: {
        '^@/shared_components/(.*)$':
            '<rootDir>/app/components/shared_components/$1',
        '^@/(.*)$': '<rootDir>/app/$1',
    },
    modulePathIgnorePatterns: ['<rootDir>/.next/'],
    setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
    testEnvironment: 'jsdom',
    testPathIgnorePatterns: ['/e2e/', '/.next/', '/node_modules/'],
}

// Builds the Next.js Jest config so Jest compiles the ESM-only HTML parsers
const createJestConfigWithEsmPackages = async (): Promise<Config> => {
    const resolvedJestConfig = await createJestConfig(jestConfig)()

    return {
        ...resolvedJestConfig,
        transformIgnorePatterns: (
            resolvedJestConfig.transformIgnorePatterns || []
        ).map(ignorePattern =>
            ignorePattern.replace(
                TRANSPILED_PACKAGES_PATTERN_START,
                `${TRANSPILED_PACKAGES_PATTERN_START}${ESM_ONLY_PACKAGES.join('|')}|`,
            ),
        ),
    }
}

export default createJestConfigWithEsmPackages
