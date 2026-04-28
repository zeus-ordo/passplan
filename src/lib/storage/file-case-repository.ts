import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

import { caseSchema } from '@/lib/schema/case-schema';
import type { CaseRepository } from '@/lib/storage/case-repository';
import type { CaseDraft } from '@/types/case';

const CASE_DIRECTORY = join(process.cwd(), 'data', 'cases');

function getCaseFilePath(id: string) {
  return join(CASE_DIRECTORY, `${id}.json`);
}

export class FileCaseRepository implements CaseRepository {
  async create(input: CaseDraft): Promise<CaseDraft> {
    await mkdir(CASE_DIRECTORY, { recursive: true });

    const now = new Date().toISOString();
    const candidate = caseSchema.parse({
      ...input,
      id: input.id || randomUUID(),
      createdAt: input.createdAt || now,
      updatedAt: now,
    });

    await writeFile(getCaseFilePath(candidate.id), JSON.stringify(candidate, null, 2), 'utf8');

    return candidate;
  }

  async getById(id: string): Promise<CaseDraft | null> {
    try {
      const raw = await readFile(getCaseFilePath(id), 'utf8');
      return caseSchema.parse(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  async update(id: string, input: CaseDraft): Promise<CaseDraft> {
    await mkdir(CASE_DIRECTORY, { recursive: true });

    const existing = await this.getById(id);
    const updated = caseSchema.parse({
      ...input,
      id,
      createdAt: existing?.createdAt ?? input.createdAt,
      updatedAt: new Date().toISOString(),
    });

    await writeFile(getCaseFilePath(id), JSON.stringify(updated, null, 2), 'utf8');

    return updated;
  }

  async list(): Promise<CaseDraft[]> {
    await mkdir(CASE_DIRECTORY, { recursive: true });
    const entries = await readdir(CASE_DIRECTORY, { withFileTypes: true });
    const caseFiles = entries.filter((entry) => entry.isFile() && entry.name.endsWith('.json'));
    const cases = await Promise.all(
      caseFiles.map(async (entry) => {
        const raw = await readFile(join(CASE_DIRECTORY, entry.name), 'utf8');
        return caseSchema.parse(JSON.parse(raw));
      }),
    );

    return cases.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }
}
