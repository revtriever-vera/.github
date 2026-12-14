import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@/index.css';
import { I18nProvider } from '@/app/providers/i18n-provider';
import { AssistantComposer } from '@/features/assistant/components/assistant-composer';
import { BillingContext } from '@/shared/lib/billing/billing-context';
import { i18n } from '@/shared/lib/i18n';

const params = new URLSearchParams(location.search);
const paused = params.has('paused');
i18n.changeLanguage(params.has('en') ? 'en' : 'pt-BR');
const usage = paused ? { state: 'paused', usedBps: 10000, resetsAt: '2026-12-01T03:00:00.000Z' } : null;
const billing = {
  isLoading: false, mode: 'hosted', plan: 'premium', canManage: true, usage: null, trial: null,
  subscriptionStatus: 'active', graceEndsAt: null, openInvoice: null,
  featureState: () => (paused ? 'paused' : 'available'), refresh: async () => {}, payInvoice: async () => {},
};

function Composer() {
  const inputRef = useRef(null);
  const [sent, send] = useState([]);
  return <main style={{ maxWidth: 480, margin: '0 auto' }}>
    <AssistantComposer inputRef={inputRef} usage={usage} busy={false} canAttach={!paused}
      onSend={(text, file) => send([...sent, file ? `${text} [${file.name}]` : text])} />
    <output><ol>{sent.map((text, index) => <li key={index} style={{ whiteSpace: 'pre-wrap' }}>{text}</li>)}</ol></output>
  </main>;
}

createRoot(document.getElementById('root')).render(
  <I18nProvider><BillingContext value={billing}><Composer /></BillingContext></I18nProvider>,
);
