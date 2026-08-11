import { useState } from "react";

export default function CourseGenerator({ onGenerate, disabled }) {
  const [topic, setTopic] = useState("");
  const [weeks, setWeeks] = useState(1);

  function handleSubmit(e) {
    e.preventDefault();
    if (!topic.trim()) return;
    onGenerate(topic.trim(), Number(weeks));
  }

  return (
    <form onSubmit={handleSubmit} className="generator-card">
      <div>
        <div className="field-label" style={{ marginBottom: "0.35rem" }}>
          What do you want to learn?
        </div>
        <input
          className="input"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. Rust programming"
          disabled={disabled}
        />
      </div>

      <div className="generator-row">
        <div style={{ flex: 1 }}>
          <div className="field-label" style={{ marginBottom: "0.35rem" }}>
            Weeks
          </div>
          <input
            className="weeks-input"
            type="number"
            min="1"
            max="12"
            value={weeks}
            onChange={(e) => setWeeks(e.target.value)}
            disabled={disabled}
          />
        </div>
      </div>

      <button type="submit" className="btn btn-primary btn-block" disabled={disabled}>
        {disabled ? "Generating..." : "Generate course"}
      </button>
    </form>
  );
}