"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { highlightXero } from "@/components/ui/XeroText";
import { ROLES as roles, type FaqItem, type FaqBlock, type PermissionRow } from "@/config/faq";
import { useDict } from "@/i18n/DictionaryProvider";

function PermissionsTable({ permissions }: { permissions: PermissionRow[] }) {
  const tablePermissions = permissions;
  const t = useDict().faq.table;

  return (
    <div className="mt-4 overflow-x-auto rounded-xl">
      <table className="w-full min-w-[620px] text-sm border-collapse">
        <thead>
          <tr>
            {/* The name column carries a warm tint and the role columns a mint one,
                so the header reads as two blocks rather than one grey bar. */}
            <th className="bg-[#FCEFE6] px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-ink rounded-tl-xl">
              {t.permission}
            </th>
            {roles.map((role, i) => (
              <th
                key={role}
                className={cn(
                  "bg-[#E4F6F1] px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-teal-deep",
                  i === roles.length - 1 && "rounded-tr-xl",
                )}
              >
                {role}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tablePermissions.map((perm, idx) => {
            const isLast = idx === tablePermissions.length - 1;
            return (
              <tr key={idx}>
                <td
                  className={cn(
                    "px-5 py-3.5 font-medium text-ink border-b border-white",
                    idx % 2 === 0 ? "bg-[#FDF4EF]" : "bg-[#FFFAF6]",
                    isLast && "rounded-bl-xl border-b-0",
                  )}
                >
                  {highlightXero(perm.name, "font-bold text-xero")}
                </td>
                {roles.map((role, i) => (
                  <td
                    key={role}
                    className={cn(
                      "px-4 py-3.5 text-center border-b border-white",
                      idx % 2 === 0 ? "bg-[#F4FBF8]" : "bg-white",
                      isLast && "border-b-0",
                      isLast && i === roles.length - 1 && "rounded-br-xl",
                    )}
                  >
                    {perm.roles[role] ? (
                      <span
                        aria-label={t.allowed}
                        className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#D8F3EA] text-[12px] font-bold leading-none text-[#00B49A]"
                      >
                        ✓
                      </span>
                    ) : (
                      <span
                        aria-label={t.notAllowed}
                        className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FBE0D2] text-[12px] font-bold leading-none text-[#E8845A]"
                      >
                        ✕
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Every FAQ of every tab is rendered, question AND answer, so all of it is in the static HTML for
 * crawlers that run no JavaScript (docs/features/site.md, "What a crawler reads"). What the visitor
 * does not see is `hidden`, not absent: the other tabs' rows, and every closed answer. A hidden row
 * leaves the grid, so the visible rows fall into the same cells as before.
 */
export default function FaqAccordion({
  items,
  category,
  defaultOpenId,
}: {
  items: FaqItem[];
  /** The tab on show; rows of the other tabs are hidden. */
  category: FaqItem["category"];
  defaultOpenId?: string | null;
}) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);
  const questionPrefix = useDict().faq.questionPrefix;

  // A new target or a new tab re-opens the target, adjusted during render rather than in an
  // effect.
  const [seen, setSeen] = useState({ defaultOpenId, category });
  if (seen.defaultOpenId !== defaultOpenId || seen.category !== category) {
    setSeen({ defaultOpenId, category });
    if (defaultOpenId) setOpenId(defaultOpenId);
  }

  useEffect(() => {
    if (openId) {
      setTimeout(() => {
        const element = document.getElementById(`faq-${openId}`);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 300);
    }
  }, [openId]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <article
            key={item.id}
            id={`faq-${item.id}`}
            hidden={item.category !== category}
            className={cn(
              "bg-white border rounded-[14px] overflow-hidden transition-all duration-200 h-fit",
              "border-line hover:border-ink/18 hover:-translate-y-0.5 hover:shadow-minty-md",
              isOpen &&
                "border-teal shadow-[0_1px_0_rgba(47,184,166,.06),0_8px_24px_rgba(15,45,58,.06)]",
              item.wide && "md:col-span-2",
            )}
          >
            <button
              type="button"
              className="w-full flex items-center gap-4 px-[22px] py-[18px] bg-transparent border-0 cursor-pointer text-left font-sans"
              aria-expanded={isOpen}
              aria-controls={`faq-body-${item.id}`}
              onClick={() => setOpenId(isOpen ? null : item.id)}
            >
              <span className="flex-1 text-base font-semibold text-teal-deep leading-[1.4]">
                {/* highlightXero keeps the spaces around the word; trimming them here once
                    turned "Xero or" into "Xeroor". */}
                {/* "Q. " as one text node, as it always was (the same glyph layout). */}
                {`${questionPrefix} `}
                {highlightXero(item.question, "font-bold text-xero")}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "relative flex-none w-10 h-10 rounded-xl bg-teal-gradient shadow-[0_6px_16px_rgba(0,203,198,.30)] transition-transform duration-300",
                  'before:content-[""] before:absolute before:top-1/2 before:left-[11px] before:right-[11px] before:h-[2.5px] before:bg-white before:rounded-xs before:-translate-y-1/2 before:transition-transform before:duration-300',
                  'after:content-[""] after:absolute after:left-1/2 after:top-[11px] after:bottom-[11px] after:w-[2.5px] after:bg-white after:rounded-xs after:-translate-x-1/2 after:transition-transform after:duration-300',
                  isOpen && "before:rotate-135 after:rotate-135",
                )}
              />
            </button>
            <div
              id={`faq-body-${item.id}`}
              className="px-[22px] pb-5 text-ink-soft text-[14.5px] leading-[1.65]"
              role="region"
              hidden={!isOpen}
            >
              {renderBlocks(item.body)}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function renderBlocks(blocks: FaqBlock[]) {
  return blocks.map((block, idx) => {
    switch (block.type) {
      case "p":
        return (
          <p key={idx} className="text-ink-muted [&+p]:mt-2.5 text-justify">
            {block.text}
          </p>
        );
      case "p-strong":
        return (
          <p key={idx} className="text-ink-muted [&+p]:mt-2.5 text-justify">
            <strong>{block.text}</strong>
          </p>
        );
      case "ul":
        return (
          <ul
            key={idx}
            className="mt-2.5 pl-5 text-ink-soft text-[14.5px] leading-[1.65] marker:text-teal"
          >
            {block.items.map((it, i) =>
              typeof it === "string" ? (
                <li key={i} className="mb-1">
                  {it}
                </li>
              ) : (
                <li key={i} className="mb-1">
                  <strong>{it.strong}</strong> {it.text}
                </li>
              ),
            )}
          </ul>
        );
      case "ol":
        return (
          <ol
            key={idx}
            className="mt-2.5 pl-[22px] text-ink-soft text-[14.5px] leading-[1.65] marker:text-teal-deep marker:font-bold"
          >
            {block.items.map((it, i) => (
              <li key={i} className="mb-2">
                {it}
              </li>
            ))}
          </ol>
        );
      case "permissions-table":
        return <PermissionsTable key={idx} permissions={block.permissions} />;
    }
  });
}
