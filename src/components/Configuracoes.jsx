import React, { useState, useEffect } from 'react';
import { UserCheck, ClipboardCheck } from 'lucide-react';
import { CurrencyInput } from './CurrencyInput';

const WP_INPUT_RESET = { boxShadow: 'none', background: 'transparent', outline: 'none', border: 'none' };
const INPUT_CONTAINER = "w-full flex items-center bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-[22px] focus-within:border-indigo-500/50 focus-within:bg-white dark:focus-within:bg-slate-900 transition-all";
const INPUT_INNER = "w-full p-4 bg-transparent dark:text-white outline-none font-semibold text-[14px]";

const Icons = {
    whatsapp: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>,
    branding: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>,
    security: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
    projects: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>,
    team: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
    light: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" /></svg>,
    dark: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>,
    manager: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2-2v10a2 2 0 002 2z" /></svg>,
    developer: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>,
    edit: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 00-2 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>,
    chat: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
};

export const Configuracoes = () => {
    const [activeTab, setActiveTab] = useState('whatsapp');
    const [settings, setSettings] = useState({
        wpp_active: false,
        wpp_phone: '',
        wpp_cta: 'Fale com a Equipe',
        wpp_msg: 'Olá, gostaria de um orçamento para meu projeto:',
        wpp_templates: [],
        whitelabel_logo: '',
        theme_mode: 'dark',
        project_types: ['SaaS / Web App', 'Mobile App', 'E-commerce', 'API / Backend', 'Landing Page', 'Consultoria'],
        permissions: {
            acro_manager: { label: 'Gerente', access: { kanban: true, clients: true, reports: true, settings: true } },
            acro_dev: { label: 'Consultor', access: { kanban: true, clients: true, reports: false, settings: false } }
        }
    });
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState(null);
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'acro_dev' });
    
    // ERP - Profissionais e Catálogo
    const [pros, setPros] = useState([]);
    const [proName, setProName] = useState('');
    const [proSpecialty, setProSpecialty] = useState('');
    const [proCommission, setProCommission] = useState('');
    const [proPhone, setProPhone] = useState('');

    const [catalogServices, setCatalogServices] = useState([]);
    const [svcName, setSvcName] = useState('');
    const [svcPrice, setSvcPrice] = useState('');
    const [svcDuration, setSvcDuration] = useState('');

    const loadProsAndServices = async () => {
        try {
            const [resPros, resServices] = await Promise.all([
                fetch(`${window.AcroCRMData.apiUrl}/pros`, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } }),
                fetch(`${window.AcroCRMData.apiUrl}/services`, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } })
            ]);
            if (resPros.ok && resServices.ok) {
                setPros(await resPros.json());
                setCatalogServices(await resServices.json());
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleAddPro = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${window.AcroCRMData.apiUrl}/pros`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': window.AcroCRMData.nonce },
                body: JSON.stringify({
                    name: proName,
                    specialty: proSpecialty,
                    commission_rate: parseFloat(proCommission) || 0,
                    phone: proPhone
                })
            });
            if (res.ok) {
                setProName('');
                setProSpecialty('');
                setProCommission('');
                setProPhone('');
                loadProsAndServices();
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleAddService = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${window.AcroCRMData.apiUrl}/services`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': window.AcroCRMData.nonce },
                body: JSON.stringify({
                    name: svcName,
                    price: parseFloat(svcPrice) || 0,
                    duration: parseInt(svcDuration) || 60
                })
            });
            if (res.ok) {
                setSvcName('');
                setSvcPrice('');
                setSvcDuration('');
                loadProsAndServices();
            }
        } catch (e) {
            console.error(e);
        }
    };
    
    const maskPhone = (v) => {
        let r = v.replace(/\D/g, "");
        if (r.length > 11) r = r.substring(0, 11);
        if (r.length > 7) {
            r = r.replace(/^(\d{2})(\d{5})(\d{4}).*/, "$1 $2-$3");
        } else if (r.length > 2) {
            r = r.replace(/^(\d{2})(\d{0,5})/, "$1 $2");
        }
        return r;
    };

    const loadSettings = async () => {
        if (typeof window.AcroCRMData === 'undefined') { setLoading(false); return; }
        try {
            const res = await fetch(`${window.AcroCRMData.apiUrl}/settings`, {
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
            });
            const data = await res.json();
            setSettings(prev => ({
                ...prev,
                ...data,
                permissions: data.permissions || prev.permissions
            }));
        } catch (e) {} finally {
            setLoading(false);
        }
    };

    const loadUsers = async () => {
        try {
            const res = await fetch(`${window.AcroCRMData.apiUrl}/users`, {
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
            });
            const data = await res.json();
            setUsers(Array.isArray(data) ? data : []);
        } catch (e) {}
    };

    useEffect(() => {
        loadSettings();
    }, []);

    useEffect(() => {
        if (activeTab === 'team') loadUsers();
        if (activeTab === 'pros' || activeTab === 'catalog_services') loadProsAndServices();
    }, [activeTab]);

    const handleUploadLogo = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setSaving(true);
        const formData = new FormData();
        formData.append('logo', file);

        try {
            const res = await fetch(`${window.AcroCRMData.apiUrl}/settings/logo`, {
                method: 'POST',
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce },
                body: formData
            });
            const data = await res.json();
            if (data.url) {
                setSettings(prev => ({ ...prev, whitelabel_logo: data.url }));
                setStatus({ type: 'success', text: 'Logo enviado com sucesso!' });
                if (window.playSuccessSound) window.playSuccessSound();
            }
        } catch (err) {
            setStatus({ type: 'error', text: 'Erro no upload.' });
        } finally {
            setSaving(false);
            setTimeout(() => setStatus(null), 3000);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch(`${window.AcroCRMData.apiUrl}/settings`, {
                method: 'POST',
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce, 'Content-Type': 'application/json' },
                body: JSON.stringify(settings)
            });
            if (res.ok) {
                console.log('Salvamento bem-sucedido. Agendando reload...');
                setStatus({ type: 'success', text: 'Configurações salvas! Reiniciando...' });
                if (window.playSuccessSound) window.playSuccessSound();
                setTimeout(() => {
                    console.log('Executando reload agora.');
                    window.location.reload();
                }, 1000);
            }
        } catch (e) {
            setStatus({ type: 'error', text: 'Erro ao salvar.' });
        } finally {
            setSaving(false);
            setTimeout(() => setStatus(null), 3000);
        }
    };

    const handleTogglePermission = (role, module) => {
        setSettings(prev => ({
            ...prev,
            permissions: {
                ...prev.permissions,
                [role]: {
                    ...prev.permissions[role],
                    access: {
                        ...prev.permissions[role].access,
                        [module]: !prev.permissions[role].access[module]
                    }
                }
            }
        }));
    };

    const handleAddUser = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const url = editingUser 
                ? `${window.AcroCRMData.apiUrl}/users/${editingUser.id}`
                : `${window.AcroCRMData.apiUrl}/users`;
            
            const res = await fetch(url, {
                method: editingUser ? 'PUT' : 'POST',
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce, 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser)
            });
            if (res.ok) {
                setIsUserModalOpen(false);
                setEditingUser(null);
                setNewUser({ name: '', email: '', password: '', role: 'acro_dev' });
                loadUsers();
            }
        } catch (e) {} finally {
            setSaving(false);
        }
    };

    const handleEditUser = (user) => {
        setEditingUser(user);
        setNewUser({ name: user.name, email: user.email, password: '', role: user.role });
        setIsUserModalOpen(true);
    };

    const handleDeleteUser = async (id) => {
        if (!confirm('Excluir usuário?')) return;
        try {
            await fetch(`${window.AcroCRMData.apiUrl}/users/${id}`, {
                method: 'DELETE',
                headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
            });
            loadUsers();
        } catch (e) {}
    };

    const SkeletonSettings = () => (
        <div className="max-w-2xl space-y-10">
            <div className="h-20 skeleton opacity-30 rounded-[30px]" />
            <div className="grid grid-cols-2 gap-6">
                <div><div className="w-24 h-2 skeleton mb-3 ml-2" /><div className="h-14 skeleton rounded-[22px]" /></div>
                <div><div className="w-24 h-2 skeleton mb-3 ml-2" /><div className="h-14 skeleton rounded-[22px]" /></div>
            </div>
            <div><div className="w-24 h-2 skeleton mb-3 ml-2" /><div className="h-40 skeleton rounded-[22px]" /></div>
        </div>
    );

    const modules = [
        { id: 'kanban', label: 'CRM Kanban' },
        { id: 'clients', label: 'Base Clientes' },
        { id: 'reports', label: 'Relatórios' },
        { id: 'settings', label: 'Configurações' }
    ];

    const isReadOnly = !window.AcroCRMData?.license?.active;

    return (
        <div className="w-full flex flex-col h-full">
            <header className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 mb-6">
                <div className="flex items-center gap-4 sm:gap-5">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-600 dark:bg-slate-900 rounded-[18px] md:rounded-[24px] flex items-center justify-center shadow-2xl ring-4 md:ring-8 ring-slate-50 dark:ring-slate-800 shrink-0">
                        <svg className="w-6 h-6 md:w-8 md:h-8 text-white dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    </div>
                    <div>
                        <h1 className="text-[28px] md:text-[32px] font-extrabold text-slate-900 dark:text-white tracking-[-0.02em] leading-tight">Configurações</h1>
                        <p className="text-indigo-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mt-1">Gestão de Sistema e Equipe</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-4">
                    {status && <div className={`px-6 py-3 rounded-full font-bold text-[11px] uppercase text-white animate-in fade-in zoom-in duration-300 ${status.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`}>{status.text}</div>}
                    {activeTab !== 'team' ? (
                        <button onClick={handleSave} disabled={saving || isReadOnly} className={`bg-indigo-600 text-white px-10 py-4 rounded-[24px] text-[13px] font-black uppercase transition-all shadow-xl active:scale-95 ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-black hover:shadow-indigo-500/20'}`}>{saving ? 'SALVANDO...' : 'SALVAR AJUSTES'}</button>
                    ) : (
                        <button disabled={isReadOnly} onClick={() => { setEditingUser(null); setNewUser({ name: '', email: '', password: '', role: 'acro_dev' }); setIsUserModalOpen(true); }} className={`bg-emerald-600 text-white px-10 py-4 rounded-[24px] text-[13px] font-black uppercase transition-all shadow-xl active:scale-95 ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-black'}`}>NOVO MEMBRO</button>
                    )}
                </div>
            </header>

            {isReadOnly && (
                <div className="mb-8 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 px-6 py-4 rounded-[20px] text-[12px] font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                    Sua licença está inativa. O sistema está operando em Modo Leitura.
                </div>
            )}

            <div className="flex flex-wrap gap-2 mb-8 bg-white dark:bg-slate-800/50 p-2 rounded-[28px] border border-slate-200 dark:border-slate-800 w-fit">
                {[
                    { id: 'whatsapp', label: 'WhatsApp Widget', icon: Icons.whatsapp },
                    { id: 'wpp_templates', label: 'Templates Msg', icon: Icons.chat },
                    { id: 'whitelabel', label: 'Branding', icon: Icons.branding },
                    { id: 'users', label: 'Perfis de Acesso', icon: Icons.security },
                    { id: 'team', label: 'Equipe do CRM', icon: Icons.team },
                    { id: 'pros', label: 'Profissionais / Executores', icon: <UserCheck className="w-4 h-4" /> },
                    { id: 'catalog_services', label: 'Catálogo de Serviços', icon: <ClipboardCheck className="w-4 h-4" /> }
                ].map(tab => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-8 py-3 rounded-[20px] text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600 dark:hover:text-white'}`}>
                        <span className={`${activeTab === tab.id ? 'text-white' : 'text-slate-400'}`}>{tab.icon}</span>
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="w-full flex-1 border border-slate-200 dark:border-slate-800 rounded-[40px] bg-white dark:bg-slate-900 p-10 overflow-y-auto custom-scrollbar shadow-sm">
                {loading ? (
                    <SkeletonSettings />
                ) : (
                    <>
                        {activeTab === 'whatsapp' && (
                    <div className="max-w-2xl space-y-10 animate-in fade-in duration-500">
                        <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[30px] border border-slate-100 dark:border-slate-800">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 dark:text-white">Widget WhatsApp</h3>
                                <p className="text-[11px] text-slate-400 font-bold uppercase mt-1">Exibir botão flutuante no site</p>
                            </div>
                            <button onClick={() => setSettings({...settings, wpp_active: !settings.wpp_active})} className={`w-14 h-8 rounded-full p-1 transition-all ${settings.wpp_active ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`}>
                                <div className={`w-6 h-6 bg-white rounded-full transition-all transform ${settings.wpp_active ? 'translate-x-6' : ''}`}></div>
                            </button>
                        </div>
                        
                        <div className={`space-y-8 ${!settings.wpp_active ? 'opacity-30 grayscale pointer-events-none' : ''}`}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[11px] font-black uppercase text-indigo-500 mb-3 ml-2">Número WhatsApp</label>
                                    <div className={INPUT_CONTAINER}>
                                        <input type="text" value={settings.wpp_phone} onChange={e => setSettings({...settings, wpp_phone: maskPhone(e.target.value)})} placeholder="(00) 00000-0000" className={INPUT_INNER} style={WP_INPUT_RESET} disabled={isReadOnly} />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[11px] font-black uppercase text-indigo-500 mb-3 ml-2">Texto do Botão (CTA)</label>
                                    <div className={INPUT_CONTAINER}>
                                        <input type="text" value={settings.wpp_cta} onChange={e => setSettings({...settings, wpp_cta: e.target.value})} placeholder="Fale com a Equipe" className={INPUT_INNER} style={WP_INPUT_RESET} disabled={isReadOnly} />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-[11px] font-black uppercase text-indigo-500 mb-3 ml-2">Mensagem Pré-definida</label>
                                <div className={INPUT_CONTAINER}>
                                    <textarea value={settings.wpp_msg} onChange={e => setSettings({...settings, wpp_msg: e.target.value})} rows="4" className={INPUT_INNER} style={WP_INPUT_RESET} placeholder="Olá, gostaria de saber mais..." disabled={isReadOnly} />
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                
                {activeTab === 'wpp_templates' && (
                    <div className="max-w-3xl space-y-8 animate-in fade-in duration-500">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 dark:text-white">Templates de Mensagem</h3>
                                <p className="text-[11px] text-slate-400 font-bold uppercase mt-1">Crie mensagens rápidas para enviar pelo WhatsApp</p>
                            </div>
                            <button disabled={isReadOnly} onClick={() => {
                                const newTemplates = [...(settings.wpp_templates || []), { id: Date.now().toString(), title: '', message: '' }];
                                setSettings({...settings, wpp_templates: newTemplates});
                            }} className={`bg-indigo-600 text-white px-6 py-3 rounded-[20px] text-[11px] font-black uppercase transition-all shadow-md ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-black'}`}>
                                Adicionar Template
                            </button>
                        </div>

                        <div className="space-y-6">
                            {(!settings.wpp_templates || settings.wpp_templates.length === 0) ? (
                                <div className="text-center py-10 bg-slate-50 dark:bg-slate-800/30 rounded-[30px] border border-slate-200 dark:border-slate-800">
                                    <p className="text-slate-400 text-[13px] font-medium">Nenhum template criado. Adicione o primeiro para acelerar seu atendimento.</p>
                                </div>
                            ) : settings.wpp_templates.map((tpl, index) => (
                                <div key={tpl.id} className="p-6 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-[30px] space-y-4">
                                    <div className="flex justify-between items-center">
                                        <div className="flex-1 mr-4">
                                            <input 
                                                type="text" 
                                                disabled={isReadOnly}
                                                value={tpl.title} 
                                                onChange={(e) => {
                                                    const newTpls = [...settings.wpp_templates];
                                                    newTpls[index].title = e.target.value;
                                                    setSettings({...settings, wpp_templates: newTpls});
                                                }}
                                                placeholder="Título do Template (ex: Boas Vindas)" 
                                                className="w-full bg-transparent outline-none text-slate-800 dark:text-white font-bold text-lg placeholder:text-slate-300 dark:placeholder:text-slate-600"
                                            />
                                        </div>
                                        <button 
                                            disabled={isReadOnly}
                                            onClick={() => {
                                                const newTpls = settings.wpp_templates.filter(t => t.id !== tpl.id);
                                                setSettings({...settings, wpp_templates: newTpls});
                                            }}
                                            className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${isReadOnly ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-rose-50 dark:bg-rose-900/30 text-rose-500 hover:bg-rose-500 hover:text-white'}`}
                                            title="Excluir Template"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        </button>
                                    </div>
                                    <div className={INPUT_CONTAINER}>
                                        <textarea 
                                            disabled={isReadOnly}
                                            value={tpl.message} 
                                            onChange={(e) => {
                                                const newTpls = [...settings.wpp_templates];
                                                newTpls[index].message = e.target.value;
                                                setSettings({...settings, wpp_templates: newTpls});
                                            }}
                                            rows="3" 
                                            className={INPUT_INNER} 
                                            style={WP_INPUT_RESET} 
                                            placeholder="Olá {{nome}}, tudo bem? ..." 
                                        />
                                    </div>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest pl-2">Use {'{{nome}}'} para inserir o nome do contato automaticamente</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                
                {activeTab === 'whitelabel' && (
                    <div className="max-w-2xl space-y-12 animate-in fade-in duration-500">
                        <div className="space-y-6">
                            <label className="block text-[11px] font-black uppercase text-indigo-500 mb-3 ml-2">Logo do Sistema (Whitelabel)</label>
                            <div className="flex items-center gap-8 bg-slate-50 dark:bg-slate-800/50 p-8 rounded-[40px] border border-slate-100 dark:border-slate-800 shadow-sm">
                                <div className="w-28 h-28 rounded-[28px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center overflow-hidden shadow-inner shrink-0 ring-4 ring-slate-100 dark:ring-slate-800/50">
                                    {settings.whitelabel_logo ? (
                                        <img src={settings.whitelabel_logo} className="max-w-[70%] max-h-[70%] object-contain" alt="Logo" />
                                    ) : (
                                        <div className="flex flex-col items-center gap-2 opacity-20">
                                            <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Sem Logo</span>
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 space-y-4">
                                    <div>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-4">Escolha uma imagem para personalizar o seu CRM Elite.</p>
                                        <div className={INPUT_CONTAINER}>
                                            <input type="text" disabled={isReadOnly} value={settings.whitelabel_logo} onChange={e => setSettings({...settings, whitelabel_logo: e.target.value})} placeholder="URL do Logo..." className={INPUT_INNER} style={WP_INPUT_RESET} />
                                        </div>
                                    </div>
                                    
                                    <input 
                                        type="file" 
                                        id="logo-upload" 
                                        className="hidden" 
                                        accept="image/*" 
                                        disabled={isReadOnly}
                                        onChange={handleUploadLogo}
                                    />
                                    
                                    <button 
                                        type="button"
                                        onClick={() => document.getElementById('logo-upload').click()} 
                                        disabled={saving || isReadOnly}
                                        className={`w-full py-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-black uppercase text-[10px] tracking-widest transition-all shadow-sm border-b-4 ${isReadOnly ? 'text-slate-400 opacity-50 cursor-not-allowed' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 active:border-b-0 active:translate-y-1'}`}
                                    >
                                        {saving ? 'ENVIANDO...' : 'SUBIR NOVO LOGO'}
                                    </button>
                                </div>
                            </div>
                        </div>


                    </div>
                )}

                {activeTab === 'users' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-500">
                        {Object.keys(settings.permissions)
                            .filter(role => role !== 'administrator')
                            .map(role => (
                            <div key={role} className="bg-slate-50 dark:bg-slate-800/40 p-10 rounded-[45px] border border-slate-100 dark:border-slate-800 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-[50px] -mr-10 -mt-10"></div>
                                <div className="flex items-center gap-4 mb-10">
                                    <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-center text-indigo-500">
                                        {role === 'acro_manager' ? Icons.manager : Icons.developer}
                                    </div>
                                    <div>
                                        <h4 className="text-xl font-black text-slate-800 dark:text-white uppercase">{settings.permissions[role].label}</h4>
                                        <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">Nível de Acesso Customizado</p>
                                    </div>
                                </div>
                                
                                <div className="space-y-4">
                                    {modules.map(m => (
                                        <label key={m.id} className={`flex items-center justify-between p-5 rounded-[22px] transition-all border ${settings.permissions[role].access[m.id] ? 'bg-white dark:bg-slate-900 border-indigo-100 dark:border-indigo-500/20 shadow-sm' : 'bg-transparent border-transparent opacity-60 hover:opacity-100'} ${isReadOnly ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                                            <span className="text-[11px] font-black uppercase text-slate-600 dark:text-slate-400">{m.label}</span>
                                            <div onClick={() => !isReadOnly && handleTogglePermission(role, m.id)} className={`w-12 h-7 rounded-full p-1 transition-all flex items-center ${settings.permissions[role].access[m.id] ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`}>
                                                <div className={`w-5 h-5 bg-white rounded-full transition-all transform ${settings.permissions[role].access[m.id] ? 'translate-x-5' : ''}`}></div>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}



                {activeTab === 'team' && (
                    <div className="animate-in fade-in duration-500">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {users.map(u => (
                                <div key={u.id} className="bg-white dark:bg-slate-800/50 p-8 rounded-[40px] border border-slate-100 dark:border-slate-800 flex flex-col items-center relative group hover:shadow-xl hover:shadow-slate-200/20 dark:hover:shadow-none transition-all">
                                    <div className="relative mb-6">
                                        <img src={u.avatar} className="w-24 h-24 rounded-[32px] border-4 border-slate-50 dark:border-slate-900 shadow-xl" alt="" />
                                        <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 rounded-xl border-4 border-white dark:border-slate-800 flex items-center justify-center shadow-sm text-white">
                                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" /></svg>
                                        </div>
                                    </div>
                                    <h4 className="text-xl font-black text-slate-800 dark:text-white text-center leading-tight">{u.name}</h4>
                                    <p className="text-[10px] font-black uppercase text-indigo-500 mt-2 tracking-widest bg-indigo-50 dark:bg-indigo-500/10 px-4 py-1.5 rounded-full">{u.role?.replace('acro_', '')}</p>
                                    <p className="text-[12px] text-slate-400 font-medium mt-1">{u.email}</p>
                                    
                                    <div className="flex gap-2 mt-6 w-full opacity-0 group-hover:opacity-100 transition-all">
                                        {!isReadOnly && u.role !== 'administrator' && (
                                            <button onClick={() => handleEditUser(u)} className="flex-1 py-3 rounded-2xl text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 hover:bg-indigo-600 hover:text-white transition-all">
                                                {Icons.edit} Editar
                                            </button>
                                        )}
                                        {!isReadOnly && u.role !== 'administrator' && (
                                            <button onClick={() => handleDeleteUser(u.id)} className="w-12 h-12 rounded-2xl text-rose-500 bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all">
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth={2} /></svg>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                        )}

                        {activeTab === 'pros' && (
                            <div className="animate-in fade-in duration-500 space-y-8">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-1">Especialistas e Profissionais</h3>
                                    <p className="text-[11px] text-slate-400 font-bold uppercase">Prestadores que executam as ordens de serviço e regras de comissão</p>
                                </div>

                                <form onSubmit={handleAddPro} className="bg-slate-50 dark:bg-slate-900 p-6 rounded-[30px] border border-slate-100 dark:border-slate-800/80 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                                    <div>
                                        <label className="block text-[10px] font-black uppercase text-indigo-500 mb-2 ml-2">Nome Completo</label>
                                        <div className={INPUT_CONTAINER}>
                                            <input type="text" value={proName} onChange={e => setProName(e.target.value)} placeholder="Ex: Rodrigo Técnico" className={INPUT_INNER} style={WP_INPUT_RESET} required />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black uppercase text-indigo-500 mb-2 ml-2">Especialidade / Cargo</label>
                                        <div className={INPUT_CONTAINER}>
                                            <input type="text" value={proSpecialty} onChange={e => setProSpecialty(e.target.value)} placeholder="Ex: Infra de Redes" className={INPUT_INNER} style={WP_INPUT_RESET} required />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black uppercase text-indigo-500 mb-2 ml-2">Comissão (%)</label>
                                        <div className={INPUT_CONTAINER}>
                                            <input type="number" step="0.1" value={proCommission} onChange={e => setProCommission(e.target.value)} placeholder="Ex: 20" className={INPUT_INNER} style={WP_INPUT_RESET} required />
                                        </div>
                                    </div>
                                    <button type="submit" className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[22px] text-xs font-black uppercase tracking-widest shadow-md">
                                        Cadastrar Especialista
                                    </button>
                                </form>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {pros.map(p => (
                                        <div key={p.id} className="bg-white dark:bg-slate-800/40 p-6 rounded-[30px] border border-slate-100 dark:border-slate-800/80 shadow-sm flex flex-col gap-3">
                                            <div>
                                                <h4 className="font-bold text-lg text-slate-800 dark:text-white leading-tight">{p.name}</h4>
                                                <span className="text-[10px] font-black uppercase text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 px-3 py-1 rounded-full mt-1.5 inline-block">{p.specialty}</span>
                                            </div>
                                            <div className="flex justify-between items-center text-xs font-bold text-slate-500 border-t border-slate-50 dark:border-slate-800/50 pt-2.5">
                                                <span>Taxa de Repasse:</span>
                                                <span className="text-slate-800 dark:text-slate-300 font-extrabold">{p.commission_rate}%</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'catalog_services' && (
                            <div className="animate-in fade-in duration-500 space-y-8">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-1">Catálogo de Serviços</h3>
                                    <p className="text-[11px] text-slate-400 font-bold uppercase">Serviços padronizados com precificação e duração sugerida</p>
                                </div>

                                <form onSubmit={handleAddService} className="bg-slate-50 dark:bg-slate-900 p-6 rounded-[30px] border border-slate-100 dark:border-slate-800/80 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                                    <div className="md:col-span-2">
                                        <label className="block text-[10px] font-black uppercase text-indigo-500 mb-2 ml-2">Nome do Serviço</label>
                                        <div className={INPUT_CONTAINER}>
                                            <input type="text" value={svcName} onChange={e => setSvcName(e.target.value)} placeholder="Ex: Manutenção de Servidor Linux" className={INPUT_INNER} style={WP_INPUT_RESET} required />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black uppercase text-indigo-500 mb-2 ml-2">Preço Padrão (R$)</label>
                                        <div className={INPUT_CONTAINER}>
                                            <CurrencyInput 
                                                value={svcPrice} 
                                                onChange={e => setSvcPrice(e.target.value)} 
                                                placeholder="0,00" 
                                                className={INPUT_INNER} 
                                                style={WP_INPUT_RESET} 
                                                required 
                                            />
                                        </div>
                                    </div>
                                    <button type="submit" className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[22px] text-xs font-black uppercase tracking-widest shadow-md">
                                        Adicionar Serviço
                                    </button>
                                </form>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {catalogServices.map(s => (
                                        <div key={s.id} className="bg-white dark:bg-slate-800/40 p-6 rounded-[30px] border border-slate-100 dark:border-slate-800/80 shadow-sm flex flex-col gap-3">
                                            <h4 className="font-bold text-slate-800 dark:text-white leading-tight">{s.name}</h4>
                                            <div className="flex justify-between items-center text-xs font-bold text-slate-500 border-t border-slate-50 dark:border-slate-800/50 pt-2.5">
                                                <span>Valor Médio:</span>
                                                <span className="text-slate-800 dark:text-slate-300 font-extrabold">R$ {s.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {isUserModalOpen && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <form onSubmit={handleAddUser} className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[45px] p-12 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-6 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-indigo-600"></div>
                        <div>
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white">{editingUser ? 'Editar Membro' : 'Novo Membro'}</h3>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1">{editingUser ? 'Atualizar dados corporativos' : 'Convidar para a equipe de TI'}</p>
                        </div>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black uppercase text-indigo-500 mb-2 ml-2">Nome Completo</label>
                                <div className={INPUT_CONTAINER}>
                                    <input type="text" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} placeholder="Ex: João Silva" className={INPUT_INNER} style={WP_INPUT_RESET} required />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black uppercase text-indigo-500 mb-2 ml-2">E-mail Corporativo</label>
                                <div className={INPUT_CONTAINER}>
                                    <input type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} placeholder="joao@empresa.com" className={INPUT_INNER} style={WP_INPUT_RESET} required disabled={!!editingUser} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black uppercase text-indigo-500 mb-2 ml-2">{editingUser ? 'Nova Senha (Opcional)' : 'Definir Senha'}</label>
                                <div className={INPUT_CONTAINER}>
                                    <input type="password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} placeholder={editingUser ? 'Deixe em branco para manter' : '••••••••'} className={INPUT_INNER} style={WP_INPUT_RESET} required={!editingUser} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black uppercase text-indigo-500 mb-2 ml-2">Cargo / Acesso</label>
                                <div className={INPUT_CONTAINER}>
                                    <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})} className={INPUT_INNER} style={WP_INPUT_RESET}>
                                        <option value="acro_dev">Consultor</option>
                                        <option value="acro_manager">Gerente</option>
                                        {editingUser?.role === 'administrator' && <option value="administrator">Administrador</option>}
                                    </select>
                                </div>
                            </div>
                        </div>
                        
                        <div className="flex gap-4 pt-4">
                            <button type="button" onClick={() => setIsUserModalOpen(false)} className="flex-1 py-5 font-black uppercase text-[11px] text-slate-400 hover:text-slate-600 transition-all">Voltar</button>
                            <button type="submit" disabled={saving} className="flex-[2] py-5 rounded-[22px] bg-indigo-600 text-white font-black uppercase text-[11px] shadow-xl hover:bg-black transition-all">
                                {saving ? 'PROCESSANDO...' : (editingUser ? 'SALVAR ALTERAÇÕES' : 'CRIAR ACESSO')}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};
