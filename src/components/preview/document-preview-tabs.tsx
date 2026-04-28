'use client';

import { useState } from 'react';

type PreviewField = {
  label: string;
  value: string;
};

type PreviewSection = {
  title: string;
  description?: string;
  fields?: PreviewField[];
  paragraphs?: string[];
};

type PreviewTable = {
  title: string;
  columns: string[];
  rows: string[][];
};

type PreviewTab = {
  id: string;
  label: string;
  summary: string;
  sections: PreviewSection[];
  tables?: PreviewTable[];
};

type DocumentPreviewTabsProps = {
  tabs: PreviewTab[];
};

export function DocumentPreviewTabs({ tabs }: DocumentPreviewTabsProps) {
  const [activeTab, setActiveTab] = useState(tabs[0]?.id ?? '');

  const currentTab = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`rounded-full px-4 py-2 text-sm ${tab.id === currentTab?.id ? 'bg-slate-900 text-white' : 'border border-slate-300 text-slate-700'}`}
            onClick={() => setActiveTab(tab.id)}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {currentTab ? (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-900">{currentTab.label}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">{currentTab.summary}</p>
          </div>

          {currentTab.sections.map((section) => (
            <article key={section.title} className="rounded-2xl border border-slate-200 p-4">
              <h3 className="text-base font-semibold text-slate-900">{section.title}</h3>
              {section.description ? <p className="mt-1 text-sm text-slate-600">{section.description}</p> : null}

              {section.fields?.length ? (
                <dl className="mt-4 grid gap-3 md:grid-cols-2">
                  {section.fields.map((field) => (
                    <div key={`${section.title}-${field.label}`} className="rounded-xl bg-slate-50 p-3">
                      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{field.label}</dt>
                      <dd className="mt-1 text-sm text-slate-800">{field.value || '—'}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}

              {section.paragraphs?.length ? (
                <div className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
                  {section.paragraphs.map((paragraph, index) => (
                    <p key={`${section.title}-${index}`}>{paragraph || '—'}</p>
                  ))}
                </div>
              ) : null}
            </article>
          ))}

          {currentTab.tables?.map((table) => (
            <article key={table.title} className="overflow-hidden rounded-2xl border border-slate-200">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900">{table.title}</div>
              <div className="overflow-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-white">
                    <tr>
                      {table.columns.map((column) => (
                        <th key={column} className="px-4 py-3 text-left font-medium text-slate-600">
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {table.rows.map((row, rowIndex) => (
                      <tr key={`${table.title}-${rowIndex}`}>
                        {row.map((cell, cellIndex) => (
                          <td key={`${table.title}-${rowIndex}-${cellIndex}`} className="px-4 py-3 align-top text-slate-700">
                            {cell || '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
