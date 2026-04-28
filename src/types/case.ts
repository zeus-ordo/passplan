import type { z } from 'zod';

import { caseSchema } from '@/lib/schema/case-schema';

export type CaseDraft = z.infer<typeof caseSchema>;
