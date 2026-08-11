export default function CourseList({ courses, onSelect, activeId }) {
  if (!courses || courses.length === 0) {
    return <p className="shelf-empty">Nothing saved yet — generate a course and it'll land here.</p>;
  }

  return (
    <div className="shelf">
      {courses.map((c) => (
        <button
          key={c.id}
          className={`shelf-item${c.id === activeId ? " active" : ""}`}
          onClick={() => onSelect(c.id)}
        >
          <span className="shelf-item-topic">{c.topic}</span>
          <span className="shelf-item-date">
            {new Date(c.created_at).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </span>
        </button>
      ))}
    </div>
  );
}