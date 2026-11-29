import { parseJobDescription, type DescriptionBlock } from "@/features/jobs/description";
import { cn } from "@/lib/utils";

type ContentBlock = Exclude<DescriptionBlock, { type: "heading" }>;

function Blocks({ blocks }: { blocks: ContentBlock[] }) {
  return blocks.map((block, index) => {
    if (block.type === "paragraph") return <p key={index}>{block.text}</p>;
    const List = block.ordered ? "ol" : "ul";
    return (
      <List key={index}>
        {block.items.map((item, itemIndex) => (
          <li key={itemIndex}>{item}</li>
        ))}
      </List>
    );
  });
}

/** Compact reading column used where the full offer cards would be too heavy. */
export function JobDescription({
  description,
  compact = false,
}: {
  description: string;
  compact?: boolean;
}) {
  return (
    <div
      data-job-description
      className={cn(
        "space-y-[var(--gui-space-s)] [&_li::marker]:text-[var(--gui-focus)] [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5",
        compact ? "text-sm" : "text-base",
      )}
    >
      {parseJobDescription(description).map((block, index) =>
        block.type === "heading" ? (
          <h3 key={index} className="pt-[var(--gui-space-xs)]">
            {block.text}
          </h3>
        ) : (
          <Blocks key={index} blocks={[block]} />
        ),
      )}
    </div>
  );
}

/** Offer sections: text before the first heading is "O roli"; each heading starts a card. */
export function JobDescriptionSections({ description }: { description: string }) {
  const sections: { title: string; blocks: ContentBlock[] }[] = [];
  for (const block of parseJobDescription(description)) {
    if (block.type === "heading") sections.push({ title: block.text, blocks: [] });
    else {
      if (!sections.length) sections.push({ title: "O roli", blocks: [] });
      sections.at(-1)!.blocks.push(block);
    }
  }
  return sections.map((section, index) => (
    <section
      key={index}
      id={index === 0 ? "role" : undefined}
      tabIndex={index === 0 ? -1 : undefined}
      aria-labelledby={`offer-section-${index}`}
      className="ge-description-card"
    >
      <h2 id={`offer-section-${index}`}>{section.title}</h2>
      <div data-job-description className="ge-description-body">
        <Blocks blocks={section.blocks} />
      </div>
    </section>
  ));
}
