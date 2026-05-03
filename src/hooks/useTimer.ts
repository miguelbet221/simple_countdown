import { useState, useEffect } from "react";
import type { Countdown } from "../types";
import { computeTimeLeft, type TimeLeft } from "../lib/countdown";

export function useTimer(countdown: Countdown): TimeLeft {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    computeTimeLeft(countdown)
  );

  useEffect(() => {
    setTimeLeft(computeTimeLeft(countdown));
    const id = setInterval(() => {
      setTimeLeft(computeTimeLeft(countdown));
    }, 1000);
    return () => clearInterval(id);
  }, [countdown]);

  return timeLeft;
}
