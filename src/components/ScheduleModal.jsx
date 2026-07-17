import React, { useState, useEffect } from 'react';

const TYPE_ICONS = {
  nota:    { icon: '📝', label: 'Nota', bg: 'bg-slate-100 dark:bg-slate-800/50' },
  alerta:  { icon: '🔔', label: 'Agenda', bg: 'bg-indigo-50' },
  proposta:{ icon: '📄', label: 'Proposta', bg: 'bg-amber-50' },
};

const QUICK_ACTIONS = [
  { label: 'Tentativa de Contato', text: 'Realizada tentativa de contato telefônico/e-mail, sem sucesso.', icon: '📞', color: 'bg-rose-50 text-rose-600 border-rose-100' },
  { label: 'Follow-up WhatsApp', text: 'Enviada mensagem de acompanhamento via WhatsApp.', icon: '💬', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
  { label: 'Reunião Realizada', text: 'Reunião de alinhamento técnico realizada com sucesso.', icon: '✅', color: 'bg-blue-50 text-blue-600 border-blue-100' },
  { label: 'Aguardando Definição', text: 'Cliente analisando escopo técnico / proposta comercial.', icon: '⏳', color: 'bg-amber-50 text-amber-600 border-amber-100' },
];

const formatDate = (str) => {
  if (!str) return '';
  const d = new Date(str.replace(' ', 'T'));
  return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const WP_RESET = { border: 'none', boxShadow: 'none', background: 'transparent', outline: 'none' };
const INPUT_INNER = "flex-1 py-3.5 pr-5 bg-transparent outline-none text-slate-800 dark:text-white font-semibold text-[14px] placeholder:text-slate-300 min-w-0 focus:ring-0";

const IconField = ({ label, icon, children }) => (
  <div>
    <label className="block text-[11px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-2">{label}</label>
    <div className="flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[18px] focus-within:bg-white dark:bg-slate-900 focus-within:ring-4 focus-within:ring-indigo-100 focus-within:border-indigo-400 transition-all shadow-sm">
      <span className="pl-4 pr-2 text-slate-400 flex-shrink-0">{icon}</span>
      {children}
    </div>
  </div>
);

export const ScheduleModal = ({ lead, onClose }) => {
  const [pending, setPending] = useState([]);
  const [history, setHistory] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loadingHist, setLoadingHist] = useState(true);
  const [tab, setTab] = useState('historico');
  const [form, setForm] = useState({ text_desc: '', remind_at: '' });

  useEffect(() => {
    if (lead) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [lead]);

  const clientId = lead?.client_id || lead?.id;

  const fetchPending = async () => {
    try {
      const res = await fetch(`${window.AcroCRMData.apiUrl}/clients/${clientId}/reminders`, {
        headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
      });
      const data = await res.json();
      setPending(Array.isArray(data) ? data : []);
    } catch (e) {}
  };

  const fetchHistory = async () => {
    setLoadingHist(true);
    try {
      const res = await fetch(`${window.AcroCRMData.apiUrl}/clients/${clientId}/timeline`, {
        headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
      });
      const data = await res.json();
      setHistory(Array.isArray(data) ? data : []);
    } catch (e) {} finally {
      setLoadingHist(false);
    }
  };

  useEffect(() => {
    fetchPending();
    fetchHistory();
    const now = new Date();
    now.setHours(now.getHours() + 1, 0, 0, 0);
    setForm(f => ({ ...f, remind_at: now.toISOString().slice(0, 16) }));
  }, [clientId]);

  const handleQuickAction = async (text) => {
    setSaving(true);
    try {
      await fetch(`${window.AcroCRMData.apiUrl}/clients/${clientId}/timeline`, {
        method: 'POST',
        headers: { 'X-WP-Nonce': window.AcroCRMData.nonce, 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: text, type: 'nota' })
      });
      fetchHistory();
    } catch (e) {} finally {
      setSaving(false);
    }
  };

  const handleSaveRemind = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch(`${window.AcroCRMData.apiUrl}/clients/${clientId}/reminders`, {
        method: 'POST',
        headers: { 'X-WP-Nonce': window.AcroCRMData.nonce, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text_desc: form.text_desc, remind_at: form.remind_at })
      });
      setForm(f => ({ ...f, text_desc: '' }));
      fetchPending();
      setTab('historico');
    } catch (e) {} finally {
      setSaving(false);
    }
  };

  const markReminderDone = async (id) => {
    try {
      await fetch(`${window.AcroCRMData.apiUrl}/reminders/${id}/status`, {
        method: 'PUT',
        headers: { 'X-WP-Nonce': window.AcroCRMData.nonce, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'done' })
      });
      fetchPending();
    } catch (e) {}
  };

  if (!lead) return null;

  return (
    <div className="fixed inset-0 z-[20000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-[40px] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-indigo-100/60 dark:bg-slate-950 px-8 py-6 flex items-center justify-between shrink-0 border-b border-indigo-100 dark:border-slate-800/80">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" /></svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-indigo-950 dark:text-white">{lead.name}</h3>
              <p className="text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest mt-1">Histórico e Agendamentos</p>
            </div>
          </div>
          <button onClick={onClose} className="text-indigo-400/80 hover:text-indigo-600 dark:text-white/50 dark:hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div className="flex gap-1 p-2 bg-slate-50 dark:bg-slate-800 shrink-0">
          <button onClick={() => setTab('historico')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest ${tab === 'historico' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Linha do Tempo</button>
          <button onClick={() => setTab('novo')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest ${tab === 'novo' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-400'}`}>+ Agendar</button>
        </div>

        <div className="overflow-y-auto flex-1 custom-scrollbar p-8">
          {tab === 'historico' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-2">
                {QUICK_ACTIONS.map((a, i) => (
                  <button key={i} onClick={() => handleQuickAction(a.text)} className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all hover:scale-105 ${a.color}`}>
                    <span className="text-lg">{a.icon}</span>
                    <span className="text-[10px] font-black uppercase tracking-tight leading-none">{a.label}</span>
                  </button>
                ))}
              </div>

              {pending.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest pl-1">Compromissos Pendentes</h4>
                  {pending.map(r => (
                    <div key={r.id} className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100 flex items-center justify-between">
                      <div>
                        <p className="text-[12px] font-bold text-slate-800">{r.text_desc}</p>
                        <p className="text-[10px] text-indigo-600 font-bold mt-1 uppercase">{formatDate(r.remind_at)}</p>
                      </div>
                      <button onClick={() => markReminderDone(r.id)} className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-emerald-500 shadow-sm"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M5 13l4 4L19 7"/></svg></button>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Histórico Completo</h4>
                {loadingHist ? <p className="text-center py-10 text-slate-400 font-bold">Carregando histórico...</p> : history.map((h, i) => (
                  <div key={i} className="flex gap-4 relative">
                    {i < history.length - 1 && <div className="absolute left-[15px] top-[30px] bottom-[-20px] w-0.5 bg-slate-100"></div>}
                    <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-sm z-10">{TYPE_ICONS[h.interaction_type]?.icon || '📝'}</div>
                    <div className="flex-1 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800/50">
                      <p className="text-[13px] font-bold text-slate-800 dark:text-white">{h.description}</p>
                      <p className="text-[10px] text-slate-400 font-black mt-2 uppercase">{formatDate(h.created_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveRemind} className="space-y-6">
              <IconField label="Data e Hora" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" /></svg>}>
                <input type="datetime-local" value={form.remind_at} onChange={e => setForm(f => ({ ...f, remind_at: e.target.value }))} className={INPUT_INNER} style={WP_RESET} required />
              </IconField>
              <IconField label="Motivo do Contato" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>}>
                <input type="text" value={form.text_desc} onChange={e => setForm(f => ({ ...f, text_desc: e.target.value }))} placeholder="Ex: Enviar orçamento final" className={INPUT_INNER} style={WP_RESET} required />
              </IconField>
              <button type="submit" disabled={saving} className="w-full py-5 rounded-[22px] bg-indigo-600 text-white font-black text-[11px] uppercase tracking-widest shadow-xl hover:bg-black transition-all">
                {saving ? 'SALVANDO...' : 'CONFIRMAR AGENDAMENTO'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
