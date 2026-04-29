import React, { useState, useEffect } from 'react';
import { Kanban } from './components/Kanban';
import { Dashboard } from './components/Dashboard';
import { Clientes } from './components/Clientes';
import { Configuracoes } from './components/Configuracoes';
import { Relatorios } from './components/Relatorios';
import { AgendaPopup } from './components/AgendaPopup';
import { LeadModal } from './components/LeadModal';
import { Licenca } from './components/Licenca';
import { UserProfile } from './components/UserProfile';

const App = () => {
    const [currentPage, setCurrentPage] = useState('acrocrm-dashboard');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const openModal = () => setIsModalOpen(true);
    const triggerRefresh = () => setRefreshTrigger(prev => prev + 1);

    useEffect(() => {
        const urlParams = new URL(window.location.href).searchParams;
        const page = urlParams.get('page');
        if (page) {
            setCurrentPage(page);
        }
    }, [window.location.search]);

    const renderContent = () => {
        switch(currentPage) {
            case 'acrocrm-kanban':
                return <Kanban openModal={openModal} refreshTrigger={refreshTrigger} triggerRefresh={triggerRefresh} />;
            case 'acrocrm-clients':
                return <Clientes openModal={openModal} refreshTrigger={refreshTrigger} triggerRefresh={triggerRefresh} />;
            case 'acrocrm-reports':
                return <Relatorios />;
            case 'acrocrm-settings':
                return <Configuracoes />;
            case 'acrocrm-license':
                return <Licenca />;
            case 'acrocrm-dashboard':
            default:
                return <Dashboard refreshTrigger={refreshTrigger} />;
        }
    };

    const [themeMode, setThemeMode] = useState(window.AcroCRMData?.theme || 'dark');
    const isDarkMode = themeMode === 'dark';

    useEffect(() => {
        const handleThemeChange = (e) => {
            const newTheme = e.detail?.theme || 'dark';
            setThemeMode(newTheme);
        };
        window.addEventListener('acrocrm-theme-change', handleThemeChange);
        return () => window.removeEventListener('acrocrm-theme-change', handleThemeChange);
    }, []);

    return (
        <div className={`min-h-[100dvh] w-full font-sans antialiased overflow-x-hidden transition-colors duration-300 ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
            <div className="p-4 md:p-8 pb-32 max-w-[1600px] mx-auto w-full relative">
                <div className="flex justify-end mb-6 md:mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
                    <UserProfile />
                </div>
                
                {renderContent()}
            </div>
            
            <AgendaPopup />

            <LeadModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onSuccess={triggerRefresh}
            />
        </div>
    );
};

export default App;
