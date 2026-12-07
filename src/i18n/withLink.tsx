import { Fragment, type ReactNode } from "react";

/** `before [words] after` -> before, link(words), after. Text with no brackets comes back as is. */
export function withLink(template: string, link: (words: string) => ReactNode): ReactNode {
  const match = /\[([^\]]+)\]/.exec(template);
  if (!match) return template;
  const before = template.slice(0, match.index);
  const after = template.slice(match.index + match[0].length);
  return (
    <>
      {before}
      <Fragment>{link(match[1])}</Fragment>
      {after}
    </>
  );
}
