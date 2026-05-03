import type { TimeLeft } from "../lib/countdown";

interface Props {
  timeLeft: TimeLeft;
}

export function TimerDisplay({ timeLeft }: Props) {
  if (timeLeft.isPast) {
    return (
      <div className="timer-display">
        <div className="timer-unit">
          <span className="timer-value">0</span>
          <span className="timer-label">days</span>
        </div>
      </div>
    );
  }

  const units = [
    { value: timeLeft.months, label: timeLeft.months === 1 ? "month" : "months" },
    { value: timeLeft.days, label: timeLeft.days === 1 ? "day" : "days" },
    { value: timeLeft.hours, label: timeLeft.hours === 1 ? "hour" : "hours" },
    { value: timeLeft.minutes, label: "minutes" },
    { value: timeLeft.seconds, label: "seconds" },
  ];

  return (
    <div className="timer-display">
      {units.map((u) => (
        <div className="timer-unit" key={u.label}>
          <span className="timer-value">{u.value}</span>
          <span className="timer-label">{u.label}</span>
        </div>
      ))}
    </div>
  );
}
