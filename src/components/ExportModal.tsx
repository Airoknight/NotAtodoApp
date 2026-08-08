import React, { useState, useMemo, useRef } from 'react';
import { Download, Upload, Copy, Check, FileText, Sparkles, RefreshCw, Layers } from 'lucide-react';
import type { TodoItem, WYDLog, ExportFormat, ExportDateRange, ExportFilter } from '../types';
import { 
  filterLogsByDateRange, 
  generateMarkdownExport, 
  generateTextExport, 
  generateJsonExport, 
  generateLLMPrompt,
  generateTodoBackupJson,
  parseAndValidateTodoPackage,
  generateLLMTaskCreationPrompt,
  downloadFile 
} from '../utils/exporter';

interface ExportModalProps {
  todos: TodoItem[];
  wydLogs: WYDLog[];
  onImportTodos: (newTodos: TodoItem[], mode: 'append' | 'replace') => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ todos, wydLogs, onImportTodos }) => {
  const [format, setFormat] = useState<ExportFormat>('md');
  const [dateRange, setDateRange] = useState<ExportDateRange>('this-week');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedTaskGenPrompt, setCopiedTaskGenPrompt] = useState(false);

  // Import states
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [importStatus, setImportStatus] = useState<{ success: boolean; message: string } | null>(null);

  const filter: ExportFilter = useMemo(() => ({
    format,
    dateRange,
    customStartDate: customStart,
    customEndDate: customEnd
  }), [format, dateRange, customStart, customEnd]);

  const { filteredTodos, filteredWYD, startDateStr, endDateStr } = useMemo(() => {
    return filterLogsByDateRange(todos, wydLogs, filter);
  }, [todos, wydLogs, filter]);

  const generatedContent = useMemo(() => {
    if (format === 'md') {
      return generateMarkdownExport(filteredTodos, filteredWYD, startDateStr, endDateStr);
    } else if (format === 'txt') {
      return generateTextExport(filteredTodos, filteredWYD, startDateStr, endDateStr);
    } else {
      return generateJsonExport(filteredTodos, filteredWYD, startDateStr, endDateStr);
    }
  }, [filteredTodos, filteredWYD, startDateStr, endDateStr, format]);

  const handleDownloadLogs = () => {
    const filename = `activity_log_${startDateStr}_to_${endDateStr}.${format}`;
    const mime = format === 'json' ? 'application/json' : 'text/markdown';
    downloadFile(generatedContent, filename, mime);
  };

  const handleDownloadTodoBackup = () => {
    const backupJson = generateTodoBackupJson(todos);
    const filename = `focuspulse_todos_backup_${new Date().toISOString().slice(0, 10)}.json`;
    downloadFile(backupJson, filename, 'application/json');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const imported = parseAndValidateTodoPackage(content);
        onImportTodos(imported, importMode);
        setImportStatus({
          success: true,
          message: `Successfully ${importMode === 'replace' ? 'replaced' : 'imported'} ${imported.length} scheduled ToDo(s)!`
        });
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'Failed to parse JSON file.';
        setImportStatus({
          success: false,
          message: `Import Error: ${errMsg}`
        });
      }
    };
    reader.readAsText(file);
    if (e.target) e.target.value = '';
  };

  const handleCopyLLMPrompt = () => {
    const mdContent = generateMarkdownExport(filteredTodos, filteredWYD, startDateStr, endDateStr);
    const fullPrompt = generateLLMPrompt(mdContent);
    navigator.clipboard.writeText(fullPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2500);
  };

  const handleCopyTaskGenPrompt = () => {
    const prompt = generateLLMTaskCreationPrompt();
    navigator.clipboard.writeText(prompt);
    setCopiedTaskGenPrompt(true);
    setTimeout(() => setCopiedTaskGenPrompt(false), 2500);
  };

  return (
    <div className="animate-slide-up">
      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Download color="var(--accent-primary)" />
          <span>Import / Export & LLM Data Hub</span>
        </h2>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Backup your tasks, auto-create ToDos from uploaded JSON files, or export logs formatted for ChatGPT / Claude.
        </p>
      </div>

      {/* SECTION 1: TODO IMPORT & BACKUP */}
      <div className="glass-panel" style={{
        borderRadius: 'var(--radius-lg)',
        padding: '24px',
        marginBottom: '24px',
        borderLeft: '4px solid var(--accent-purple)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers color="var(--accent-purple)" size={20} />
            <span>ToDo Schedules Import & Backup</span>
          </h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--accent-purple)', background: 'rgba(139, 92, 246, 0.15)', padding: '3px 10px', borderRadius: '12px', fontWeight: 600 }}>
            No Re-creation Needed
          </span>
        </div>

        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
          Export your entire task routine (repeating rules & one-time tasks) to a <code>.json</code> file. Upload it anytime on a new device or app instance to auto-recreate all your scheduled tasks instantly!
        </p>

        {importStatus && (
          <div style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '16px',
            background: importStatus.success ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
            border: `1px solid ${importStatus.success ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
            color: importStatus.success ? '#10b981' : '#f87171',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            {importStatus.success ? <Check size={18} /> : <RefreshCw size={18} />}
            <span>{importStatus.message}</span>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
          {/* Export Todos Button */}
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-glass)' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 6px 0', color: '#fff' }}>
              Export Task Routines
            </h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              Save all your scheduled repeating rules into a backup <code>.json</code> file.
            </p>
            <button className="btn btn-primary" onClick={handleDownloadTodoBackup} style={{ width: '100%', padding: '10px 14px', fontSize: '0.88rem' }}>
              <Download size={16} />
              <span>Export ToDos Backup (.json)</span>
            </button>
          </div>

          {/* Import Todos Button */}
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-glass)' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 6px 0', color: '#fff' }}>
              Auto-Create / Upload ToDos
            </h4>
            
            <div style={{ display: 'flex', gap: '12px', marginBottom: '10px' }}>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'append'}
                  onChange={() => setImportMode('append')}
                />
                <span>Add to Existing</span>
              </label>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'replace'}
                  onChange={() => setImportMode('replace')}
                />
                <span>Replace All</span>
              </label>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              style={{ display: 'none' }}
              onChange={handleFileUpload}
            />

            <button
              className="btn btn-success"
              onClick={() => fileInputRef.current?.click()}
              style={{ width: '100%', padding: '10px 14px', fontSize: '0.88rem' }}
            >
              <Upload size={16} />
              <span>Upload & Auto-Create ToDos</span>
            </button>
          </div>
        </div>

        {/* LLM Task Generation Box */}
        <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-glass)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>
              💡 Want an LLM to generate your schedule?
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Copy our LLM task generator prompt, paste into ChatGPT/Claude, then upload the generated JSON above!
            </div>
          </div>
          <button className="btn btn-secondary" onClick={handleCopyTaskGenPrompt} style={{ fontSize: '0.82rem', padding: '8px 14px' }}>
            {copiedTaskGenPrompt ? <Check size={14} /> : <Copy size={14} />}
            <span>{copiedTaskGenPrompt ? 'Copied Prompt!' : 'Copy LLM Schedule Creator Prompt'}</span>
          </button>
        </div>
      </div>

      {/* SECTION 2: LOG EXPORT & ANALYSIS */}
      <div className="glass-panel" style={{ borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles color="var(--accent-primary)" size={20} />
          <span>Activity & Productivity Log Downloader</span>
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
          {/* Date Range Selector */}
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
              Select Date Range
            </label>
            <select
              className="select"
              value={dateRange}
              onChange={e => setDateRange(e.target.value as ExportDateRange)}
            >
              <option value="this-week">This Week (Mon - Sun)</option>
              <option value="last-7-days">Last 7 Days</option>
              <option value="last-30-days">Last 30 Days</option>
              <option value="all">All Time</option>
              <option value="custom">Custom Date Range</option>
            </select>
          </div>

          {/* Format Selector */}
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
              Select File Format
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              <button
                type="button"
                className={`btn ${format === 'md' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFormat('md')}
                style={{ padding: '10px 4px', fontSize: '0.85rem' }}
              >
                .md (Best)
              </button>
              <button
                type="button"
                className={`btn ${format === 'txt' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFormat('txt')}
                style={{ padding: '10px 4px', fontSize: '0.85rem' }}
              >
                .txt
              </button>
              <button
                type="button"
                className={`btn ${format === 'json' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFormat('json')}
                style={{ padding: '10px 4px', fontSize: '0.85rem' }}
              >
                .json
              </button>
            </div>
          </div>
        </div>

        {/* Custom Date Pickers */}
        {dateRange === 'custom' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '16px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Start Date
              </label>
              <input
                type="date"
                className="input"
                value={customStart}
                onChange={e => setCustomStart(e.target.value)}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                End Date
              </label>
              <input
                type="date"
                className="input"
                value={customEnd}
                onChange={e => setCustomEnd(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '24px', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={handleDownloadLogs} style={{ flex: 1, padding: '12px 20px' }}>
            <Download size={18} />
            <span>Download Activity Log (.{format})</span>
          </button>

          <button className="btn btn-success" onClick={handleCopyLLMPrompt} style={{ flex: 1, padding: '12px 20px' }}>
            {copiedPrompt ? <Check size={18} /> : <Copy size={18} />}
            <span>{copiedPrompt ? 'Copied Prompt to Clipboard!' : 'Copy Analysis Prompt for ChatGPT'}</span>
          </button>
        </div>
      </div>

      {/* Preview Section */}
      <div className="glass-panel" style={{ borderRadius: 'var(--radius-lg)', padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FileText size={18} color="var(--text-secondary)" />
            <span>Generated File Preview ({startDateStr} to {endDateStr})</span>
          </h4>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {filteredTodos.length} ToDos · {filteredWYD.length} WYD entries
          </span>
        </div>

        <pre className="mono" style={{
          background: 'rgba(5, 8, 15, 0.9)',
          padding: '16px',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.82rem',
          color: '#a5b4fc',
          overflowX: 'auto',
          maxHeight: '320px',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          border: '1px solid var(--border-glass)'
        }}>
          {generatedContent}
        </pre>
      </div>
    </div>
  );
};
