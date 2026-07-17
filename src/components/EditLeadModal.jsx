import React, { useState, useEffect } from 'react';

const WP_RESET = { border: 'none', boxShadow: 'none', background: 'transparent', outline: 'none' };
const INPUT_INNER = "flex-1 py-3.5 pr-5 bg-transparent outline-none text-slate-800 dark:text-white font-semibold text-[14px] placeholder:text-slate-300 min-w-0";

const IconField = ({ label, icon, children }) => (
  <div>
    <label className="block text-[11px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-2">{label}</label>
    <div className="flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[18px] focus-within:bg-white dark:bg-slate-900 focus-within:ring-4 focus-within:ring-indigo-100 focus-within:border-indigo-400 transition-all shadow-sm">
      <span className="pl-4 pr-2 text-slate-400 flex-shrink-0">{icon}</span>
      {children}
    </div>
  </div>
);

import { ProposalGenerator } from './ProposalGenerator';

export const EditLeadModal = ({ lead, onClose, onSaved }) => {
  const [showProposal, setShowProposal] = useState(false);
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', company: '', role_title: '', segment: '',
    project_type: '', tech_stack: '', estimated_hours: '', value: '',
    temperature: 'morno', project_desc: '', is_active: 1, owner_id: 0
  });
  const [projectTypes, setProjectTypes] = useState([]);
  const [eligibleUsers, setEligibleUsers] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (lead) {
      document.body.style.overflow = 'hidden';
      loadInitialData();
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [lead]);

  const loadInitialData = async () => {
    try {
      // Load Services (Project Types)
      const servicesRes = await fetch(`${window.AcroCRMData.apiUrl}/services`, {
        headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
      });
      const servicesData = await servicesRes.json();
      if (Array.isArray(servicesData)) {
        setProjectTypes(servicesData.map(s => s.name));
      }

      // Load Users for attribution
      const usersRes = await fetch(`${window.AcroCRMData.apiUrl}/users`, {
        headers: { 'X-WP-Nonce': window.AcroCRMData.nonce }
      });
      const usersData = await usersRes.json();
      setEligibleUsers(usersData || []);

    } catch (e) {
      console.error("Erro ao carregar dados iniciais:", e);
    }
  };

  useEffect(() => {
    if (lead) {
      setFormData({
        name: lead.name || '',
        email: lead.email || '',
        phone: lead.phone || '',
        company: lead.company || '',
        role_title: lead.role_title || '',
        segment: lead.segment || '',
        project_type: lead.project_type || '',
        tech_stack: lead.tech_stack || '',
        estimated_hours: lead.estimated_hours || '',
        value: lead.value ? maskCurrency(String(lead.value * 100)) : '',
        temperature: lead.temperature || 'morno',
        project_desc: lead.project_desc || '',
        is_active: lead.is_active !== undefined ? Number(lead.is_active) : 1,
        owner_id: lead.owner_id || 0
      });
    }
  }, [lead]);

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

  const maskCurrency = (v) => {
    let value = v.replace(/\D/g, "");
    value = (Number(value) / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
    return value;
  };

  const set = (field, val) => {
    if (field === 'phone') val = maskPhone(val);
    if (field === 'value') val = maskCurrency(val);
    setFormData(f => ({ ...f, [field]: val }));
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${window.AcroCRMData.apiUrl}/leads/${lead.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': window.AcroCRMData.nonce
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        onSaved();
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!lead) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[40px] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-indigo-100/60 dark:bg-slate-950 px-8 py-6 flex items-center justify-between shrink-0 border-b border-indigo-100 dark:border-slate-800/80">
          <div>
            <h3 className="text-xl font-bold text-indigo-950 dark:text-white">Editar Lead</h3>
            <p className="text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest mt-1">Lead ID: #{lead.id}</p>
          </div>
          <button onClick={onClose} className="text-indigo-400/80 hover:text-indigo-600 dark:text-white/50 dark:hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 overflow-y-auto custom-scrollbar space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <IconField label="Nome Completo" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>}>
              <input type="text" value={formData.name} onChange={e => set('name', e.target.value)} placeholder="Ex: Lucas Mendes" className={INPUT_INNER} style={WP_RESET} required />
            </IconField>
            <IconField label="WhatsApp / Celular" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>}>
              <input type="tel" value={formData.phone} onChange={e => set('phone', e.target.value)} placeholder="(27) 99999-0000" className={INPUT_INNER} style={WP_RESET} required />
            </IconField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <IconField label="Empresa" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>}>
              <input type="text" value={formData.company} onChange={e => set('company', e.target.value)} placeholder="Nome da Empresa" className={INPUT_INNER} style={WP_RESET} />
            </IconField>
            <IconField label="E-mail Corporativo" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>}>
              <input type="email" value={formData.email} onChange={e => set('email', e.target.value)} placeholder="email@empresa.com" className={INPUT_INNER} style={WP_RESET} />
            </IconField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <IconField label="Tipo de Serviço" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg>}>
              <select value={formData.project_type} onChange={e => set('project_type', e.target.value)} className={INPUT_INNER} style={WP_RESET}>
                <option value="">Selecione o Tipo...</option>
                {projectTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </IconField>
            <IconField label="Valor Estimado" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}>
              <input type="text" value={formData.value} onChange={e => set('value', e.target.value)} placeholder="R$ 0,00" className={INPUT_INNER} style={WP_RESET} />
            </IconField>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <IconField label="Detalhes / Observações" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>}>
              <input type="text" value={formData.tech_stack} onChange={e => set('tech_stack', e.target.value)} placeholder="Informações complementares" className={INPUT_INNER} style={WP_RESET} />
            </IconField>
            
            {(window.AcroCRMData.userRole === 'administrator' || window.AcroCRMData.userRole === 'acro_manager') && (
              <IconField label="Responsável" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}>
                <select value={formData.owner_id} onChange={e => set('owner_id', e.target.value)} className={INPUT_INNER} style={WP_RESET}>
                  <option value="0">Sem Atribuição</option>
                  {eligibleUsers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </IconField>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <IconField label="Status do Lead" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
              <select value={formData.is_active} onChange={e => set('is_active', Number(e.target.value))} className={INPUT_INNER} style={WP_RESET}>
                <option value={1}>Ativo</option>
                <option value={0}>Inativo / Perdido</option>
              </select>
            </IconField>
            <IconField label="Temperatura" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.99 7.99 0 0120 13a7.98 7.98 0 01-2.343 5.657z"/></svg>}>
              <select value={formData.temperature} onChange={e => set('temperature', e.target.value)} className={INPUT_INNER} style={WP_RESET}>
                <option value="frio">Frio</option>
                <option value="morno">Morno</option>
                <option value="quente">Quente</option>
              </select>
            </IconField>
          </div>

          <IconField label="Descrição do Serviço" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 6h16M4 12h16M4 18h7"/></svg>}>
            <textarea value={formData.project_desc} onChange={e => set('project_desc', e.target.value)} placeholder="Detalhes do serviço, entregas previstas, informações relevantes para a proposta comercial..." rows={3} className={INPUT_INNER} style={WP_RESET}></textarea>
          </IconField>

          <div className="flex gap-4 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-4 rounded-[20px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold uppercase tracking-widest text-[11px] hover:bg-slate-200 transition-all">Cancelar</button>
            <button type="submit" disabled={saving} className="flex-[2] py-4 rounded-[20px] bg-indigo-600 text-white font-bold uppercase tracking-widest text-[11px] hover:bg-black shadow-xl  transition-all">
              {saving ? 'SALVANDO...' : 'SALVAR ALTERAÇÕES'}
            </button>
          </div>
        </form>
      </div>
      {showProposal && <ProposalGenerator lead={lead} onClose={() => setShowProposal(false)} />}
    </div>
  );
};
