import { RepeatableTableField, type RepeatableRow } from '@/components/forms/repeatable-table-field';
import { SectionCard } from '@/components/forms/section-card';

type ResumeSectionProps = {
  title: string;
  errors: string[];
  photoPreviewUrl: string;
  specialNotes: string;
  academicRows: RepeatableRow[];
  workRows: RepeatableRow[];
  qualificationRows: RepeatableRow[];
  onPhotoUpload: (file: File | null) => void;
  onAcademicRowsChange: (rows: RepeatableRow[]) => void;
  onWorkRowsChange: (rows: RepeatableRow[]) => void;
  onQualificationRowsChange: (rows: RepeatableRow[]) => void;
  onSpecialNotesChange: (value: string) => void;
};

export function ResumeSection(props: ResumeSectionProps) {
  return (
    <div id="resume">
      <SectionCard title={props.title}>
        {props.errors.length > 0 ? (
          <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <ul className="list-disc pl-5">
              {props.errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="space-y-4">
          <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
            <div className="text-sm font-medium text-slate-900">Resume photo</div>
            <input accept="image/png,image/jpeg" onChange={(event) => props.onPhotoUpload(event.target.files?.[0] ?? null)} type="file" />
            {props.photoPreviewUrl ? <img alt="Resume preview" className="h-32 w-24 rounded-lg border border-slate-300 object-cover" src={props.photoPreviewUrl} /> : null}
          </div>
          <RepeatableTableField addLabel="Add academic row" columns={[{ key: 'year', label: 'Year', placeholder: '2018' }, { key: 'month', label: 'Month', placeholder: '04' }, { key: 'content', label: 'Content', placeholder: 'Bachelor degree' }]} onChange={props.onAcademicRowsChange} rows={props.academicRows} title="Academic history" />
          <RepeatableTableField addLabel="Add work row" columns={[{ key: 'year', label: 'Year', placeholder: '2020' }, { key: 'month', label: 'Month', placeholder: '06' }, { key: 'content', label: 'Content', placeholder: 'Joined company' }]} onChange={props.onWorkRowsChange} rows={props.workRows} title="Work history" />
          <RepeatableTableField addLabel="Add qualification row" columns={[{ key: 'year', label: 'Year', placeholder: '2024' }, { key: 'month', label: 'Month', placeholder: '03' }, { key: 'content', label: 'Content', placeholder: 'Trade qualification' }]} onChange={props.onQualificationRowsChange} rows={props.qualificationRows} title="Qualifications" />
          <label className="space-y-2 text-sm font-medium text-slate-900">
            <span>Special notes</span>
            <textarea className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onSpecialNotesChange(event.target.value)} value={props.specialNotes} />
          </label>
        </div>
      </SectionCard>
    </div>
  );
}
