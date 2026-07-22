'use client';

import { useState } from 'react';

type State = 'idle' | 'loading' | 'done' | 'error';

/** Tier B — on-demand AI narrative. Not automatic on every load (spec section 8). */
export function InsightsPanel() {
  const [state, setState] = useState<State>('idle');
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  async function generate() {
    setState('loading');
    setError('');
    try {
      const res = await fetch('/api/insights', { method: 'POST' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Something went wrong.');
      setText(json.insight as string);
      setState('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setState('error');
    }
  }

  return (
    <div className="panel">
      <div className="panel-head">
        <h3>Why this worked</h3>
        <button className="btn btn-primary" onClick={generate} disabled={state === 'loading'}>
          {state === 'loading' ? 'Thinking…' : state === 'done' ? 'Regenerate' : 'Generate insight'}
        </button>
      </div>
      {state === 'idle' && (
        <p className="n-note">A quick AI read on what&apos;s driving your best posts — generated on demand, not automatically.</p>
      )}
      {state === 'loading' && (
        <div>
          <div className="skeleton" style={{ width: '92%' }} />
          <div className="skeleton" style={{ width: '85%' }} />
          <div className="skeleton" style={{ width: '70%' }} />
        </div>
      )}
      {state === 'error' && <p className="ai-error">{error}</p>}
      {state === 'done' && <div className="ai-panel-body">{text}</div>}
    </div>
  );
}
