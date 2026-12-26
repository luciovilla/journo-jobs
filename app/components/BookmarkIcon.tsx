/** Yellow marks what is the reader's, so a saved job is filled in. */
export const BookmarkIcon = ({ filled }: { filled: boolean }) => (
  <svg
    aria-hidden="true"
    fill={filled ? "var(--mark)" : "none"}
    height="17"
    stroke="currentColor"
    strokeLinejoin="round"
    strokeWidth="1.6"
    viewBox="0 0 17 17"
    width="17"
  >
    <path d="M3.8 1.8h9.4v13.4l-4.7-3.6-4.7 3.6z" />
  </svg>
);
