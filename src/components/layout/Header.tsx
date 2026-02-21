import { GraduationCap, Github } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TweakModal } from "@/components/TweakModal";
import type { TweakSettings } from "@/types";

interface HeaderProps {
  hasData: boolean;
  tweaks: TweakSettings;
  setTweaks: (t: TweakSettings) => void;
}

export function Header({ hasData, tweaks, setTweaks }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/50 dark:border-zinc-800/50 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo Area */}
        <div className="flex items-center gap-3">
          <div className="relative h-9 w-9 overflow-hidden rounded-xl bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center text-white shadow-lg shadow-green-900/20 ring-1 ring-white/20">
            <GraduationCap className="h-5 w-5" />
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent opacity-50" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm tracking-tight leading-none text-zinc-900 dark:text-zinc-100">
              Bangladesh University
            </span>
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium uppercase tracking-wider">
              Routine Parser
            </span>
          </div>
        </div>

        {/* Actions Area */}
        <div className="flex items-center gap-2">
          {hasData && (
            <TweakModal settings={tweaks} onSettingsChange={setTweaks} />
          )}

          <div className="h-4 w-[1px] bg-zinc-300 dark:bg-zinc-800 mx-1" />

          {/* Glowing Animated GitHub Icon */}
          <a
            href="https://github.com/JaberChowdhury"
            target="_blank"
            rel="noopener noreferrer"
            className="relative group p-2 flex items-center justify-center"
            title="Visit my GitHub"
          >
            {/* Animated Glowing Background Layer */}
            <div className="absolute inset-1 rounded-full bg-green-500/40 dark:bg-green-400/30 blur-md opacity-40 group-hover:opacity-100 group-hover:scale-150 transition-all duration-500 animate-pulse" />

            {/* The Icon */}
            <Github className="relative w-5 h-5 text-zinc-700 dark:text-zinc-300 group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors duration-300 z-10" />
          </a>

          <div className="h-4 w-[1px] bg-zinc-300 dark:bg-zinc-800 mx-1" />

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
