export default function ChalkRule({ subtle = false, width = 140 }) {
    return (
      <svg
        className={`chalk-rule${subtle ? " subtle" : ""}`}
        viewBox="0 0 140 6"
        style={{ width }}
        aria-hidden="true"
      >
        <path d="M1 3.5C15 1.2 28 5.1 42 2.8C56 0.6 68 4.6 82 2.4C96 0.3 108 4.4 122 2.6C129 1.7 134 3 139 2.2" />
      </svg>
    );
  }