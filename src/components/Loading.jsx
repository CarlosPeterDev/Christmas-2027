export default function Loading({ label = 'Loading…' }) {
  return (
    <div className="center-note" role="status">
      <div className="spinner" />
      <p>{label}</p>
    </div>
  );
}
