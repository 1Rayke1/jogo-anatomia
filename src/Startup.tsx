import { useEffect, useState } from 'react';
import App from './App';
import { initializeBundledContent } from './lib/bundledBank';

let installation: Promise<void> | undefined;
function initialize() {
  if (!installation) installation = initializeBundledContent().catch(error => { installation = undefined; throw error; });
  return installation;
}

export function Startup() {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let mounted = true;
    initialize().then(() => { if (mounted) setState('ready'); }, () => { if (mounted) setState('error'); });
    return () => { mounted = false; };
  }, [retry]);
  if (state === 'ready') return <App />;
  return <div className="page-container">{state === 'loading' ? <p role="status">Preparando material de Anatomia...</p> : <div role="alert"><p>Não foi possível preparar o material. Verifique a conexão e o espaço disponível.</p><button className="btn btn-primary" onClick={() => { setState('loading'); setRetry(n => n + 1); }}>Tentar novamente</button><button className="btn btn-secondary" onClick={() => setState('ready')}>Abrir aplicativo</button></div>}</div>;
}
