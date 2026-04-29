import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export const Relatorios = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if(typeof window.AcroCRMData === 'undefined') { setLoading(false); return; }
        fetch(`${window.AcroCRMData.apiUrl}/reports`, {
            headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
        })
        .then(r => r.json())
        .then(res => { setData(res); setLoading(false); })
        .catch(() => setLoading(false));
    }, []);

    const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

    if (loading) return <div className="p-20 text-center font-black text-slate-400 uppercase tracking-widest text-xs animate-pulse italic">Processando inteligência de dados...</div>;

    const byStatus = data?.by_status || [];
    const byChannel = data?.by_channel || [];
    const byTemperature = data?.by_temperature || [];
    const totalQty = byStatus.reduce((acc, curr) => acc + parseInt(curr.qty), 0);
    const totalVal = byStatus.reduce((acc, curr) => acc + parseFloat(curr.total_value), 0);

    const chartData = byChannel.map(ch => ({
        name: ch.channel || 'Direto',
        value: parseInt(ch.qty)
    }));

    const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    const wonLeadsArray = byStatus.filter(st => st.status === 'projeto_entregue' || st.status === 'contrato_aceito');
    const wonQty = wonLeadsArray.reduce((acc, curr) => acc + parseInt(curr.qty), 0);
    const conversionRate = totalQty > 0 ? Math.round((wonQty / totalQty) * 100) : 0;

    return (
        <div className="w-full flex flex-col">
            <header className="mb-10 w-full flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
                <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-slate-900 rounded-[24px] flex items-center justify-center shadow-2xl">
                        <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    </div>
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Relatórios</h1>
                        <p className="text-indigo-500 text-[10px] font-black uppercase tracking-widest mt-1">Inteligência de Projetos AcroCRM</p>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Pipeline Total</p>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{formatCurrency(totalVal)}</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total de Leads</p>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{totalQty}</p>
                </div>
                <div className="bg-indigo-600 p-8 rounded-[40px] text-white">
                    <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-2">Conversão Geral</p>
                    <p className="text-2xl font-extrabold">{conversionRate}%</p>
                </div>
                <div className="bg-emerald-600 p-8 rounded-[40px] text-white">
                    <p className="text-[10px] font-black text-emerald-200 uppercase tracking-widest mb-2">Ticket Médio</p>
                    <p className="text-2xl font-extrabold">{formatCurrency(totalQty > 0 ? totalVal / totalQty : 0)}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[50px] p-10">
                    <h3 className="text-xl font-black text-slate-900 dark:text-white mb-8">Volume por Etapa</h3>
                    <div className="space-y-6">
                        {byStatus.map((st, i) => {
                            const perc = totalQty > 0 ? (parseInt(st.qty) / totalQty) * 100 : 0;
                            return (
                                <div key={i}>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-[11px] font-black uppercase text-slate-500">{st.status.replace(/_/g, ' ')}</span>
                                        <span className="text-xs font-bold text-slate-900 dark:text-white">{formatCurrency(st.total_value)}</span>
                                    </div>
                                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                        <div style={{ width: `${perc}%` }} className="h-full bg-indigo-600 rounded-full"></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[50px] p-10 flex flex-col items-center">
                    <h3 className="text-xl font-black text-slate-900 dark:text-white mb-8 w-full">Canais de Origem</h3>
                    <div className="w-full h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={chartData} innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                                    {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="grid grid-cols-2 gap-4 w-full mt-4">
                        {chartData.map((d, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                                <span className="text-[10px] font-black uppercase text-slate-400">{d.name}: {d.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
