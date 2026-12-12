import { useT } from '../lib/i18n';

export default function Loading({ label }) {
  const { t } = useT();
  return (
    <div className="center-note" role="status">
      <div className="spinner" />
      <p>{label || t('loading')}</p>
    </div>
  );
}
