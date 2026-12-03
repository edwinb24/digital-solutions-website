import type {GetHomePageContentQuery} from '@/app/components/home_content/graphql/useGetHomePageContentQuery.generated'

export type ServiceNodeFixture = NonNullable<
    GetHomePageContentQuery['services']
>['nodes'][number]

export type ApproachStepNodeFixture = NonNullable<
    GetHomePageContentQuery['approachSteps']
>['nodes'][number]

type ServiceNodeInput = {
    id: string
    title: string | null
    numberLabel?: string | null
    description?: string | null
    chessPiece?: Array<string | null> | null
    serviceOrder?: number | null
    serviceStatus?: Array<string | null> | null
}

type ApproachStepNodeInput = {
    id: string
    title: string | null
    stepNumber?: number | null
    description?: string | null
    approachStepStatus?: Array<string | null> | null
}

// Builds one typed service node, published with no order or piece by default
export const buildServiceNode = ({
    id,
    title,
    numberLabel = null,
    description = null,
    chessPiece = null,
    serviceOrder = null,
    serviceStatus = ['published'],
}: ServiceNodeInput): ServiceNodeFixture => ({
    __typename: 'Service',
    id,
    title,
    serviceFields: {
        __typename: 'ServiceFields',
        numberLabel,
        description,
        chessPiece,
        serviceOrder,
        serviceStatus,
    },
})

// Builds one typed approach step node, published with no number by default
export const buildApproachStepNode = ({
    id,
    title,
    stepNumber = null,
    description = null,
    approachStepStatus = ['published'],
}: ApproachStepNodeInput): ApproachStepNodeFixture => ({
    __typename: 'ApproachStep',
    id,
    title,
    approachStepFields: {
        __typename: 'ApproachStepFields',
        stepNumber,
        description,
        approachStepStatus,
    },
})

// Builds home page data from the live text, with the given lists swapped in
export const buildHomePageData = (
    serviceNodes: Array<ServiceNodeFixture>,
    approachStepNodes: Array<ApproachStepNodeFixture>,
): GetHomePageContentQuery => ({
    page: {
        __typename: 'Page',
        id: 'home-page',
        homePageFields: {
            __typename: 'HomePageFields',
            eyebrow: 'Secure · Efficient · Built to last',
            headline: 'Think three moves ahead of your code.',
            paragraph:
                'We fix vibe-coded projects, build new applications the right way, and advise on performance, interface and security.',
            servicesSectionTitle: 'Services',
            approachSectionTitle: 'Our approach: study the board first.',
        },
    },
    services: {__typename: 'RootQueryToServiceConnection', nodes: serviceNodes},
    approachSteps: {
        __typename: 'RootQueryToApproachStepConnection',
        nodes: approachStepNodes,
    },
})

export const LIVE_SERVICE_NODES: Array<ServiceNodeFixture> = [
    buildServiceNode({
        id: 'ai-integration',
        title: 'AI Integration',
        numberLabel: '01 — INTEGRATE',
        description:
            'Connect your business seamlessly to the latest AI models, so your company can receive orders from them.',
        chessPiece: ['rook'],
        serviceOrder: 1,
    }),
    buildServiceNode({
        id: 'code-doctors',
        title: 'Code Doctors',
        numberLabel: '02 — FIX',
        description:
            'Give us your codebase and let us improve it. We look into the code, correct bugs, refactor, and make it more efficient overall.',
        chessPiece: ['knight'],
        serviceOrder: 2,
    }),
    buildServiceNode({
        id: 'ai-solutions',
        title: 'AI Solutions',
        numberLabel: '03 — GROW',
        description:
            'Expand and grow your business with custom solutions built around your operations, such as an AI chat bot, call automation and business finance management.',
        chessPiece: ['bishop'],
        serviceOrder: 3,
    }),
]

export const LIVE_APPROACH_STEP_NODES: Array<ApproachStepNodeFixture> = [
    buildApproachStepNode({
        id: 'assess',
        title: 'Assess',
        stepNumber: 1,
        description: 'We read your code and learn how your business runs.',
    }),
    buildApproachStepNode({
        id: 'plan',
        title: 'Plan',
        stepNumber: 2,
        description: 'A prioritized plan, with risks and costs stated plainly.',
    }),
    buildApproachStepNode({
        id: 'build',
        title: 'Build',
        stepNumber: 3,
        description: 'Secure, tested changes in small, reviewable steps.',
    }),
    buildApproachStepNode({
        id: 'hand-over',
        title: 'Hand over',
        stepNumber: 4,
        description: 'Documentation and a codebase your team can own.',
    }),
]

export const HOME_PAGE_CONTENT_FIXTURE: GetHomePageContentQuery =
    buildHomePageData(LIVE_SERVICE_NODES, LIVE_APPROACH_STEP_NODES)

// Rewrites every status list as a plain string, the shape after the release
export const toStringStatusShape = (
    homePageData: GetHomePageContentQuery,
): GetHomePageContentQuery => ({
    ...homePageData,
    services: homePageData.services && {
        ...homePageData.services,
        nodes: homePageData.services.nodes.map(serviceNode => ({
            ...serviceNode,
            serviceFields: serviceNode.serviceFields && {
                ...serviceNode.serviceFields,
                serviceStatus: (serviceNode.serviceFields.serviceStatus?.[0] ??
                    null) as unknown as Array<string | null> | null,
            },
        })),
    },
    approachSteps: homePageData.approachSteps && {
        ...homePageData.approachSteps,
        nodes: homePageData.approachSteps.nodes.map(approachStepNode => ({
            ...approachStepNode,
            approachStepFields: approachStepNode.approachStepFields && {
                ...approachStepNode.approachStepFields,
                approachStepStatus: (approachStepNode.approachStepFields
                    .approachStepStatus?.[0] ??
                    null) as unknown as Array<string | null> | null,
            },
        })),
    },
})
