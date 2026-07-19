<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class AcroCRM_Admin {
    public function __construct() {
        add_action( 'init', array( $this, 'register_crm_rewrite_rules' ) );
        add_filter( 'query_vars', array( $this, 'register_crm_query_vars' ) );
        add_action( 'template_redirect', array( $this, 'handle_crm_route' ) );
        add_action( 'admin_init', array( $this, 'restrict_role_access' ) );
        add_action( 'admin_menu', array( $this, 'register_menus' ) );
        add_action( 'admin_menu', array( $this, 'cleanup_menus_for_roles' ), 999 );
        add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
        add_action( 'admin_head', array( $this, 'hide_wp_chrome_for_roles' ) );
        add_filter( 'admin_body_class', array( $this, 'add_theme_body_class' ) );
        add_action( 'pre_get_posts', array( $this, 'restrict_media_library' ) );
        add_filter( 'ajax_query_attachments_args', array( $this, 'restrict_media_library_ajax' ) );
        add_action( 'admin_bar_menu', array( $this, 'remove_edit_profile_link' ), 9999 );
        add_action( 'admin_enqueue_scripts', array( $this, 'global_admin_styles' ) );
        add_action( 'admin_footer', array( $this, 'make_menu_target_blank' ) );
    }

    public function register_crm_rewrite_rules() {
        add_rewrite_rule( '^painel/?$', 'index.php?acrocrm_app=1', 'top' );
        
        $rules = get_option( 'rewrite_rules' );
        if ( ! isset( $rules['^painel/?$'] ) ) {
            flush_rewrite_rules( false );
        }
    }

    public function register_crm_query_vars( $vars ) {
        $vars[] = 'acrocrm_app';
        return $vars;
    }

    public function handle_crm_route() {
        if ( get_query_var( 'acrocrm_app' ) !== '1' ) {
            return;
        }

        if ( ! is_user_logged_in() ) {
            wp_redirect( wp_login_url( home_url( '/painel' ) ) );
            exit;
        }

        if ( ! current_user_can( 'acrocrm_access' ) && ! current_user_can( 'manage_options' ) ) {
            wp_die( __( 'Você não tem permissão para acessar o AcroCRM.', 'wp-acro-crm' ), __( 'Acesso Negado', 'wp-acro-crm' ), array( 'response' => 403 ) );
        }

        // Definir a tela do admin para evitar avisos de propriedades em nulo no core do WP
        if ( ! class_exists( 'WP_Screen' ) ) {
            require_once ABSPATH . 'wp-admin/includes/class-wp-screen.php';
        }
        if ( ! function_exists( 'set_current_screen' ) ) {
            require_once ABSPATH . 'wp-admin/includes/screen.php';
        }
        set_current_screen( 'acrocrm-standalone' );

        $hook_suffix = 'acrocrm-standalone';
        $GLOBALS['hook_suffix'] = $hook_suffix;
        
        $this->enqueue_assets( $hook_suffix );

        ?>
        <!DOCTYPE html>
        <html <?php language_attributes(); ?> class="acro-standalone">
        <head>
            <meta charset="<?php bloginfo( 'charset' ); ?>">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>AcroCRM</title>
            <?php
            do_action( 'wp_enqueue_scripts' );
            do_action( 'wp_print_styles' );
            do_action( 'wp_print_head_scripts' );
            
            do_action( 'admin_enqueue_scripts', $hook_suffix );
            do_action( "admin_print_styles-{$hook_suffix}" );
            do_action( 'admin_print_styles' );
            do_action( "admin_print_scripts-{$hook_suffix}" );
            do_action( 'admin_print_scripts' );
            do_action( 'wp_head' );
            ?>
            <style>
                html, body {
                    margin: 0;
                    padding: 0;
                    width: 100%;
                    height: 100%;
                    overflow: hidden;
                }
            </style>
        </head>
        <body class="acro-standalone-body acro-theme-<?php echo esc_attr( get_option( 'acro_theme_mode', 'dark' ) ); ?>">
            <div id="acrocrm-react-root">
                <div style="min-height:100vh; display:flex; justify-content:center; align-items:center; background:#020617; color:#fff; font-family:'Plus Jakarta Sans', sans-serif;">
                    <h3>Iniciando AcroCRM...</h3>
                </div>
            </div>
            <?php
            do_action( 'wp_footer' );
            do_action( 'admin_print_footer_scripts' );
            do_action( "admin_print_footer_scripts-{$hook_suffix}" );
            ?>
        </body>
        </html>
        <?php
        exit;
    }

    /**
     * Injeta classe do tema (acro-dark / acro-light) no body do WP Admin
     */
    public function add_theme_body_class( $classes ) {
        $screen = get_current_screen();
        if ( $screen && strpos( $screen->id, 'acrocrm' ) !== false ) {
            $theme = get_option( 'acro_theme_mode', 'dark' );
            $classes .= ' acro-theme-' . sanitize_html_class( $theme );
        }
        return $classes;
    }

    public function restrict_role_access() {
        $user = wp_get_current_user();
        if ( ! $user ) return;

        $is_dev = in_array('acro_dev', (array) $user->roles);
        $is_manager = in_array('acro_manager', (array) $user->roles);

        if ( $is_dev || $is_manager ) {
            global $pagenow;
            
            // Ocultar todos os menus nativos
            remove_menu_page( 'index.php' ); 
            remove_menu_page( 'edit.php' ); 
            remove_menu_page( 'upload.php' ); 
            remove_menu_page( 'edit.php?post_type=page' ); 
            remove_menu_page( 'edit-comments.php' ); 
            remove_menu_page( 'themes.php' ); 
            remove_menu_page( 'plugins.php' ); 
            remove_menu_page( 'users.php' ); 
            remove_menu_page( 'tools.php' ); 
            remove_menu_page( 'options-general.php' ); 
            remove_menu_page( 'profile.php' ); 
            
            // Bloqueio Agressivo via URL
            $allowed_core_pages = array('admin.php', 'admin-ajax.php', 'async-upload.php', 'media-upload.php', 'admin-post.php');
            
            if ( ! in_array( $pagenow, $allowed_core_pages ) ) {
                wp_redirect( home_url( '/painel' ) );
                exit;
            }
            
            // Validações Específicas de Tela
            if ( $pagenow === 'admin.php' ) {
                $page = isset($_GET['page']) ? sanitize_text_field($_GET['page']) : '';
                if ( strpos($page, 'acrocrm') === false ) {
                    wp_redirect( home_url( '/painel' ) );
                    exit;
                }
            }
        }
    }

    private function can_user_access($module) {
        $user = wp_get_current_user();
        if ( in_array('administrator', (array) $user->roles) ) return 'manage_options';

        $saved_perms = get_option( 'acro_user_permissions', array() );
        
        $role_key = '';
        if ( in_array('acro_manager', (array) $user->roles) ) $role_key = 'acro_manager';
        if ( in_array('acro_dev', (array) $user->roles) ) $role_key = 'acro_dev';

        if ( $role_key && isset($saved_perms[$role_key]['access'][$module]) ) {
            return $saved_perms[$role_key]['access'][$module] ? 'acrocrm_access' : 'do_not_allow';
        }

        // Defaults
        $defaults = array(
            'acro_manager' => array('kanban' => true, 'clients' => true, 'reports' => true, 'settings' => true),
            'acro_dev'     => array('kanban' => true, 'clients' => true, 'reports' => false)
        );

        if ( $role_key && isset($defaults[$role_key][$module]) ) {
            return $defaults[$role_key][$module] ? 'acrocrm_access' : 'do_not_allow';
        }

        return ( $module === 'dashboard' ) ? 'acrocrm_access' : 'manage_options';
    }

    public function register_menus() {
        $hooks = array();

        $hooks[] = add_menu_page(
            'AcroCRM',
            'AcroCRM',
            'acrocrm_access',
            'acrocrm-dashboard',
            array( $this, 'render_react_app_container' ),
            'dashicons-laptop',
            3
        );
        $hooks[] = add_submenu_page(
            'acrocrm-dashboard',
            'Dashboard',
            'Dashboard',
            $this->can_user_access('dashboard'),
            'acrocrm-dashboard',
            array( $this, 'render_react_app_container' )
        );
        $hooks[] = add_submenu_page(
            'acrocrm-dashboard',
            'Kanban',
            'CRM Kanban',
            $this->can_user_access('kanban'),
            'acrocrm-kanban',
            array( $this, 'render_react_app_container' )
        );
        $hooks[] = add_submenu_page(
            'acrocrm-dashboard',
            'Clientes',
            'Base de Clientes',
            $this->can_user_access('clients'),
            'acrocrm-clients',
            array( $this, 'render_react_app_container' )
        );
        $hooks[] = add_submenu_page(
            'acrocrm-dashboard',
            'Relatórios',
            'Relatórios',
            $this->can_user_access('reports'),
            'acrocrm-reports',
            array( $this, 'render_react_app_container' )
        );
        $hooks[] = add_submenu_page(
            'acrocrm-dashboard',
            'Configurações',
            'Configurações',
            $this->can_user_access('settings'),
            'acrocrm-settings',
            array( $this, 'render_react_app_container' )
        );
        $hooks[] = add_submenu_page(
            'acrocrm-dashboard',
            'Licença',
            'Licença',
            $this->can_user_access('license'),
            'acrocrm-license',
            array( $this, 'render_react_app_container' )
        );

        foreach ( $hooks as $hook ) {
            add_action( "load-{$hook}", array( $this, 'render_standalone_app' ) );
        }
    }

    public function render_standalone_app() {
        $hook_suffix = $GLOBALS['hook_suffix'];
        ?>
        <!DOCTYPE html>
        <html <?php language_attributes(); ?> class="acro-standalone">
        <head>
            <meta charset="<?php bloginfo( 'charset' ); ?>">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title><?php echo esc_html( get_admin_page_title() ) . ' - AcroCRM'; ?></title>
            <?php
            // Enqueue all resources and print scripts/styles
            do_action( 'admin_enqueue_scripts', $hook_suffix );
            do_action( "admin_print_styles-{$hook_suffix}" );
            do_action( 'admin_print_styles' );
            do_action( "admin_print_scripts-{$hook_suffix}" );
            do_action( 'admin_print_scripts' );
            do_action( 'admin_head' );
            ?>
            <style>
                html, body {
                    margin: 0;
                    padding: 0;
                    width: 100%;
                    height: 100%;
                    overflow: hidden;
                }
            </style>
        </head>
        <body class="acro-standalone-body acro-theme-<?php echo esc_attr( get_option( 'acro_theme_mode', 'dark' ) ); ?>">
            <div id="acrocrm-react-root">
                <div style="min-height:100vh; display:flex; justify-content:center; align-items:center; background:#020617; color:#fff; font-family:'Plus Jakarta Sans', sans-serif;">
                    <h3>Iniciando AcroCRM...</h3>
                </div>
            </div>
            <?php
            do_action( 'admin_print_footer_scripts' );
            do_action( "admin_print_footer_scripts-{$hook_suffix}" );
            do_action( 'admin_footer' );
            ?>
        </body>
        </html>
        <?php
        exit;
    }

    public function enqueue_assets($hook) {
        if( strpos($hook, 'acrocrm') !== false ) {
            // Remove WP Native Command Palette to avoid Ctrl+K conflict
            wp_dequeue_script('wp-commands');
            wp_dequeue_style('wp-commands');
            
            wp_enqueue_script(
                'acrocrm-app-js',
                ACROCRM_PLUGIN_URL . 'assets/build/acrocrm-app.js',
                array(),
                ACROCRM_VERSION,
                true
            );
            
            $license_manager = new AcroCRM_License();
            $current_user = wp_get_current_user();
            $user_role = !empty($current_user->roles) ? reset($current_user->roles) : 'subscriber';
            
            wp_localize_script('acrocrm-app-js', 'AcroCRMData', array(
                'rootUrl'  => esc_url_raw( rest_url() ),
                'apiUrl'   => esc_url_raw( rest_url( 'acrocrm/v1' ) ),
                'nonce'    => wp_create_nonce( 'wp_rest' ),
                'license'  => $license_manager->get_license_data(),
                'theme'    => get_option('acro_theme_mode', 'dark'),
                'whitelabel_logo' => get_option('acro_whitelabel_logo', ''),
                'userRole' => $user_role,
                'userName' => $current_user->display_name,
                'userEmail'=> $current_user->user_email,
                'userAvatar'=> get_avatar_url($current_user->ID),
                'userId' => $current_user->ID,
                'logoutUrl' => wp_logout_url( home_url( '/painel' ) ),
                'allowedModules' => array(
                    'dashboard' => current_user_can( $this->can_user_access('dashboard') ),
                    'kanban'    => current_user_can( $this->can_user_access('kanban') ),
                    'clients'   => current_user_can( $this->can_user_access('clients') ),
                    'reports'   => current_user_can( $this->can_user_access('reports') ),
                    'settings'  => current_user_can( $this->can_user_access('settings') ),
                    'license'   => current_user_can( $this->can_user_access('license') ),
                ),
                'settings'  => array(
                    'project_types' => get_option( 'acro_project_types', array('SaaS / Web App', 'Mobile App', 'E-commerce', 'API / Backend', 'Landing Page', 'Consultoria') ),
                    'wpp_templates' => get_option( 'acro_wpp_templates', array() )
                )
            ));
            
            wp_enqueue_style(
                'acrocrm-app-css',
                ACROCRM_PLUGIN_URL . 'assets/build/acrocrm-app.css',
                array(),
                ACROCRM_VERSION
            );
        }
    }

    public function render_react_app_container() {
        echo '<div id="acrocrm-react-root" style="min-height:90vh; display:flex; justify-content:center; align-items:center;">
                <h3>Iniciando AcroCRM...</h3>
              </div>';
    }

    /**
     * Limpeza nuclear de menus para manter apenas o AcroCRM visível.
     */
    public function cleanup_menus_for_roles() {
        $user = wp_get_current_user();
        if ( ! $user ) return;

        $is_dev = in_array('acro_dev', (array) $user->roles);
        $is_manager = in_array('acro_manager', (array) $user->roles);

        if ( $is_dev || $is_manager ) {
            global $menu;
            foreach ( $menu as $key => $item ) {
                if ( isset($item[2]) && strpos($item[2], 'acrocrm') === false ) {
                    unset($menu[$key]);
                }
            }
        }
    }

    /**
     * Oculta elementos do Chrome do WordPress para experiência SaaS imersiva.
     */
    public function hide_wp_chrome_for_roles() {
        $user = wp_get_current_user();
        if ( ! $user ) return;

        $is_dev = in_array('acro_dev', (array) $user->roles);
        $is_manager = in_array('acro_manager', (array) $user->roles);

        if ( $is_dev || $is_manager ) {
            echo '<style>
                #wp-admin-bar-wp-logo, 
                #wp-admin-bar-site-name, 
                #wp-admin-bar-updates, 
                #wp-admin-bar-comments, 
                #wp-admin-bar-new-content,
                #wp-admin-bar-search,
                #wp-admin-bar-edit-profile,
                #collapse-button,
                .update-plugins, 
                .plugin-update-tr,
                #adminmenu div.separator { display: none !important; }
                
                #wpadminbar { background: #020617 !important; border-bottom: 1px solid rgba(255,255,255,0.05); }
                #adminmenu, #adminmenu .wp-submenu, #adminmenuback, #adminmenuwrap { background-color: #020617 !important; }
            </style>';
        }
    }

    public function restrict_media_library( $query ) {
        if ( ! is_admin() || ! $query->is_main_query() || ( defined( 'DOING_AJAX' ) && DOING_AJAX ) ) {
            return;
        }

        if ( $query->get( 'post_type' ) !== 'attachment' ) {
            return;
        }

        if ( ! current_user_can( 'manage_options' ) ) {
            $user = wp_get_current_user();
            if ( in_array('acro_dev', (array) $user->roles) || in_array('acro_manager', (array) $user->roles) ) {
                $query->set( 'author', $user->ID );
            }
        }
    }

    public function restrict_media_library_ajax( $query ) {
        if ( ! current_user_can( 'manage_options' ) ) {
            $user = wp_get_current_user();
            if ( in_array('acro_dev', (array) $user->roles) || in_array('acro_manager', (array) $user->roles) ) {
                $query['author'] = $user->ID;
            }
        }
        return $query;
    }

    public function remove_edit_profile_link( $wp_admin_bar ) {
        $wp_admin_bar->remove_node( 'edit-profile' );
        $wp_admin_bar->remove_node( 'user-info' );
    }

    public function global_admin_styles() {
        $css = "
            #wp-admin-bar-edit-profile, 
            #wp-admin-bar-user-info,
            #wp-admin-bar-my-account #wp-admin-bar-edit-profile,
            #wpadminbar #wp-admin-bar-user-actions li#wp-admin-bar-edit-profile,
            #wpadminbar a[href*='profile.php'] { 
                display: none !important; 
                visibility: hidden !important; 
            }
        ";
        wp_add_inline_style( 'admin-bar', $css );
    }

    public function make_menu_target_blank() {
        ?>
        <script type="text/javascript">
            document.addEventListener('DOMContentLoaded', function() {
                var menuLinks = document.querySelectorAll('a[href*="page=acrocrm-"]');
                menuLinks.forEach(function(link) {
                    link.setAttribute('target', '_blank');
                });
            });
        </script>
        <?php
    }
}
