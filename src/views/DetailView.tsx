import { format, parseISO } from "date-fns";
import type { Countdown, Tag } from "../types";
import { useTimer } from "../hooks/useTimer";
import { useImageURL } from "../hooks/useImageURL";
import { TimerDisplay } from "../components/TimerDisplay";
import { turnsAge, nextOccurrence } from "../lib/countdown";

interface Props {
  countdown: Countdown;
  tags: Tag[];
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function DetailView({ countdown, tags, onBack, onEdit, onDelete }: Props) {
  const timeLeft = useTimer(countdown);
  const bgUrl = useImageURL(countdown.backgroundImageId);
  const age = turnsAge(countdown);
  const cardTags = tags.filter((t) => countdown.tags.includes(t.id));

  const displayDate = countdown.repeatsYearly
    ? nextOccurrence(countdown.targetDate)
    : parseISO(countdown.targetDate);

  const formattedDate = format(displayDate, "EEEE, MMM d, yyyy h:mm aa");

  return (
    <div
      className="detail-view"
      style={
        bgUrl
          ? { backgroundImage: `url(${bgUrl})`, backgroundSize: "cover", backgroundPosition: "center" }
          : { backgroundColor: countdown.color }
      }
    >
      {bgUrl && <div className="detail-bg-overlay" style={{ backgroundColor: countdown.color }} />}

      <div className="detail-header">
        <button className="icon-btn" onClick={onBack} aria-label="Back">
          ‹
        </button>
        <div className="detail-header-actions">
          <button className="pill-btn" onClick={onEdit}>Edit</button>
          <button
            className="icon-btn icon-btn--danger"
            onClick={() => {
              if (confirm(`Delete "${countdown.title}"?`)) onDelete();
            }}
            aria-label="Delete"
          >
            ⋯
          </button>
        </div>
      </div>

      <div className="detail-body">
        <div className="detail-icon-circle">
          <span className="detail-emoji">{countdown.emoji}</span>
        </div>

        <h1 className="detail-title">{countdown.title}</h1>
        <p className="detail-date">{formattedDate}</p>

        {age !== null && <p className="detail-turns">Turns {age}</p>}

        {cardTags.length > 0 && (
          <div className="detail-tags">
            {cardTags.map((t) => (
              <span key={t.id} className="tag-chip">
                {t.emoji} {t.name}
              </span>
            ))}
          </div>
        )}

        <TimerDisplay timeLeft={timeLeft} />

        {countdown.repeatsYearly && (
          <p className="detail-repeats">
            Event repeats yearly on{" "}
            {format(parseISO(countdown.targetDate), "MMMM do")}.
          </p>
        )}
      </div>
    </div>
  );
}
