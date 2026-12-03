<?php
/**
 * Plugin Name: E4 Content Model
 * Description: E4 post types and ACF field groups, deployed from git.
 * Version: 1.0.0
 * Requires at least: 6.5
 * Requires PHP: 8.1
 * Requires Plugins: advanced-custom-fields, wp-graphql, wpgraphql-acf
 * Author: E4 Digital Solutions
 */

namespace E4ContentModel;

defined('ABSPATH') || exit;

const FIELD_DEFAULTS = [
    'required' => 1,
    'conditional_logic' => 0,
    'show_in_graphql' => 1,
    'graphql_non_null' => 0,
];

const FIELD_GROUP_DEFAULTS = [
    'menu_order' => 0,
    'position' => 'acf_after_title',
    'style' => 'default',
    'label_placement' => 'top',
    'instruction_placement' => 'label',
    'hide_on_screen' => '',
    'active' => true,
    'show_in_rest' => 1,
    'show_in_graphql' => 1,
    'map_graphql_types_from_location_rules' => 1,
];

const STATUS_CHOICES = [
    'published' => 'Published',
    'draft' => 'Draft',
    'hidden' => 'Hidden',
];

const REVALIDATION_URL = 'https://e4digitalsolutions.com/api/revalidate';

const REVALIDATION_POST_TYPES = ['page', 'service', 'approach_step'];

const TITLE_PLACEHOLDERS = [
    'service' => 'Service name',
    'approach_step' => 'Step name',
];

// Builds the admin labels of a post type from its singular and plural names
function buildPostTypeLabels(string $singularName, string $pluralName): array {
    $lowercasePluralName = strtolower($pluralName);
    $sentenceCaseSingularName = ucfirst(strtolower($singularName));

    return [
        'name' => $pluralName,
        'singular_name' => $singularName,
        'menu_name' => $pluralName,
        'all_items' => 'All ' . $pluralName,
        'edit_item' => 'Edit ' . $singularName,
        'view_item' => 'View ' . $singularName,
        'view_items' => 'View ' . $pluralName,
        'add_new_item' => 'Add New ' . $singularName,
        'add_new' => 'Add New ' . $singularName,
        'new_item' => 'New ' . $singularName,
        'search_items' => 'Search ' . $pluralName,
        'not_found' => 'No ' . $lowercasePluralName . ' found',
        'not_found_in_trash' =>
            'No ' . $lowercasePluralName . ' found in Trash',
        'item_published' => $sentenceCaseSingularName . ' published.',
        'item_updated' => $sentenceCaseSingularName . ' updated.',
    ];
}

// Builds the arguments of a title-only post type that WPGraphQL exposes
function buildPostTypeArguments(array $postType): array {
    return [
        'labels' => buildPostTypeLabels(
            $postType['singularName'],
            $postType['pluralName'],
        ),
        'description' => $postType['description'],
        'public' => true,
        'hierarchical' => false,
        'exclude_from_search' => true,
        'publicly_queryable' => true,
        'show_ui' => true,
        'show_in_menu' => true,
        'show_in_admin_bar' => true,
        'show_in_nav_menus' => false,
        'show_in_rest' => true,
        'menu_position' => $postType['menuPosition'],
        'menu_icon' => $postType['menuIcon'],
        'capability_type' => 'post',
        'supports' => ['title'],
        'taxonomies' => [],
        'has_archive' => false,
        'rewrite' => [
            'slug' => $postType['slug'],
            'with_front' => true,
            'feeds' => false,
            'pages' => true,
        ],
        'query_var' => true,
        'can_export' => true,
        'delete_with_user' => false,
        'show_in_graphql' => true,
        'graphql_single_name' => $postType['graphqlSingleName'],
        'graphql_plural_name' => $postType['graphqlPluralName'],
    ];
}

// Lists the post types of the E4 content model
function getPostTypeDefinitions(): array {
    return [
        [
            'slug' => 'service',
            'singularName' => 'Service',
            'pluralName' => 'Services',
            'description' =>
                'Services listed in the Services section of the home page.',
            'menuPosition' => 20,
            'menuIcon' => 'dashicons-hammer',
            'graphqlSingleName' => 'service',
            'graphqlPluralName' => 'services',
        ],
        [
            'slug' => 'approach_step',
            'singularName' => 'Approach Step',
            'pluralName' => 'Approach Steps',
            'description' =>
                'Steps listed in the Approach section of the home page.',
            'menuPosition' => 21,
            'menuIcon' => 'dashicons-editor-ol',
            'graphqlSingleName' => 'approachStep',
            'graphqlPluralName' => 'approachSteps',
        ],
    ];
}

// Registers the post types of the E4 content model with WordPress
function registerPostTypes(): void {
    foreach (getPostTypeDefinitions() as $postType) {
        register_post_type(
            $postType['slug'],
            buildPostTypeArguments($postType),
        );
    }
}

// Shows a post type's own placeholder in the title field of the editor
function replaceTitlePlaceholder(string $placeholder, mixed $post): string {
    if (!$post instanceof \WP_Post) return $placeholder;

    return TITLE_PLACEHOLDERS[$post->post_type] ?? $placeholder;
}

// Adds the shared ACF and WPGraphQL settings to a field
function buildField(array $field): array {
    return array_merge(
        FIELD_DEFAULTS,
        ['graphql_field_name' => $field['name']],
        $field,
    );
}

// Builds a status radio field with the published, draft and hidden values
function buildStatusField(array $field): array {
    return buildField(array_merge(
        [
            'type' => 'radio',
            'choices' => STATUS_CHOICES,
            'default_value' => 'draft',
            'return_format' => 'value',
            'allow_null' => 0,
            'other_choice' => 0,
            'save_other_choice' => 0,
            'layout' => 'horizontal',
        ],
        $field,
    ));
}

// Adds the shared ACF and WPGraphQL settings to a field group
function buildFieldGroup(array $fieldGroup): array {
    return array_merge(FIELD_GROUP_DEFAULTS, $fieldGroup);
}

// Lists the ACF field groups of the E4 content model
function getFieldGroupDefinitions(): array {
    return [
        buildFieldGroup([
            'key' => 'group_e4_home_page_fields',
            'title' => 'Home Page Fields',
            'description' => 'Banner and section titles of the home page.',
            'graphql_field_name' => 'homePageFields',
            'graphql_types' => ['Page'],
            'location' => [
                [
                    [
                        'param' => 'page_type',
                        'operator' => '==',
                        'value' => 'front_page',
                    ],
                ],
            ],
            'fields' => [
                buildField([
                    'key' => 'field_e4_home_eyebrow',
                    'label' => 'Banner Eyebrow',
                    'name' => 'eyebrow',
                    'type' => 'text',
                    'instructions' => 'Short line above the headline.',
                    'graphql_description' =>
                        'Short line above the home banner headline',
                ]),
                buildField([
                    'key' => 'field_e4_home_headline',
                    'label' => 'Banner Headline',
                    'name' => 'headline',
                    'type' => 'text',
                    'instructions' => 'Main heading of the home page.',
                    'graphql_description' => 'Main heading of the home page',
                ]),
                buildField([
                    'key' => 'field_e4_home_paragraph',
                    'label' => 'Banner Paragraph',
                    'name' => 'paragraph',
                    'type' => 'textarea',
                    'instructions' => 'Plain text under the headline. No HTML.',
                    'rows' => 4,
                    'new_lines' => '',
                    'graphql_description' =>
                        'Plain text paragraph under the home banner headline',
                ]),
                buildField([
                    'key' => 'field_e4_home_services_section_title',
                    'label' => 'Services Section Title',
                    'name' => 'servicesSectionTitle',
                    'type' => 'text',
                    'graphql_description' => 'Heading of the services section',
                ]),
                buildField([
                    'key' => 'field_e4_home_approach_section_title',
                    'label' => 'Approach Section Title',
                    'name' => 'approachSectionTitle',
                    'type' => 'text',
                    'graphql_description' => 'Heading of the approach section',
                ]),
            ],
        ]),
        buildFieldGroup([
            'key' => 'group_e4_service_fields',
            'title' => 'Service Fields',
            'description' => 'Fields of a service on the home page.',
            'graphql_field_name' => 'serviceFields',
            'graphql_types' => ['Service'],
            'location' => [
                [
                    [
                        'param' => 'post_type',
                        'operator' => '==',
                        'value' => 'service',
                    ],
                ],
            ],
            'fields' => [
                buildField([
                    'key' => 'field_e4_service_number_label',
                    'label' => 'Number Label',
                    'name' => 'numberLabel',
                    'type' => 'text',
                    'instructions' =>
                        'Shown above the title, for example: 01 — INTEGRATE',
                    'placeholder' => '01 — INTEGRATE',
                    'graphql_description' =>
                        'Label shown above the service title',
                ]),
                buildField([
                    'key' => 'field_e4_service_description',
                    'label' => 'Description',
                    'name' => 'description',
                    'type' => 'textarea',
                    'instructions' => 'Plain text. No HTML.',
                    'rows' => 4,
                    'new_lines' => '',
                    'graphql_description' =>
                        'Plain text description of the service',
                ]),
                buildField([
                    'key' => 'field_e4_service_chess_piece',
                    'label' => 'Chess Piece',
                    'name' => 'chessPiece',
                    'type' => 'select',
                    'instructions' => 'Icon shown on the service card.',
                    'choices' => [
                        'bishop' => 'Bishop',
                        'king' => 'King',
                        'knight' => 'Knight',
                        'pawn' => 'Pawn',
                        'queen' => 'Queen',
                        'rook' => 'Rook',
                    ],
                    'default_value' => false,
                    'return_format' => 'value',
                    'multiple' => 0,
                    'allow_null' => 0,
                    'ui' => 0,
                    'graphql_description' => 'Chess piece icon of the service',
                ]),
                buildField([
                    'key' => 'field_e4_service_order',
                    'label' => 'Service Order',
                    'name' => 'serviceOrder',
                    'type' => 'number',
                    'instructions' => 'Position in the list, starting at 1.',
                    'min' => 1,
                    'step' => 1,
                    'graphql_description' =>
                        'Ascending sort position of the service, from 1',
                ]),
                buildStatusField([
                    'key' => 'field_e4_service_status',
                    'label' => 'Service Status',
                    'name' => 'serviceStatus',
                    'instructions' =>
                        'Only published services are shown on the site.',
                    'graphql_description' => 'Display status of the service',
                ]),
            ],
        ]),
        buildFieldGroup([
            'key' => 'group_e4_approach_step_fields',
            'title' => 'Approach Step Fields',
            'description' => 'Fields of an approach step on the home page.',
            'graphql_field_name' => 'approachStepFields',
            'graphql_types' => ['ApproachStep'],
            'location' => [
                [
                    [
                        'param' => 'post_type',
                        'operator' => '==',
                        'value' => 'approach_step',
                    ],
                ],
            ],
            'fields' => [
                buildField([
                    'key' => 'field_e4_approach_step_number',
                    'label' => 'Step Number',
                    'name' => 'stepNumber',
                    'type' => 'number',
                    'instructions' =>
                        'Shown number and sort position, starting at 1.',
                    'min' => 1,
                    'step' => 1,
                    'graphql_description' =>
                        'Shown number and ascending sort position of the step',
                ]),
                buildField([
                    'key' => 'field_e4_approach_step_description',
                    'label' => 'Description',
                    'name' => 'description',
                    'type' => 'textarea',
                    'instructions' => 'Plain text. No HTML.',
                    'rows' => 3,
                    'new_lines' => '',
                    'graphql_description' =>
                        'Plain text description of the step',
                ]),
                buildStatusField([
                    'key' => 'field_e4_approach_step_status',
                    'label' => 'Approach Step Status',
                    'name' => 'approachStepStatus',
                    'instructions' =>
                        'Only published steps are shown on the site.',
                    'graphql_description' => 'Display status of the step',
                ]),
            ],
        ]),
    ];
}

// Registers the ACF field groups of the E4 content model as local groups
function registerFieldGroups(): void {
    foreach (getFieldGroupDefinitions() as $fieldGroup) {
        acf_add_local_field_group($fieldGroup);
    }
}

// Registers the post types before WordPress rebuilds its permalink rules
function flushRewriteRulesOnActivation(): void {
    registerPostTypes();
    flush_rewrite_rules();
}

// Asks the site to refresh its cached content after a content post changes
function sendRevalidationRequest(\WP_Post $post): void {
    if (!in_array($post->post_type, REVALIDATION_POST_TYPES, true)) return;
    if (wp_is_post_revision($post) || wp_is_post_autosave($post)) return;
    if ($post->post_status === 'auto-draft') return;
    if (!defined('E4_REVALIDATION_SECRET') || !E4_REVALIDATION_SECRET) return;

    wp_remote_post(REVALIDATION_URL, [
        'blocking' => false,
        'timeout' => 5,
        'headers' => ['x-revalidation-secret' => E4_REVALIDATION_SECRET],
    ]);
}

// Refreshes the site after a post and its fields are saved
function refreshSiteAfterPostSaved(int $postId, \WP_Post $post): void {
    sendRevalidationRequest($post);
}

// Refreshes the site after a post is moved to the trash or restored from it
function refreshSiteAfterPostStatusChanged(int $postId): void {
    $post = get_post($postId);

    if ($post instanceof \WP_Post) sendRevalidationRequest($post);
}

// Refreshes the site after a post is deleted for good
function refreshSiteAfterPostDeleted(int $postId, \WP_Post $post): void {
    sendRevalidationRequest($post);
}

add_action('init', __NAMESPACE__ . '\registerPostTypes');
add_action('acf/include_fields', __NAMESPACE__ . '\registerFieldGroups');
add_action(
    'wp_after_insert_post',
    __NAMESPACE__ . '\refreshSiteAfterPostSaved',
    10,
    2,
);
add_action(
    'trashed_post',
    __NAMESPACE__ . '\refreshSiteAfterPostStatusChanged',
);
add_action(
    'untrashed_post',
    __NAMESPACE__ . '\refreshSiteAfterPostStatusChanged',
);
add_action(
    'deleted_post',
    __NAMESPACE__ . '\refreshSiteAfterPostDeleted',
    10,
    2,
);
add_filter(
    'enter_title_here',
    __NAMESPACE__ . '\replaceTitlePlaceholder',
    10,
    2,
);
register_activation_hook(
    __FILE__,
    __NAMESPACE__ . '\flushRewriteRulesOnActivation',
);
