import { useMemo, useRef, useState } from 'react';
import {
  FileText, Save, Eraser, Download, Eye, Columns2, PenLine, Plus, CheckCircle2,
  Sparkles, Bold, Heading2, Sigma,
} from 'lucide-react';
import { useStoredState } from '../lib/storage.js';
import { renderMarkdown } from '../lib/markdown.js';

const MODES = [
  { id: 'edit', label: 'Éditer', icon: PenLine },
  { id: 'split', label: 'Scindé', icon: Columns2 },
  { id: 'preview', label: 'Aperçu', icon: Eye },
];

export default function NotesPanel({ chapter }) {
  const [notes, setNotes] = useStoredState('notes', {});
  const [mode, setMode] = useState('edit');
  const taRef = useRef(null);
  const content = notes[chapter.id] || '';
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const previewHtml = useMemo(() => renderMarkdown(content), [content]);

  const setContent = (val) => setNotes((prev) => ({ ...(prev || {}), [chapter.id]: val }));

  const insertText = (before, after = '', placeholder = '') => {
    const ta = taRef.current;
    const start = ta ? ta.selectionStart : content.length;
    const end = ta ? ta.selectionEnd : content.length;
    const selected = content.slice(start, end);
    const middle = selected || placeholder;
    const next = content.slice(0, start) + before + middle + after + content.slice(end);
    setContent(next);
    if (ta) {
      requestAnimationFrame(() => {
        ta.focus();
        const pos = start + before.length + middle.length + after.length;
        ta.setSelectionRange(pos, pos);
      });
    }
  };

  const insertTemplate = () => {
    const tpl = chapter.noteTemplate || '';
    const ta = taRef.current;
    if (!content.trim()) {
      setContent(tpl);
    } else if (ta) {
      const start = ta.selectionStart ?? content.length;
      const end = ta.selectionEnd ?? content.length;
      const sep = content.slice(0, start).endsWith('\n') ? '\n' : '\n\n';
      const next = content.slice(0, start) + sep + tpl + '\n' + content.slice(end);
      setContent(next);
      requestAnimationFrame(() => ta.focus());
    } else {
      setContent(content + '\n\n' + tpl + '\n');
    }
  };

  const clearNotes = () => {
    if (!content.trim()) return;
    if (window.confirm('Effacer toutes les notes de ce chapitre ? Cette action est définitive.')) {
      setContent('');
    }
  };

  const exportNotes = () => {
    const title = `# Notes — ${chapter.title}\n\n`;
    const body = content.trim() ? content : chapter.noteTemplate || '';
    const blob = new Blob([content.trim() ? content : title + body], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ro-academy-ch${chapter.number}-notes.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const editor = (
    <div className="notes-pane flex flex-col min-h-0 min-w-0">
      <textarea
        ref={taRef}
        className="textarea flex-1 min-h-0 w-full"
        style={{ height: '100%', borderRadius: 0, borderTop: 'none', borderBottom: 'none', borderLeft: 'none' }}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={`Écris ta fiche de révision pour « ${chapter.title} »…\n\n## Idées clés\n- ...\n\n## Formules\n$$Z_{\\max} = ...$$\n\n## Erreurs à éviter\n- ...`}
        spellCheck="false"
        aria-label={`Notes Markdown du chapitre ${chapter.number}`}
      />
    </div>
  );

  const preview = (
    <div className="notes-pane min-h-0 min-w-0 overflow-y-auto p-4">
      {content.trim() ? (
        <div className="md" dangerouslySetInnerHTML={{ __html: previewHtml }} />
      ) : (
        <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center mb-3"
            style={{ background: 'color-mix(in srgb, var(--c-accent) 12%, transparent)', color: 'var(--c-accent)' }}
          >
            <FileText size={20} />
          </div>
          <div className="text-[13px] font-bold text-ink">Votre fiche est vide</div>
          <p className="text-[12px] text-mut mt-1 max-w-[300px] leading-relaxed">
            Commencez à écrire en Markdown ou insérez le modèle de fiche pour ce chapitre. Le rendu des formules KaTeX apparaît ici.
          </p>
          <button type="button" className="btn btn-primary btn-xs mt-3" onClick={() => { insertTemplate(); if (mode === 'preview') setMode('split'); }}>
            <Sparkles size={13} /> Insérer le modèle de fiche
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* En-tête notes */}
      <div className="flex-none px-3.5 pt-3 pb-2.5 border-b border-line space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[12.5px] font-bold text-ink flex items-center gap-1.5">
              <FileText size={14} style={{ color: 'var(--c-accent)' }} />
              Bloc-notes Markdown
            </div>
            <div className="text-[10.5px] text-mut mt-0.5 truncate">Chapitre {chapter.number} · {chapter.title}</div>
          </div>
          <span
            className="chip shrink-0"
            style={{ color: 'var(--c-good)', borderColor: 'color-mix(in srgb, var(--c-good) 35%, transparent)', background: 'color-mix(in srgb, var(--c-good) 9%, transparent)' }}
            title="Les notes sont enregistrées automatiquement dans le stockage local du navigateur"
          >
            <CheckCircle2 size={11} /> Enregistré
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button type="button" className="btn btn-xs" onClick={insertTemplate} title="Insérer le modèle de fiche à la position du curseur">
            <Sparkles size={12} /> Modèle de fiche
          </button>
          <button type="button" className="btn btn-xs" onClick={exportNotes} title="Télécharger vos notes au format Markdown">
            <Download size={12} /> Exporter .md
          </button>
          <button type="button" className="btn btn-xs btn-ghost" onClick={clearNotes} disabled={!content.trim()} title="Effacer les notes de ce chapitre" style={!content.trim() ? { opacity: 0.45, cursor: 'default' } : undefined}>
            <Eraser size={12} /> Effacer
          </button>
          <span className="ml-auto text-[10.5px] font-mono text-mut">{wordCount} mot{wordCount > 1 ? 's' : ''} · {content.length} car.</span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="seg" role="tablist" aria-label="Mode d’affichage des notes">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={mode === m.id ? 'is-active' : ''}
                onClick={() => setMode(m.id)}
                title={m.label}
              >
                <m.icon size={12} />
                <span className="text-[11.5px]">{m.label}</span>
              </button>
            ))}
          </div>
          {mode !== 'preview' && (
            <div className="flex items-center gap-1 ml-auto">
              <button type="button" className="tool-btn w-7! h-7!" title="Gras (**texte**)" onClick={() => insertText('**', '**', 'texte en gras')}>
                <Bold size={13} />
              </button>
              <button type="button" className="tool-btn w-7! h-7!" title="Titre (## Titre)" onClick={() => insertText('\n## ', '\n', 'Titre')}>
                <Heading2 size={14} />
              </button>
              <button type="button" className="tool-btn w-7! h-7!" title="Maths en ligne ($...$)" onClick={() => insertText('$', '$', 'x_1')}>
                <Sigma size={13} />
              </button>
              <button type="button" className="tool-btn w-7! h-7!" title="Bloc maths ($$...$$)" onClick={() => insertText('\n$$\n', '\n$$\n', 'Z_{\\max} = ...')}>
                <span className="font-mono text-[10px] font-bold">$$</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Zone d'édition / aperçu */}
      <div className={`flex-1 min-h-0 notes-grid ${mode === 'split' ? 'is-split' : ''}`}>
        {mode === 'edit' && editor}
        {mode === 'preview' && preview}
        {mode === 'split' && (
          <>
            {editor}
            {preview}
          </>
        )}
      </div>
    </div>
  );
}
