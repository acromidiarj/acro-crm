<?php
/**
 * Classe responsável por registrar os CPTs de Profissionais e Serviços do AcroCRM.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class AcroCRM_CPT {
    public function __construct() {
        add_action('init', array($this, 'register_post_types'));
    }

    public function register_post_types() {
        // CPT: Profissionais / Prestadores
        register_post_type('acro_pro', array(
            'labels' => array(
                'name' => 'Profissionais',
                'singular_name' => 'Profissional',
                'add_new' => 'Adicionar Profissional',
                'add_new_item' => 'Adicionar Novo Profissional',
                'edit_item' => 'Editar Profissional',
                'new_item' => 'Novo Profissional',
                'view_item' => 'Visualizar Profissional',
                'search_items' => 'Buscar Profissionais',
                'not_found' => 'Nenhum profissional encontrado',
            ),
            'public' => false,
            'show_ui' => true,
            'show_in_menu' => false, // Gerido via React SPA
            'supports' => array('title'),
            'has_archive' => false,
            'rewrite' => false,
        ));

        // CPT: Catálogo de Serviços
        register_post_type('acro_service', array(
            'labels' => array(
                'name' => 'Serviços',
                'singular_name' => 'Serviço',
                'add_new' => 'Adicionar Serviço',
                'add_new_item' => 'Adicionar Novo Serviço',
                'edit_item' => 'Editar Serviço',
                'new_item' => 'Novo Serviço',
                'view_item' => 'Visualizar Serviço',
                'search_items' => 'Buscar Serviços',
                'not_found' => 'Nenhum serviço encontrado',
            ),
            'public' => false,
            'show_ui' => true,
            'show_in_menu' => false,
            'supports' => array('title'),
            'has_archive' => false,
            'rewrite' => false,
        ));
    }
}
