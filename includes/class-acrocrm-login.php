<?php
/**
 * Custom WordPress Login Page for AcroCRM
 */
if (!defined('ABSPATH')) { exit; }

class AcroCRM_Login {
    public function __construct() {
        add_action('login_enqueue_scripts', array($this, 'custom_login_css'));
        add_filter('login_headerurl', array($this, 'custom_login_url'));
        add_filter('login_headertext', array($this, 'custom_login_title'));
    }

    public function custom_login_url() { return home_url(); }
    public function custom_login_title() { return get_bloginfo('name'); }

    public function custom_login_css() {
        $logo_url = get_option('acro_whitelabel_logo', '');
        $theme_mode = get_option('acro_theme_mode', 'dark');
        
        if ($theme_mode === 'light') {
            $bg = '#f1f5f9'; $form_bg = '#ffffff'; $form_border = '#e2e8f0';
            $form_shadow = '0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'; $text = '#1e293b'; $label = '#475569';
            $input_bg = '#f8fafc'; $input_border = '#cbd5e1';
            $input_focus = '#ffffff'; $input_text = '#0f172a'; $link = '#64748b'; $link_hover = '#4f46e5';
            $pulse = '0.05'; $cb_bg = '#ffffff'; $cb_border = '#cbd5e1';
            $svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%234f46e5"><path d="M12 2L2 22h20L12 2zm0 4.5l6.5 13h-13L12 6.5z"/></svg>';
        } else {
            $bg = '#0f172a'; $form_bg = 'rgba(30,41,59,0.6)'; $form_border = 'rgba(255,255,255,0.08)';
            $form_shadow = '0 30px 60px -15px rgba(0,0,0,0.6),inset 0 1px 0 rgba(255,255,255,0.1)';
            $text = '#f8fafc'; $label = '#94a3b8'; $input_bg = 'rgba(15,23,42,0.6)';
            $input_border = 'rgba(255,255,255,0.1)'; $input_focus = 'rgba(15,23,42,0.9)';
            $input_text = '#f8fafc'; $link = '#64748b'; $link_hover = '#a5b4fc'; $pulse = '0.25';
            $cb_bg = 'rgba(15,23,42,0.6)'; $cb_border = 'rgba(255,255,255,0.2)';
            $svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%236366f1"><path d="M12 2L2 22h20L12 2zm0 4.5l6.5 13h-13L12 6.5z"/></svg>';
        }
        ?>
        <style type="text/css">
            @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');
            html, body.login { height:100vh; margin:0; padding:0; font-family:'Plus Jakarta Sans',sans-serif; background-color:<?php echo $bg; ?> !important; overflow:hidden; display:flex; align-items:center; justify-content:center; }
            body.login::before, body.login::after { content:''; position:absolute; border-radius:50%; filter:blur(100px); z-index:0; animation:pulse 10s infinite alternate; pointer-events:none; }
            body.login::before { width:600px; height:600px; background:rgba(79,70,229,<?php echo $pulse; ?>); top:-100px; left:-100px; }
            body.login::after { width:500px; height:500px; background:rgba(16,185,129,<?php echo $pulse; ?>); bottom:-100px; right:-100px; animation-delay:-5s; }
            @keyframes pulse { 0%{transform:scale(1) translate(0,0);} 100%{transform:scale(1.1) translate(50px,50px);} }
            #login { width:100%; max-width:440px; padding:0 20px; margin:0 auto; position:relative; z-index:10; }
            .login h1 { margin-bottom:30px; }
            .login h1 a {
                <?php if($logo_url): ?>background-image:url('<?php echo esc_url($logo_url); ?>') !important; background-size:contain !important; height:80px !important; width:100% !important;
                <?php else: ?>background-image:url('data:image/svg+xml;utf8,<?php echo urlencode($svg); ?>') !important; background-size:60px !important; height:80px !important; width:100% !important;
                <?php endif; ?>
                background-position:center !important; display:block; margin:0 auto; transition:transform .3s ease; <?php if($theme_mode === 'dark') echo 'filter: brightness(0) invert(1) !important;'; ?>
            }
            .login h1 a:hover { transform:scale(1.05); }
            .login form { background:<?php echo $form_bg; ?> !important; backdrop-filter:blur(24px) !important; -webkit-backdrop-filter:blur(24px) !important; border:1px solid <?php echo $form_border; ?> !important; border-radius:32px !important; box-shadow:<?php echo $form_shadow ?? '0 25px 50px -12px rgba(0,0,0,0.15)'; ?> !important; padding:48px 40px !important; margin-top:0 !important; }
            .login label { font-family:'Plus Jakarta Sans',sans-serif !important; font-weight:700 !important; color:<?php echo $label; ?> !important; font-size:11px !important; text-transform:uppercase !important; letter-spacing:.15em !important; margin-bottom:12px !important; display:block !important; }
            .login input[type="text"], .login input[type="password"] { background-color:<?php echo $input_bg; ?> !important; border:1px solid <?php echo $input_border; ?> !important; border-radius:16px !important; color:<?php echo $input_text; ?> !important; font-family:'Plus Jakarta Sans',sans-serif !important; font-size:15px !important; font-weight:500 !important; padding:16px 20px !important; width:100% !important; transition:all .3s ease !important; box-shadow:none !important; }
            .login input[type="text"]:focus, .login input[type="password"]:focus { background-color:<?php echo $input_focus; ?> !important; border-color:#6366f1 !important; box-shadow:0 0 0 4px rgba(99,102,241,.15) !important; outline:none !important; }
            .login .wp-pwd button.button { color:<?php echo $label; ?> !important; margin-top:5px !important; padding-right:15px !important; }
            .login .wp-pwd button.button:hover { color:#818cf8 !important; }
            .login .submit { margin-top:30px !important; padding:0 !important; }
            .login .button.button-large, .wp-core-ui .button-primary { background:linear-gradient(135deg,#4f46e5 0%,#6366f1 100%) !important; border:none !important; border-radius:16px !important; color:#fff !important; font-family:'Plus Jakarta Sans',sans-serif !important; font-weight:800 !important; font-size:14px !important; text-transform:uppercase !important; letter-spacing:.1em !important; padding:16px 24px !important; width:100% !important; height:auto !important; text-shadow:none !important; box-shadow:0 10px 20px -5px rgba(79,70,229,.4) !important; transition:all .3s cubic-bezier(.4,0,.2,1) !important; cursor:pointer !important; display:flex !important; justify-content:center !important; align-items:center !important; }
            .login .button.button-large:hover, .wp-core-ui .button-primary:hover { background:linear-gradient(135deg,#4338ca 0%,#4f46e5 100%) !important; transform:translateY(-2px) !important; box-shadow:0 15px 25px -5px rgba(79,70,229,.5) !important; }
            .login .button.button-large:active, .wp-core-ui .button-primary:active { transform:translateY(1px) !important; }
            .login .forgetmenot { margin-top:15px !important; margin-bottom:0 !important; display:flex; align-items:center; }
            .login .forgetmenot label { text-transform:none !important; letter-spacing:0 !important; font-size:13px !important; font-weight:400 !important; color:<?php echo $label; ?> !important; display:flex !important; align-items:center !important; margin-bottom:0 !important; cursor:pointer; }
            .login input[type="checkbox"] { appearance:none !important; background-color:<?php echo $cb_bg; ?> !important; border:1px solid <?php echo $cb_border; ?> !important; border-radius:6px !important; width:18px !important; height:18px !important; margin-right:10px !important; position:relative; cursor:pointer; transition:all .2s ease; box-shadow:none !important; }
            .login input[type="checkbox"]:checked { background-color:#6366f1 !important; border-color:#6366f1 !important; }
            .login input[type="checkbox"]:checked::before { content:'' !important; position:absolute; top:3px; left:6px; width:4px; height:8px; border:solid white; border-width:0 2px 2px 0; transform:rotate(45deg); margin:0 !important; }
            
            /* Add custom login button text via JS */
            .wp-core-ui .button-primary { font-size: 0 !important; }
            .wp-core-ui .button-primary::before { content: 'Entrar no Sistema'; font-size: 14px !important; }

            #backtoblog, #nav { text-align:center !important; padding:0 !important; margin-top:24px !important; }
            .login #backtoblog a, .login #nav a { color:<?php echo $link; ?> !important; font-family:'Plus Jakarta Sans',sans-serif !important; font-weight:500 !important; font-size:13px !important; transition:color .3s ease !important; text-decoration:none !important; text-shadow:none !important; }
            .login #backtoblog a:hover, .login #nav a:hover { color:#4f46e5 !important; }
            .login .message, .login .success, .login .info { background:rgba(16,185,129,.1) !important; border:1px solid rgba(16,185,129,.2) !important; border-left:none !important; border-radius:16px !important; color:#34d399 !important; font-family:'Plus Jakarta Sans',sans-serif !important; font-weight:500 !important; padding:16px 20px !important; margin-bottom:24px !important; text-align:center !important; box-shadow:none !important; }
            #login_error { background:rgba(244,63,94,.1) !important; border:1px solid rgba(244,63,94,.2) !important; border-left:none !important; border-radius:16px !important; color:#fb7185 !important; font-family:'Plus Jakarta Sans',sans-serif !important; font-weight:500 !important; padding:16px 20px !important; margin-bottom:24px !important; text-align:center !important; box-shadow:none !important; }
            .language-switcher { display:none !important; }
            .login .privacy-policy-page-link { display:none !important; }
        </style>
        <?php
    }
}

new AcroCRM_Login();
