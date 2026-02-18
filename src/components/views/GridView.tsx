import type { ClassSession, Day, TweakSettings } from "@/types";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface GridViewProps {
  data: ClassSession[];
  settings: TweakSettings;
}

// Reuse helper (in a real app, put in /lib/utils.ts)
const formatTime = (time: string, use12h: boolean) => {
  if (!use12h) return time;
  const [h, m] = time.split(":");
  const hour = parseInt(h);
  const hour12 = hour % 12 || 12;
  return `${hour12}:${m}`;
};

export function GridView({ data, settings }: GridViewProps) {
  const timeSlots = [
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:30",
    "14:30",
    "16:00",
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
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-zinc-500 uppercase bg-zinc-50/80 dark:bg-zinc-900/80 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="px-4 py-3 font-medium sticky left-0 z-20 bg-zinc-100 dark:bg-zinc-900 backdrop-blur-sm border-r border-zinc-200 dark:border-zinc-800 w-[100px]">
                  Day / Time
                </th>
                {timeSlots.map((time) => (
                  <th
                    key={time}
                    className="px-4 py-3 font-medium border-r border-zinc-200 dark:border-zinc-800 last:border-r-0 text-center min-w-[140px]"
                  >
                    {formatTime(time, settings.use12Hour)}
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
                  <td className="px-4 py-3 font-semibold text-zinc-700 dark:text-zinc-300 sticky left-0 z-10 bg-white/90 dark:bg-black/90 border-r border-zinc-200 dark:border-zinc-800 backdrop-blur-sm">
                    {day}
                  </td>

                  {timeSlots.map((time) => {
                    const session = data.find(
                      (d) => d.day === day && d.startTime === time,
                    );
                    return (
                      <td
                        key={`${day}-${time}`}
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
                          <span className="absolute inset-0 flex items-center justify-center text-zinc-100 dark:text-zinc-900 text-xl font-light select-none">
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
