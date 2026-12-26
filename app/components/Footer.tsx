import { pageWidth } from "@/lib/styles";

export const Footer = () => (
  <footer className="mt-auto text-sm leading-[1.375rem] text-(--muted)">
    <p className={`${pageWidth} pt-10 pb-14`}>
      Built by{" "}
      <a
        className="underline underline-offset-3 hover:text-(--ink)"
        href="https://www.luciovilla.com/"
        rel="noopener noreferrer"
        target="_blank"
      >
        Lucio Villa
      </a>
      .
    </p>
  </footer>
);
