import { FileCaseRepository } from '@/lib/storage/file-case-repository';
import type { CaseRepository } from '@/lib/storage/case-repository';

export function getStorageConfiguration() {
  return {
    mode: 'file-system' as const,
    futureModes: ['database', 'object-storage'] as const,
    note: 'The current production path uses file-based case storage. Database and object-storage adapters should plug in here later.',
  };
}

export function createCaseRepository(): CaseRepository {
  return new FileCaseRepository();
}
