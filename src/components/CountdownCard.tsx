import type { Countdown, Tag } from "../types";
import { daysUntil, turnsAge } from "../lib/countdown";
import { useImageURL } from "../hooks/useImageURL";

interface Props {
  countdown: Countdown;
  tags: Tag[];
  onClick: () => void;
}

export function CountdownCard({ countdown, tags, onClick }: Props) {
  const days = daysUntil(countdown);
  const age = turnsAge(countdown);
  const bgUrl = useImageURL(countdown.backgroundImageId);
  const cardTags = tags.filter((t) => countdown.tags.includes(t.id));

  return (
    <button
      className="card"
      style={
        bgUrl
          ? { backgroundImage: `url(${bgUrl})`, backgroundSize: "cover", backgroundPosition: "center" }
          : { backgroundColor: countdown.color }
      }
      onClick={onClick}
    >
      {bgUrl && <div className="card-overlay" style={{ backgroundColor: countdown.color }} />}
      <div className="card-left">
        <span className="card-emoji">{countdown.emoji}</span>
        <div className="card-info">
          <span className="card-title">{countdown.title}</span>
          <span className="card-meta">
            {new Date(countdown.targetDate).toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
            {age !== null && ` · Turns ${age}`}
          </span>
          {cardTags.length > 0 && (
            <span className="card-tags">
              {cardTags.map((t) => t.emoji).join(" ")}
            </span>
          )}
        </div>
      </div>
      <div className="card-right">
        <span className="card-days">{days}</span>
        <span className="card-days-label">days left</span>
      </div>
    </button>
  );
}
