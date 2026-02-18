import { useState } from "react";
import { Download, FileImage, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { downloadAsImage } from "@/lib/export-utils";

interface ExportModalProps {
  elementId: string;
  fileName: string;
}

export function ExportModal({ elementId, fileName }: ExportModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);

    // Delay allows the browser to handle the heavy lifting of rendering the high-res DOM
    setTimeout(async () => {
      try {
        // scale 2 = 1080p, scale 3 = 4K crispness
        await downloadAsImage(elementId, fileName, 2);
        setIsOpen(false);
      } catch (e) {
        console.error("Export Error:", e);
      } finally {
        setIsExporting(false);
      }
    }, 400);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-2 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm border-zinc-200 dark:border-zinc-800"
        >
          <Download className="w-4 h-4 text-zinc-500" />
          <span className="hidden sm:inline">Export</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl border-zinc-200 dark:border-zinc-800">
        <DialogHeader>
          <DialogTitle>Save Routine</DialogTitle>
          <DialogDescription>
            Download your schedule as a high-quality PNG image. Perfect for
            mobile wallpaper or sharing.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center justify-center py-6">
          <div className="h-24 w-24 rounded-2xl bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center border-2 border-zinc-200 dark:border-zinc-800 shadow-inner">
            <FileImage className="h-12 w-12 text-zinc-400" />
          </div>
          <p className="mt-4 text-xs font-medium text-zinc-500">
            Full Resolution • High Fidelity
          </p>
        </div>

        <DialogFooter>
          <Button
            onClick={handleExport}
            disabled={isExporting}
            className="w-full bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 dark:text-black text-white py-6"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing High-Res Image...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Download Image
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
