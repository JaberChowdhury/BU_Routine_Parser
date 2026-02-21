import type { ClassSession, Day, TweakSettings } from "@/types";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface GridViewProps {
  data: ClassSession[];
  settings: TweakSettings;
}

// Improved helper: Now properly adds AM/PM when in 12-hour mode
const formatTime = (time: string, use12h: boolean) => {
  if (!use12h) return time;
  const [h, m] = time.split(":");
  let hour = parseInt(h);
  const ampm = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${m} ${ampm}`;
};

export function GridView({ data, settings }: GridViewProps) {
  // Upgraded to hold both start and end intervals
  const timeSlots = [
    { start: "09:00", end: "10:00" },
    { start: "10:00", end: "11:00" },
    { start: "11:00", end: "12:00" },
    { start: "12:00", end: "13:00" },
    { start: "13:30", end: "14:30" },
    { start: "14:30", end: "15:30" },
    { start: "16:00", end: "17:00" },
  ];

  const days: Day[] = [
    "Saturday",
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
  ];

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/40 dark:bg-black/40 backdrop-blur-xl overflow-hidden shadow-sm">
      <ScrollArea className="w-full whitespace-nowrap rounded-md">
        <div className="w-full min-w-[1000px]">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="text-xs text-zinc-500 uppercase bg-zinc-50/80 dark:bg-zinc-900/80 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="px-4 py-3 font-medium sticky left-0 z-20 bg-zinc-100 dark:bg-zinc-900 backdrop-blur-sm border-r border-zinc-200 dark:border-zinc-800 w-[100px] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                  Day / Time
                </th>
                {timeSlots.map((slot) => (
                  <th
                    key={slot.start}
                    className="px-4 py-3 font-medium border-r border-zinc-200 dark:border-zinc-800 last:border-r-0 text-center min-w-[160px]"
                  >
                    {/* Render the beautifully formatted time interval */}
                    <div className="flex flex-col items-center justify-center gap-0.5">
                      <span className="text-zinc-800 dark:text-zinc-200 font-bold">
                        {formatTime(slot.start, settings.use12Hour)}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-normal lowercase tracking-widest">
                        to
                      </span>
                      <span className="text-zinc-600 dark:text-zinc-400">
                        {formatTime(slot.end, settings.use12Hour)}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {days.map((day) => (
                <tr
                  key={day}
                  className="group hover:bg-zinc-50/30 dark:hover:bg-zinc-800/30 transition-colors"
                >
                  <td className="px-4 py-3 font-semibold text-zinc-700 dark:text-zinc-300 sticky left-0 z-10 bg-white/95 dark:bg-black/95 border-r border-zinc-200 dark:border-zinc-800 backdrop-blur-sm shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                    {day}
                  </td>

                  {timeSlots.map((slot) => {
                    // Match against the start time from the data
                    const session = data.find(
                      (d) => d.day === day && d.startTime === slot.start,
                    );
                    return (
                      <td
                        key={`${day}-${slot.start}`}
                        className={cn(
                          "border-r border-zinc-200 dark:border-zinc-800 last:border-r-0 align-top relative transition-all",
                          settings.compactMode ? "p-1 h-20" : "p-2 h-28",
                        )}
                      >
                        {session ? (
                          <div
                            className={cn(
                              "h-full w-full rounded-md flex flex-col justify-between hover:scale-[1.02] transition-transform shadow-sm cursor-pointer group/cell overflow-hidden",
                              settings.compactMode ? "p-1.5" : "p-2",
                              settings.colorCoded
                                ? "bg-green-100/80 dark:bg-green-900/30 border border-green-200 dark:border-green-800/50"
                                : "bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700",
                            )}
                          >
                            <div>
                              <div className="font-bold text-xs text-zinc-800 dark:text-zinc-100 whitespace-normal line-clamp-2 leading-tight">
                                {session.courseTitle}
                              </div>
                              {settings.showRoom && (
                                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1 font-mono">
                                  {session.room}
                                </div>
                              )}
                            </div>

                            {settings.showTeacher && (
                              <div
                                className={cn(
                                  "mt-auto pt-1 border-t text-[10px] font-semibold truncate",
                                  settings.colorCoded
                                    ? "border-green-200/50 dark:border-green-800/50 text-green-700 dark:text-green-400"
                                    : "border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400",
                                )}
                              >
                                {session.teacher}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="absolute inset-0 flex items-center justify-center text-zinc-200 dark:text-zinc-800 text-xl font-light select-none">
                            ·
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
