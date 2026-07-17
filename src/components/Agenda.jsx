import React, { useState, useEffect } from 'react';
import { Calendar, User, Clock, CheckCircle } from 'lucide-react';

export const Agenda = () => {
    const [pros, setPros] = useState([]);
    const [osList, setOsList] = useState([]);
    const [selectedPro, setSelectedPro] = useState('all');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [resPros, resOS] = await Promise.all([
                    fetch(`${window.AcroCRMData.apiUrl}/pros`, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } }),
                    fetch(`${window.AcroCRMData.apiUrl}/os`, { headers: { 'X-WP-Nonce': window.AcroCRMData.nonce } })
                ]);
                if (resPros.ok && resOS.ok) {
                    const dataPros = await resPros.json();
                    const dataOS = await resOS.json();
                    setPros(dataPros);
                    setOsList(dataOS);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredOS = osList
        .filter(os => selectedPro === 'all' || os.pro_id === parseInt(selectedPro))
        .filter(os => os.status !== 'cancelada')
        .sort((a, b) => new Date(a.due_date) - new Date(b.due_date));

    const groupedAgenda = filteredOS.reduce((groups, item) => {
        const dateStr = item.due_date ? item.due_date.split(' ')[0] : 'Sem Data';
        if (!groups[dateStr]) {
            groups[dateStr] = [];
        }
        groups[dateStr].push(item);
        return groups;
    }, {});

    const formatDate = (dateStr) => {
        if (dateStr === 'Sem Data') return 'Sem Data';
        const date = new Date(dateStr + 'T00:00:00');
        return date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    };

    return (
        <div className="space-y-6">
            <header className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 mb-6">
                <div className="flex items-center gap-4 sm:gap-5">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-600 dark:bg-slate-900 rounded-[18px] md:rounded-[24px] flex items-center justify-center shadow-2xl ring-4 md:ring-8 ring-slate-50 dark:ring-slate-800 shrink-0">
                        <Calendar className="w-6 h-6 md:w-8 md:h-8 text-white dark:text-indigo-400" />
                    </div>
                    <div>
                        <h1 className="text-[28px] md:text-[32px] font-extrabold text-slate-900 dark:text-white tracking-[-0.02em] leading-tight">Agenda de Especialistas</h1>
                        <p className="text-indigo-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mt-1">Horários e Escala de Serviços</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <User className="w-5 h-5 text-slate-400" />
                    <select 
                        value={selectedPro} 
                        onChange={(e) => setSelectedPro(e.target.value)}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="all">Todos os Especialistas</option>
                        {pros.map(pro => (
                            <option key={pro.id} value={pro.id}>{pro.name} ({pro.specialty})</option>
                        ))}
                    </select>
                </div>
            </header>

            {loading ? (
                <div className="space-y-8 pb-10">
                    <div className="space-y-3">
                        <div className="w-32 h-4 skeleton rounded" />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="h-24 skeleton rounded-2xl" />
                            <div className="h-24 skeleton rounded-2xl" />
                        </div>
                    </div>
                    <div className="space-y-3">
                        <div className="w-40 h-4 skeleton rounded" />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="h-24 skeleton rounded-2xl" />
                            <div className="h-24 skeleton rounded-2xl" />
                        </div>
                    </div>
                </div>
            ) : (
                <div className="space-y-8 pb-10">
                {Object.keys(groupedAgenda).length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-[35px] border border-slate-200 dark:border-slate-800 text-center">
                        <Calendar className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                        <p className="text-slate-500 dark:text-slate-400 font-medium">Nenhum serviço agendado para o profissional selecionado.</p>
                    </div>
                ) : (
                    Object.keys(groupedAgenda).map(dateStr => (
                        <div key={dateStr} className="space-y-3">
                            <h3 className="text-sm font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-2 border-l-4 border-indigo-500">
                                {formatDate(dateStr)}
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {groupedAgenda[dateStr].map(os => {
                                    const timeStr = os.due_date ? os.due_date.split(' ')[1]?.substring(0, 5) : '--:--';
                                    
                                    let statusColor = 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400';
                                    if (os.status === 'execucao') {
                                        statusColor = 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400';
                                    } else if (os.status === 'concluida' || os.status === 'faturada') {
                                        statusColor = 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400';
                                    }

                                    return (
                                        <div key={os.id} className="p-5 bg-white dark:bg-slate-900 rounded-[30px] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-all">
                                            <div className="flex justify-between items-start gap-4">
                                                <div className="min-w-0">
                                                    <span className="text-[10px] font-black uppercase text-indigo-500">OS #{os.id}</span>
                                                    <h4 className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 truncate">{os.client_name}</h4>
                                                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 line-clamp-2">{os.description || 'Sem descrição.'}</p>
                                                </div>
                                                <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full shrink-0 ${statusColor}`}>
                                                    {os.status === 'execucao' ? 'Em execução' : os.status}
                                                </span>
                                            </div>
                                            
                                            <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-3 text-xs text-slate-500 dark:text-slate-400">
                                                <div className="flex items-center gap-1.5 min-w-0">
                                                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                    <span className="truncate">Executor: {os.pro_name}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 shrink-0 font-bold text-slate-700 dark:text-slate-300">
                                                    <Clock className="w-3.5 h-3.5 text-indigo-500" />
                                                    <span>{timeStr}</span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))
                )}
            </div>
            )}
        </div>
    );
};
