export default function StreamProgress({ message }) {
  if (!message) return null;
  return (
    <div className="status-banner" role="status">
      <span className="status-dot" />
      <span>{message}</span>
    </div>
  );
}