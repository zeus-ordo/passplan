import { describe, expect, it } from 'vitest';

import { createCaseRepository, getStorageConfiguration } from '@/lib/storage/repository-factory';
import { FileCaseRepository } from '@/lib/storage/file-case-repository';

describe('repository factory', () => {
  it('returns file repository by default', () => {
    const repository = createCaseRepository();

    expect(repository).toBeInstanceOf(FileCaseRepository);
  });

  it('reports the currently configured storage mode', () => {
    const configuration = getStorageConfiguration();

    expect(configuration.mode).toBe('file-system');
    expect(configuration.futureModes).toContain('database');
    expect(configuration.futureModes).toContain('object-storage');
  });
});
