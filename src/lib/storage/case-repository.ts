import type { CaseDraft } from '@/types/case';

export interface CaseRepository {
  create(input: CaseDraft): Promise<CaseDraft>;
  getById(id: string): Promise<CaseDraft | null>;
  update(id: string, input: CaseDraft): Promise<CaseDraft>;
  list(): Promise<CaseDraft[]>;
}
