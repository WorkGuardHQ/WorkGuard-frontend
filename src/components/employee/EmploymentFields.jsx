import { useSt, Field } from '../payroll/statutory/shared';

export default function EmploymentFields({ form, set, isGlobal }) {
  useSt();
  return (
    <>
      <Field type="select" label="Employment type" value={form.employmentType} onChange={(v) => set('employmentType', v)}
        options={[['FULL_TIME', 'FULL_TIME'], ['PART_TIME', 'PART_TIME'], ['TEMPORARY', 'TEMPORARY']]} />
      {isGlobal && <Field type="bool" label="Has a disability" hint="hint.disability"
        value={form.hasDisability} onChange={(v) => set('hasDisability', v)} />}
    </>
  );
}