<?php
/**
 * Classe responsável pelo licenciamento AcroCRM via AcroLicense API.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class AcroCRM_License {

    private $api_url = 'https://acromidia.com/wp-json/acrolicense/v1';

    public function activate( $key ) {
        $domain = parse_url( home_url(), PHP_URL_HOST );
        $url    = $this->api_url . '/license/activate';

        $args = array(
            'timeout' => 20,
            'body'    => array(
                'license_key' => sanitize_text_field( $key ),
                'domain'      => $domain,
                'plugin'      => 'wp-acro-crm'
            ),
            'sslverify' => false, // Desativado para garantir compatibilidade em ambientes locais/restritos
        );

        error_log( "AcroCRM License: Tentando ativar em $url para o domínio $domain" );

        $response = wp_remote_post( $url, $args );

        if ( is_wp_error( $response ) ) {
            error_log( "AcroCRM License Error: " . $response->get_error_message() );
            return false;
        }

        $code = wp_remote_retrieve_response_code( $response );
        $body_content = wp_remote_retrieve_body( $response );
        
        error_log( "AcroCRM License Response (Code $code): " . $body_content );

        $body = json_decode( $body_content, true );

        if ( isset( $body['success'] ) && $body['success'] === true ) {
            update_option( 'acro_license_key', sanitize_text_field( $key ) );
            update_option( 'acro_license_status', 'active' );
            if ( isset($body['license_type']) ) {
                update_option( 'acro_license_type', sanitize_text_field( $body['license_type'] ) );
            }
            return true;
        }

        return false;
    }

    public function deactivate() {
        $key    = get_option( 'acro_license_key', '' );
        $domain = parse_url( home_url(), PHP_URL_HOST );

        wp_remote_post( $this->api_url . '/license/deactivate', array(
            'timeout' => 15,
            'body'    => array(
                'license_key' => $key,
                'domain'      => $domain,
                'plugin'      => 'wp-acro-crm'
            ),
            'sslverify' => true,
        ));

        delete_option( 'acro_license_key' );
        update_option( 'acro_license_status', 'inactive' );
        delete_option( 'acro_license_type' );
    }

    public function is_active() {
        return get_option( 'acro_license_status', 'inactive' ) === 'active';
    }

    public function get_license_key() {
        return get_option( 'acro_license_key', '' );
    }

    public function get_license_data() {
        return array(
            'active' => $this->is_active(),
            'key'    => $this->get_license_key(),
            'type'   => get_option( 'acro_license_type', '' ),
            'status' => get_option( 'acro_license_status', 'inactive' ),
        );
    }
}
