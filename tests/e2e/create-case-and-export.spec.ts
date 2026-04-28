import { expect, test } from '@playwright/test';
import PizZip from 'pizzip';

test.beforeEach(async ({ request }) => {
  await request.get('/en');
});

test('edit, preview, ai intake, and blocker flow work for a created case', async ({ page, request }) => {
  const createResponse = await request.post('/api/cases', {
    data: {
      locale: 'en',
      intakeMode: 'manual',
      documentLanguage: 'en',
    },
  });
  const createPayload = (await createResponse.json()) as { id: string };
  const caseId = createPayload.id;

  await page.goto(`/en/cases/${caseId}/edit`);
  await expect(page.getByRole('heading', { name: 'Case editor' })).toBeVisible();

  await page.goto('/en');
  await expect(page.getByRole('heading', { name: 'Recent cases' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Untitled case' }).first()).toBeVisible();
  await page.goto(`/en/cases/${caseId}/edit`);

  await page.getByLabel('Full name').fill('Jane Founder');
  await page.getByLabel('Nationality / region').fill('Taiwan');
  await page.getByLabel('Phone number').fill('+886-912-345-678');

  const getCaseResponse = await request.get(`/api/cases/${caseId}`);
  const currentCasePayload = (await getCaseResponse.json()) as {
    case: Record<string, unknown>;
  };
  const currentCase = currentCasePayload.case as Record<string, unknown>;

  const updatedApplicantCase = {
    ...currentCase,
    applicantProfile: {
      ...(currentCase.applicantProfile as Record<string, unknown>),
      fullName: 'Jane Founder',
      nationalityOrRegion: 'Taiwan',
    },
    contactInfo: {
      ...(currentCase.contactInfo as Record<string, unknown>),
      phoneNumber: '+886-912-345-678',
    },
  };

  await request.put(`/api/cases/${caseId}`, { data: updatedApplicantCase });

  await page.getByPlaceholder('e.g. I want to open a cross-border trade startup in Fukuoka...').fill(
    'I want to build a B2B wellness export support business in Fukuoka.',
  );
  await request.post(`/api/cases/${caseId}/ai/intake`, {
    data: {
      transcript: 'I want to build a B2B wellness export support business in Fukuoka.',
      locale: 'en',
    },
  });

  await request.post(`/api/cases/${caseId}/photo`, {
    data: {
      fileName: 'resume-photo.png',
      mimeType: 'image/png',
      dataUrl:
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9sWwaP8AAAAASUVORK5CYII=',
    },
  });
  const afterPhotoResponse = await request.get(`/api/cases/${caseId}`);
  const afterPhotoPayload = (await afterPhotoResponse.json()) as {
    case: {
      resume?: {
        photoAsset?: {
          fileName?: string;
        };
      };
    };
  };
  expect(afterPhotoPayload.case.resume?.photoAsset?.fileName).toBe('resume-photo.png');

  const afterIntakeResponse = await request.get(`/api/cases/${caseId}`);
  const afterIntakePayload = (await afterIntakeResponse.json()) as {
    case: Record<string, unknown>;
  };
  const afterIntakeCase = afterIntakePayload.case as Record<string, unknown>;

  await request.put(`/api/cases/${caseId}`, {
    data: {
      ...afterIntakeCase,
      localizedContent: {
        ...(afterIntakeCase.localizedContent as Record<string, unknown>),
        ja: {
          ...((afterIntakeCase.localizedContent as { ja: Record<string, unknown> }).ja),
          businessConcept: '日本語プレビューの事業概要',
        },
      },
      businessOutline: {
        ...(afterIntakeCase.businessOutline as Record<string, unknown>),
        summary: 'Detailed business summary for preview.',
      },
      profitPlan: {
        ...(afterIntakeCase.profitPlan as Record<string, unknown>),
        years: {
          ...((afterIntakeCase.profitPlan as { years: Record<string, unknown> }).years),
          year1: {
            ...(((afterIntakeCase.profitPlan as { years: { year1: Record<string, unknown> } }).years).year1),
            sales: 1000,
            grossProfit: 700,
            operatingProfit: 600,
          },
        },
      },
    },
  });

  await page.goto(`/en/cases/${caseId}/preview`);
  await expect(page.getByRole('heading', { name: 'Document preview' })).toBeVisible();
  await expect(page.getByText('Export blockers')).toBeVisible();
  await expect(page.getByText(/Current AI source for this environment/i)).toBeVisible();
  const blockerLink = page.getByRole('link', { name: 'Go fix blockers' });
  await expect(blockerLink).toBeVisible();

  await page.goto(`/en/cases/${caseId}/preview?contentLanguage=ja`);
  await expect(page).toHaveURL(`http://localhost:3002/en/cases/${caseId}/preview?contentLanguage=ja`);
  await expect(page.getByRole('heading', { name: 'Document preview' })).toBeVisible();

  const docxZipResponse = await request.get(`/api/cases/${caseId}/export/docx`);
  expect(docxZipResponse.status()).toBe(200);
  expect(docxZipResponse.headers()['content-type']).toContain('application/zip');
  const docxZip = new PizZip(Buffer.from(await docxZipResponse.body()).toString('binary'));
  expect(Object.keys(docxZip.files).some((name) => name.endsWith('.docx'))).toBe(true);

  const multilingualDocxZipResponse = await request.get(`/api/cases/${caseId}/export/docx?languages=en,ja`);
  expect(multilingualDocxZipResponse.status()).toBe(200);
  const multilingualDocxZip = new PizZip(Buffer.from(await multilingualDocxZipResponse.body()).toString('binary'));
  expect(Object.keys(multilingualDocxZip.files).some((name) => name.startsWith('en/'))).toBe(true);
  expect(Object.keys(multilingualDocxZip.files).some((name) => name.startsWith('ja/'))).toBe(true);

  await blockerLink.click();
  await expect(page).toHaveURL(new RegExp(`/en/cases/${caseId}/edit#financial-plan$`));
});
