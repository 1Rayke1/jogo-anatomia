import { useMemo, useState } from 'react';
import { useDocuments } from '../hooks/useDocuments';
import type { DocumentRecord } from '../types';
import { DocumentCard } from '../components/DocumentCard';
import { ImportModal } from '../components/ImportModal';
import { IconLibrary, IconSearch, IconUpload } from '../components/Icons';

interface Props {
  onOpenDocument: (id: string) => void;
  onDeleteRequest: (doc: DocumentRecord) => void;
}

export function MaterialsPage({ onOpenDocument, onDeleteRequest }: Props) {
  const { documents, isLoading } = useDocuments();
  const [importOpen, setImportOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'recent' | 'name' | 'pages'>('recent');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = documents.filter((d) => d.name.toLowerCase().includes(q));
    if (sort === 'recent') {
      list = [...list].sort((a, b) => (b.importedAt || '').localeCompare(a.importedAt || ''));
    } else if (sort === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    } else if (sort === 'pages') {
      list = [...list].sort((a, b) => b.pageCount - a.pageCount || (b.importedAt || '').localeCompare(a.importedAt || ''));
    }
    return list;
  }, [documents, query, sort]);

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">Meus materiais</h1>
          <p className="page-subtitle">Gerencie seus PDFs de Anatomia e abra um material para estudar.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setImportOpen(true)}>
          <IconUpload width={18} height={18} />
          Importar PDF
        </button>
      </header>

      <div className="toolbar">
        <div className="search-wrap">
          <IconSearch className="search-icon" />
          <input
            className="input"
            type="search"
            placeholder="Buscar por nome do material..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar material por nome"
          />
        </div>
        <select
          className="sort-select"
          value={sort}
          onChange={(e) => setSort(e.target.value as 'recent' | 'name' | 'pages')}
          aria-label="Ordenar materiais"
        >
          <option value="recent">Mais recentes</option>
          <option value="name">Nome (A-Z)</option>
          <option value="pages">Mais páginas</option>
        </select>
      </div>

      {isLoading ? (
        <div className="empty-state"><p>Carregando materiais...</p></div>
      ) : documents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><IconLibrary width={26} height={26} /></div>
          <h3>Sua biblioteca está vazia</h3>
          <p>Importe seu primeiro PDF para começar. Seus materiais ficarão salvos neste dispositivo.</p>
          <button className="btn btn-primary" onClick={() => setImportOpen(true)}>
            <IconUpload width={18} height={18} />
            Importar primeiro PDF
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><IconSearch width={26} height={26} /></div>
          <h3>Nenhum material encontrado</h3>
          <p>Tente buscar por outro nome ou limpe o filtro de busca.</p>
          <button className="btn btn-secondary" onClick={() => setQuery('')}>Limpar busca</button>
        </div>
      ) : (
        <>
          <div className="section-header">
            <span className="section-meta">{filtered.length} {filtered.length === 1 ? 'material' : 'materiais'}</span>
          </div>
          <div className="doc-grid">
            {filtered.map((doc) => (
              <DocumentCard key={doc.id} doc={doc} onOpen={onOpenDocument} onDelete={onDeleteRequest} />
            ))}
          </div>
        </>
      )}

      <ImportModal open={importOpen} onClose={() => setImportOpen(false)} onImported={() => {}} />
    </div>
  );
}
