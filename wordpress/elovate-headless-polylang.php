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

    register_rest_route('elovate/v1', '/contact', [
        'methods' => 'POST',
        'callback' => 'elovate_handle_contact_submission',
        'permission_callback' => '__return_true',
    ]);
});

function elovate_handle_contact_submission($request) {
    $params = $request->get_json_params();
    $encoded_params = is_array($params) ? wp_json_encode($params) : false;
    if (!is_string($encoded_params) || strlen($encoded_params) > 16000) {
        return new WP_Error('invalid_request', 'Invalid contact request.', ['status' => 400]);
    }

    $origin = $request->get_header('origin');
    $allowed_origins = apply_filters('elovate_contact_allowed_origins', [
        'https://elovate-immobilien.de',
        'https://www.elovate-immobilien.de',
        'http://localhost:3000',
    ]);
    if ($origin && !in_array(rtrim($origin, '/'), $allowed_origins, true)) {
        return new WP_Error('invalid_origin', 'Origin is not allowed.', ['status' => 403]);
    }

    if (!empty($params['website'])) {
        return new WP_Error('spam_detected', 'The submission was rejected.', ['status' => 400]);
    }

    $form_type = isset($params['formType']) ? sanitize_key($params['formType']) : '';
    if (!in_array($form_type, ['contact', 'proposal'], true)) {
        return new WP_Error('invalid_form_type', 'Invalid form type.', ['status' => 400]);
    }

    $email = isset($params['email']) ? sanitize_email($params['email']) : '';
    if (!$email || !is_email($email)) {
        return new WP_Error('invalid_email', 'A valid email address is required.', ['status' => 400]);
    }

    $allowed_fields = [
        'name' => 'text',
        'firstName' => 'text',
        'familyName' => 'text',
        'countryCode' => 'text',
        'phoneNumber' => 'text',
        'profile' => 'text',
        'street' => 'text',
        'houseNumber' => 'text',
        'city' => 'text',
        'postalCode' => 'text',
        'question' => 'text',
        'propertyType' => 'text',
        'apartments' => 'text',
        'commercialUnits' => 'text',
        'parkingSpaces' => 'text',
        'gardens' => 'text',
        'heritageProtected' => 'text',
        'expectedStartDate' => 'text',
        'concerns' => 'textarea',
        'message' => 'textarea',
        'contactConsent' => 'text',
    ];
    $fields = ['email' => $email];

    foreach ($allowed_fields as $key => $type) {
        if (!isset($params[$key]) || !is_string($params[$key])) {
            continue;
        }
        $value = $type === 'textarea'
            ? sanitize_textarea_field($params[$key])
            : sanitize_text_field($params[$key]);
        $limit = $type === 'textarea' ? 5000 : 300;
        if (function_exists('mb_substr')) {
            $value = mb_substr($value, 0, $limit);
        } else {
            $value = substr($value, 0, $limit);
        }
        $fields[$key] = $value;
    }

    if ($form_type === 'contact' && (empty($fields['name']) || empty($fields['message']))) {
        return new WP_Error('missing_required_fields', 'Name and message are required.', ['status' => 400]);
    }
    if (
        $form_type === 'proposal' &&
        (
            empty($fields['firstName']) ||
            empty($fields['familyName']) ||
            empty($fields['profile']) ||
            empty($fields['street']) ||
            empty($fields['houseNumber']) ||
            empty($fields['city']) ||
            empty($fields['postalCode']) ||
            empty($fields['question']) ||
            empty($fields['propertyType']) ||
            !in_array($fields['heritageProtected'] ?? '', ['yes', 'no'], true) ||
            ($fields['contactConsent'] ?? '') !== 'yes'
        )
    ) {
        return new WP_Error('missing_required_fields', 'Required proposal fields are missing.', ['status' => 400]);
    }

    $client_ip = $request->get_header('x-elovate-client-ip');
    if (!$client_ip || !filter_var($client_ip, FILTER_VALIDATE_IP)) {
        $client_ip = isset($_SERVER['REMOTE_ADDR'])
            ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR']))
            : 'unknown';
    }
    $rate_limit_key = 'elovate_contact_' . hash_hmac('sha256', $client_ip, wp_salt('auth'));
    $submission_count = (int) get_transient($rate_limit_key);
    if ($submission_count >= 5) {
        return new WP_Error('rate_limit_exceeded', 'Please try again later.', ['status' => 429]);
    }
    set_transient($rate_limit_key, $submission_count + 1, 10 * MINUTE_IN_SECONDS);

    $name = $form_type === 'contact'
        ? $fields['name']
        : trim(($fields['firstName'] ?? '') . ' ' . ($fields['familyName'] ?? ''));
    $subject = $form_type === 'contact'
        ? 'Elovate website contact request'
        : 'Elovate website proposal request';
    $labels = [
        'name' => 'Name',
        'firstName' => 'First name',
        'familyName' => 'Family name',
        'countryCode' => 'Country code',
        'phoneNumber' => 'Phone number',
        'profile' => 'I am',
        'street' => 'Street',
        'houseNumber' => 'House number',
        'city' => 'City',
        'postalCode' => 'Postal code',
        'question' => 'Enquiry about',
        'propertyType' => 'Property type',
        'apartments' => 'Apartments',
        'commercialUnits' => 'Commercial units',
        'parkingSpaces' => 'Parking spaces',
        'gardens' => 'Gardens',
        'heritageProtected' => 'Heritage protected',
        'expectedStartDate' => 'Expected start date',
        'concerns' => 'Additional information',
        'message' => 'Message',
    ];
    $body_lines = [];
    foreach ($labels as $key => $label) {
        if (!empty($fields[$key])) {
            $body_lines[] = $label . ":\n" . $fields[$key];
        }
    }
    $body_lines[] = "Email:\n" . $email;
    $headers = [
        'Content-Type: text/plain; charset=UTF-8',
        'Reply-To: ' . sanitize_text_field($name) . ' <' . $email . '>',
    ];

    if (!wp_mail('info@elovate-immobilien.de', $subject, implode("\n\n", $body_lines), $headers)) {
        error_log('[Elovate contact] WordPress mail delivery failed.');
        return new WP_Error('email_delivery_failed', 'The message could not be sent.', ['status' => 500]);
    }

    return new WP_REST_Response(['status' => 'mail_sent'], 200);
}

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
