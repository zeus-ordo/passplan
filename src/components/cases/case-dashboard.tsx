'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

import { formatDashboardUpdatedAt } from '@/components/cases/case-dashboard-format';
import { validateCaseDraft } from '@/lib/validation/case-validation';
import type { CaseDraft } from '@/types/case';

type CaseDashboardProps = {
  cases: CaseDraft[];
  locale: string;
};

function getCaseStatus(caseItem: CaseDraft) {
  const validation = validateCaseDraft(caseItem);
  const totalErrors = validation.errors.form1.length + validation.errors.form12.length + validation.errors.form3.length;

  if (totalErrors === 0) {
    return {
      label: 'Ready',
      badgeClassName: 'bg-emerald-100 text-emerald-800',
    };
  }

  return {
    label: `${totalErrors} issues`,
    badgeClassName: 'bg-amber-100 text-amber-800',
  };
}

export function CaseDashboard({ cases, locale }: CaseDashboardProps) {
  const [localCases, setLocalCases] = useState(cases);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'in_review' | 'ready' | 'archived'>('all');

  async function updateCaseMetadata(caseId: string, nextStatus: CaseDraft['caseMetadata']['status']) {
    const current = localCases.find((caseItem) => caseItem.id === caseId);
    if (!current) {
      return;
    }

    const updatedCase: CaseDraft = {
      ...current,
      caseMetadata: {
        ...current.caseMetadata,
        status: nextStatus,
        archivedAt: nextStatus === 'archived' ? new Date().toISOString() : null,
      },
    };

    const response = await fetch(`/api/cases/${caseId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updatedCase),
    });

    if (!response.ok) {
      throw new Error('Failed to update case status.');
    }

    const payload = (await response.json()) as { case: CaseDraft };
    setLocalCases((currentCases) => currentCases.map((caseItem) => (caseItem.id === caseId ? payload.case : caseItem)));
  }

  const filteredCases = useMemo(() => {
    return localCases.filter((caseItem) => {
      const status = getCaseStatus(caseItem);
      const matchesQuery =
        !query
        || caseItem.applicantProfile.fullName.toLowerCase().includes(query.toLowerCase())
        || caseItem.caseMetadata.title.toLowerCase().includes(query.toLowerCase())
        || caseItem.documentLanguage.toLowerCase().includes(query.toLowerCase())
        || caseItem.id.toLowerCase().includes(query.toLowerCase());

      const matchesStatus =
        statusFilter === 'all'
        || caseItem.caseMetadata.status === statusFilter;

      return matchesQuery && matchesStatus;
    });
  }, [localCases, query, statusFilter]);

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-950">Recent cases</h2>
        <p className="text-sm text-slate-600">Search, filter, and continue the latest entrepreneur visa drafts.</p>
      </div>

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_220px]">
        <label className="space-y-2 text-sm font-medium text-slate-900">
          <span>Search cases</span>
          <input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, id, or language" value={query} />
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-900">
          <span>Status</span>
          <select className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => setStatusFilter(event.target.value as 'all' | 'draft' | 'in_review' | 'ready' | 'archived')} value={statusFilter}>
            <option value="all">All</option>
            <option value="draft">Draft</option>
            <option value="in_review">In review</option>
            <option value="ready">Ready</option>
            <option value="archived">Archived</option>
          </select>
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredCases.length > 0 ? (
          filteredCases.slice(0, 12).map((caseItem) => {
            const status = getCaseStatus(caseItem);
            return (
              <article key={caseItem.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold text-slate-900">{caseItem.caseMetadata.title || caseItem.applicantProfile.fullName || 'Untitled case'}</h3>
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${status.badgeClassName}`}>{status.label}</span>
                  </div>
                  <p className="text-sm text-slate-600">Language: {caseItem.documentLanguage}</p>
                  <p className="text-sm text-slate-600">Workflow status: {caseItem.caseMetadata.status}</p>
                  <p className="text-sm text-slate-500">Updated: {formatDashboardUpdatedAt(caseItem.updatedAt)}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link className="rounded-full border border-slate-300 px-3 py-2 text-sm text-slate-700" href={`/${locale}/cases/${caseItem.id}/edit`}>
                    Edit
                  </Link>
                  <Link className="rounded-full border border-slate-300 px-3 py-2 text-sm text-slate-700" href={`/${locale}/cases/${caseItem.id}/preview`}>
                    Preview
                  </Link>
                  <select
                    className="rounded-full border border-slate-300 px-3 py-2 text-sm text-slate-700"
                    onChange={(event) => updateCaseMetadata(caseItem.id, event.target.value as CaseDraft['caseMetadata']['status'])}
                    value={caseItem.caseMetadata.status}
                  >
                    <option value="draft">Draft</option>
                    <option value="in_review">In review</option>
                    <option value="ready">Ready</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </article>
            );
          })
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600">
            No cases match the current search or filter.
          </div>
        )}
      </div>
    </section>
  );
}
