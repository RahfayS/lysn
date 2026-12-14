import React, { useEffect, useRef, useState } from 'react';

export default function AddTrialDialog({ window: selectedWindow, trials, duration, busy, error, onClose, onListen, onSubmit }) {
  const dialog = useRef(null);
  const [start, setStart] = useState(selectedWindow.t0.toFixed(3));
  const [end, setEnd] = useState(selectedWindow.t1.toFixed(3));
  const [trialId, setTrialId] = useState(trials.find(t => t.available)?.id || '');
  const trial = trials.find(t => t.id === trialId);
  const a = Number(start), z = Number(end);
  const valid = start !== '' && end !== '' && Number.isFinite(a) && Number.isFinite(z) && a >= 0 && z <= duration && z - a >= .1 - 1e-9;
  useEffect(() => { dialog.current.showModal(); }, []);
  return (
    <dialog ref={dialog} className="add-trial-dialog" aria-labelledby="add-trial-title" aria-busy={busy}
      onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}>
      <form onSubmit={e => { e.preventDefault(); if (valid && trial?.available && !busy) onSubmit(trialId, a, z); }}>
        <h2 id="add-trial-title">Add trial from selection</h2>
        <p>Choose a missing trial. Its supplied transcript will be aligned to this audio and saved to Streamlit.</p>
        <fieldset disabled={busy}>
          <div className="add-trial-times">
            <label>Start (seconds)<input type="number" min="0" max={duration} step="0.001" value={start} onChange={e => setStart(e.target.value)} required /></label>
            <label>End (seconds)<input type="number" min="0" max={duration} step="0.001" value={end} onChange={e => setEnd(e.target.value)} required /></label>
          </div>
          <div className="add-trial-preview">
            <span>{valid ? `${(z - a).toFixed(3)} seconds selected` : 'Select at least 0.100 seconds within the recording.'}</span>
            <button type="button" className="btn" disabled={!valid} onClick={() => onListen(a, z)}>Listen to selection</button>
          </div>
          <label>Available trial<select value={trialId} onChange={e => setTrialId(e.target.value)} required autoFocus>
            {!trials.some(t => t.available) && <option value="">No available trials</option>}
            {trials.map(t => <option key={t.id} value={t.id} disabled={!t.available}>{t.label}{t.available ? '' : ` — ${t.reason}`}</option>)}
          </select></label>
          <div className="add-trial-transcript"><strong>Supplied transcript</strong><p>{trial?.text || 'No matching participant line is available.'}</p></div>
        </fieldset>
        {error && <p className="add-trial-error" role="alert">{error}</p>}
        {busy && <p role="status">Aligning the selected audio with MFA… Your trial will be saved only after alignment succeeds.</p>}
        <div className="add-trial-actions">
          <button type="button" className="btn" disabled={busy} onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-export" disabled={busy || !valid || !trial?.available}>{busy ? 'Aligning and saving…' : 'Align and save trial'}</button>
        </div>
      </form>
    </dialog>
  );
}
