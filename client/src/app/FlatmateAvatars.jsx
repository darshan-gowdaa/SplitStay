import { useEffect, useId, useState } from "react";
import { Avatar } from "../design-system/components/Button.jsx";

const PREVIEW_COUNT = 5;

export function FlatmateAvatars({ members }) {
  const id = useId();
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const expanded = hovered || pinned;
  const remaining = Math.max(0, members.length - PREVIEW_COUNT);

  useEffect(() => {
    if (!expanded) return;
    function dismiss(event) {
      if (event.key !== "Escape") return;
      setHovered(false);
      setPinned(false);
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [expanded]);

  if (!members.length) return null;

  return (
    <div
      className="flatmate-avatars"
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPinned(false); }}
    >
      <button
        type="button"
        className="flatmate-avatars-trigger"
        aria-label={`Flatmates (${members.length})`}
        aria-expanded={expanded}
        aria-describedby={expanded ? id : undefined}
        onClick={() => {
          if (pinned) setHovered(false);
          setPinned(!pinned);
        }}
        onKeyDown={(event) => {
          if (!expanded || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          event.currentTarget.scrollBy({ left: event.key === "ArrowLeft" ? -72 : 72 });
        }}
      >
        {members.map((member, index) => (
          <span
            key={member.uid}
            className="flatmate-avatar-cell"
            data-extra={index >= PREVIEW_COUNT || undefined}
            aria-hidden="true"
          >
            <Avatar name={member.name} size={32} />
            <span className="flatmate-avatar-name">{member.name}</span>
          </span>
        ))}
        {remaining > 0 && <span className="flatmate-avatars-count" aria-hidden="true">+{remaining}</span>}
      </button>
      {expanded && <span id={id} className="sr-only">{members.map((member) => member.name).join(", ")}</span>}
    </div>
  );
}
