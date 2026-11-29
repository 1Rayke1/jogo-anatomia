import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import type { DocumentRecord } from '../types';

export function useDocuments() {
  const documents = useLiveQuery(
    () => db.documents.orderBy('importedAt').reverse().toArray(),
    [],
  );

  return {
    documents: (documents ?? []) as DocumentRecord[],
    isLoading: documents === undefined,
  };
}

export function useDocument(id: string | undefined) {
  const document = useLiveQuery(
    () => (id ? db.documents.get(id) : undefined),
    [id],
  );
  return {
    document: (document ?? undefined) as DocumentRecord | undefined,
    isLoading: id !== undefined && document === undefined,
  };
}
