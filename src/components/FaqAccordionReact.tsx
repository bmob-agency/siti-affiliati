import type { CSSProperties } from "react";
import { faqParts } from "./faq-links";
import "../styles/faq-accordion.css";

export interface FaqAccordionReactProps {
  id?: string;
  heading: string;
  items: readonly { id?: string; question: string; answer: string }[];
  basePath?: string;
  className?: string;
  style?: CSSProperties;
}

/** React rendering of the shared FAQ accordion, using the same parser and CSS as Astro. */
export function FaqAccordionReact({
  id = "faq",
  heading,
  items,
  basePath = "/",
  className,
  style,
}: FaqAccordionReactProps) {
  const headingId = id + "-heading";
  const href = (path: string) => `${basePath}${path.replace(/^\/+/, "")}`;

  return (
    <section
      className={["attraction-faq", className].filter(Boolean).join(" ")}
      id={id}
      aria-labelledby={headingId}
      style={style}
    >
      <h2 id={headingId}>{heading}</h2>
      <div className="faq-accordion">
        {items.map((item, index) => (
          <details
            className="faq-accordion-item"
            id={item.id}
            key={item.id ?? id + "-item-" + index}
          >
            <summary><h3>{item.question}</h3></summary>
            <p>
              {faqParts(item.answer).map((part, partIndex) =>
                part.href ? (
                  <a href={href(part.href)} key={partIndex}>{part.text}</a>
                ) : (
                  <span key={partIndex}>{part.text}</span>
                ),
              )}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}