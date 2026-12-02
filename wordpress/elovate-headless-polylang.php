<?php
/**
 * Plugin Name: Elovate Headless Polylang & ACF REST Bridge
 * Description: Exposes Polylang language, translations, and ?lang= filtering on WordPress REST API (/wp/v2/posts and /wp/v2/pages) for the Next.js frontend.
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('rest_api_init', function () {
    $post_types = ['post', 'page'];

    foreach ($post_types as $post_type) {
        register_rest_field($post_type, 'lang', [
            'get_callback' => function ($object) {
                if (function_exists('pll_get_post_language')) {
                    $lang = pll_get_post_language((int) $object['id'], 'slug');
                    return $lang ?: null;
                }
                return null;
            },
            'schema' => [
                'description' => 'Polylang language slug',
                'type' => ['string', 'null'],
            ],
        ]);

        register_rest_field($post_type, 'translations', [
            'get_callback' => function ($object) {
                if (!function_exists('pll_get_post_translations')) {
                    return new stdClass();
                }
                $translations = pll_get_post_translations((int) $object['id']);
                $result = [];
                foreach ($translations as $lang_code => $post_id) {
                    $post = get_post((int) $post_id);
                    if ($post && $post->post_status === 'publish') {
                        $result[$lang_code] = [
                            'id' => (int) $post_id,
                            'slug' => $post->post_name,
                        ];
                    }
                }
                return $result;
            },
            'schema' => [
                'description' => 'Polylang post translations map',
                'type' => 'object',
            ],
        ]);
    }
});

/**
 * Enable ?lang=en or ?lang=de query filtering on REST API post/page endpoints in Polylang Free.
 */
add_filter('rest_post_query', 'elovate_rest_polylang_lang_filter', 10, 2);
add_filter('rest_page_query', 'elovate_rest_polylang_lang_filter', 10, 2);

function elovate_rest_polylang_lang_filter($args, $request) {
    if (!function_exists('pll_languages_list')) {
        return $args;
    }

    $lang = $request->get_param('lang');
    if ($lang && is_string($lang)) {
        $args['lang'] = sanitize_key($lang);
    }

    return $args;
}

/**
 * Prevent Polylang from hiding all GraphQL posts/pages when WPGraphQL Polylang addon is not installed.
 */
add_filter('graphql_post_object_connection_query_args', function ($query_args) {
    if (!isset($query_args['lang'])) {
        $query_args['lang'] = '';
    }
    return $query_args;
});
