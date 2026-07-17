<?php
/**
 * Widget de WhatsApp no Front-end para AcroCRM.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

class AcroCRM_Widget {
    public function __construct() {
        add_action( 'wp_footer', array( $this, 'render_widget' ) );
    }

    public function render_widget() {
        // Do not render if we are inside the CRM panel
        if ( get_query_var( 'acrocrm_app' ) ) return;
        
        if ( get_option( 'acro_wpp_active', '0' ) !== '1' ) return;
        $phone = get_option( 'acro_wpp_phone', '' );
        if ( empty( $phone ) ) return;

        $cta = get_option( 'acro_wpp_cta', 'Fale com um Especialista' );
        $msg = get_option( 'acro_wpp_msg', 'Olá, gostaria de mais informações sobre seus serviços:' );
        $clean_phone = preg_replace( '/\D/', '', $phone );
        if ( strpos( $clean_phone, '55' ) !== 0 ) $clean_phone = '55' . $clean_phone;
        $wa_link = "https://api.whatsapp.com/send/?phone={$clean_phone}&text=" . rawurlencode( $msg );
        ?>
        <style>#acro-wpp-widget{position:fixed;bottom:30px;right:30px;z-index:999999;display:flex;align-items:center;gap:12px;text-decoration:none;transition:all .4s cubic-bezier(.175,.885,.32,1.275);font-family:'Plus Jakarta Sans',sans-serif}#acro-wpp-widget:hover{transform:scale(1.05) translateY(-5px)}.acro-wpp-label{background:#fff;color:#27272a;padding:10px 20px;border-radius:16px;font-weight:700;font-size:14px;box-shadow:0 10px 25px rgba(0,0,0,.1);border:1px solid rgba(0,0,0,.05);white-space:nowrap;opacity:0;transform:translateX(10px);transition:all .3s ease}#acro-wpp-widget:hover .acro-wpp-label{opacity:1;transform:translateX(0)}.acro-wpp-icon{width:60px;height:60px;background:#25d366;border-radius:20px;display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 15px 35px rgba(37,211,102,.3);position:relative}.acro-wpp-icon::after{content:'';position:absolute;inset:-4px;border:2px solid #25d366;border-radius:24px;opacity:.3;animation:acro-pulse 2s infinite}@keyframes acro-pulse{0%{transform:scale(1);opacity:.5}100%{transform:scale(1.3);opacity:0}}@media(max-width:768px){.acro-wpp-label{display:none}#acro-wpp-widget{bottom:20px;right:20px}}</style>
        <a href="<?php echo esc_url($wa_link); ?>" target="_blank" id="acro-wpp-widget">
            <span class="acro-wpp-label"><?php echo esc_html($cta); ?></span>
            <div class="acro-wpp-icon"><svg width="32" height="32" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884"/></svg></div>
        </a>
        <script>(function(){document.addEventListener('DOMContentLoaded',function(){var w=document.getElementById('acro-wpp-widget');if(!w)return;w.addEventListener('click',function(){var u=acro_vars.ajax_url+'?action=acrocrm_pixel&security='+acro_vars.nonce+'&pixel=1&message='+encodeURIComponent('<?php echo esc_js($msg);?>');var t=new Image();t.src=u;});});})();</script>
        <?php
    }
}
