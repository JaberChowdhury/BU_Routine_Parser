import { ClassSession } from "@/types";
import { cn } from "@/lib/utils";

interface GridViewProps {
  data: ClassSession[];
  settings: any;
}

export function GridView({ data, settings }: GridViewProps) {
  const days = [
    "Saturday",
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
  ];

  // Create timeline from 08:00 to 18:00 in 30min increments
  const timeSlots = [];
  for (let hour = 8; hour <= 18; hour++) {
    timeSlots.push(`${hour.toString().padStart(2, "0")}:00`);
    timeSlots.push(`${hour.toString().padStart(2, "0")}:30`);
  }

  const getColSpan = (start: string, end: string) => {
    const [sH, sM] = start.split(":").map(Number);
    const [eH, eM] = end.split(":").map(Number);
    const durationMinutes = eH * 60 + eM - (sH * 60 + sM);
    return Math.max(1, Math.ceil(durationMinutes / 30));
  };

  const getStartCol = (startTime: string) => {
    const [h, m] = startTime.split(":").map(Number);
    return (h - 8) * 2 + (m >= 30 ? 2 : 1);
  };

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-x-auto">
      <div className="min-w-[1000px] grid grid-cols-[100px_repeat(22,1fr)]">
        {/* Timeline Header */}
        <div className="bg-zinc-100 dark:bg-zinc-900 border-b border-r border-zinc-200 dark:border-zinc-800 p-2 font-bold text-xs uppercase tracking-tighter">
          Day
        </div>
        {timeSlots.map((time) => (
          <div
            key={time}
            className="bg-zinc-100 dark:bg-zinc-900 border-b border-r border-zinc-200 dark:border-zinc-800 p-2 text-[10px] font-mono text-center"
          >
            {time}
          </div>
        ))}

        {/* Rows */}
        {days.map((day) => (
          <div key={day} className="contents">
            <div className="p-3 border-b border-r border-zinc-200 dark:border-zinc-800 font-bold text-xs bg-zinc-50 dark:bg-zinc-900/50 sticky left-0 z-10">
              {day.substring(0, 3)}
            </div>

            <div className="relative col-span-22 grid grid-cols-22 h-24 border-b border-zinc-200 dark:border-zinc-800">
              {data
                .filter((s) => s.day === day)
                .map((cls) => {
                  const startCol = getStartCol(cls.startTime);
                  const span = getColSpan(cls.startTime, cls.endTime);

                  return (
                    <div
                      key={cls.id}
                      style={{
                        gridColumn: `${startCol} / span ${span}`,
                        margin: "4px",
                      }}
                      className={cn(
                        "rounded-lg p-2 text-[10px] overflow-hidden shadow-sm flex flex-col justify-between border",
                        "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-900 dark:text-green-100",
                      )}
                    >
                      <div className="font-bold line-clamp-2 leading-tight uppercase tracking-tighter">
                        {cls.courseTitle}
                      </div>
                      <div className="flex justify-between items-end opacity-70 font-mono">
                        <span>{cls.room}</span>
                        <span className="bg-green-200 dark:bg-green-800 px-1 rounded">
                          {cls.teacher}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
