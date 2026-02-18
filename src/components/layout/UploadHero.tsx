import { ArrowRight, FileSpreadsheet, Loader2 } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";

interface UploadHeroProps {
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isParsing: boolean;
}

export function UploadHero({ onFileUpload, isParsing }: UploadHeroProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-10 animate-in fade-in zoom-in duration-700">
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-500 pb-2">
          Class Schedules,
          <br /> Reimagined.
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-lg md:text-xl font-light">
          Upload your department's Excel file to generate a personalized,
          interactive routine instantly.
        </p>
      </div>

      <GlassCard className="group relative w-full max-w-md p-10 cursor-pointer border-dashed border-2 border-zinc-200 dark:border-zinc-800 hover:border-green-500 dark:hover:border-green-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/10">
        <input
          type="file"
          accept=".xlsx, .xls"
          onChange={onFileUpload}
          disabled={isParsing}
          className="absolute inset-0 z-20 w-full h-full opacity-0 cursor-pointer"
        />

        <div className="flex flex-col items-center gap-4 transition-transform group-hover:-translate-y-2 duration-300">
          <div className="h-16 w-16 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            {isParsing ? (
              <Loader2 className="h-8 w-8 text-green-600 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-8 w-8 text-zinc-400 group-hover:text-green-600 transition-colors" />
            )}
          </div>
          <div className="text-center space-y-1">
            <h3 className="font-semibold text-lg text-zinc-900 dark:text-white">
              {isParsing ? "Processing Schedule..." : "Upload Excel File"}
            </h3>
            <p className="text-sm text-zinc-500">
              Drag & drop or click to browse
            </p>
          </div>
        </div>

        <div className="absolute bottom-6 left-0 right-0 text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="inline-flex items-center text-xs font-medium text-green-600 dark:text-green-400">
            Get Started <ArrowRight className="ml-1 h-3 w-3" />
          </span>
        </div>
      </GlassCard>
    </div>
  );
}
