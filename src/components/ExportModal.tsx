import { useState } from "react";
import { Download, FileImage, FileText, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { downloadAsImage, downloadAsPDF } from "@/lib/export-utils";

interface ExportModalProps {
  elementId: string;
  fileName: string;
}

export function ExportModal({ elementId, fileName }: ExportModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExportingImg, setIsExportingImg] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);

  const handleExportImage = async () => {
    setIsExportingImg(true);
    try {
      await downloadAsImage(elementId, fileName, 2);
      setIsOpen(false);
    } catch (e) {
      console.error(e);
    } finally {
      setIsExportingImg(false);
    }
  };

  const handleExportPDF = async () => {
    setIsExportingPDF(true);
    try {
      await downloadAsPDF(elementId, fileName);
      setIsOpen(false);
    } catch (e) {
      console.error(e);
    } finally {
      setIsExportingPDF(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-2 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <Download className="w-4 h-4 text-zinc-500" />
          <span className="hidden sm:inline">Export Routine</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl border-zinc-200 dark:border-zinc-800">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Save Routine</DialogTitle>
          <DialogDescription>
            Choose your preferred format to download the current schedule view.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col sm:flex-row gap-4 py-4">
          {/* JPG Export Option */}
          <div className="flex-1 flex flex-col items-center justify-center p-4 rounded-xl border-2 border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 shadow-sm hover:border-blue-500 dark:hover:border-blue-500 transition-colors group">
            <div className="h-16 w-16 mb-4 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
              <FileImage className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h4 className="font-bold text-zinc-900 dark:text-zinc-100">
              Image (JPG)
            </h4>
            <p className="text-[10px] text-zinc-500 text-center mt-1 mb-4 h-6">
              Best for mobile wallpapers and quick sharing.
            </p>
            <Button
              onClick={handleExportImage}
              disabled={isExportingImg || isExportingPDF}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isExportingImg ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Save JPG"
              )}
            </Button>
          </div>

          {/* PDF Export Option */}
          <div className="flex-1 flex flex-col items-center justify-center p-4 rounded-xl border-2 border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 shadow-sm hover:border-red-500 dark:hover:border-red-500 transition-colors group">
            <div className="h-16 w-16 mb-4 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
              <FileText className="h-8 w-8 text-red-600 dark:text-red-400" />
            </div>
            <h4 className="font-bold text-zinc-900 dark:text-zinc-100">
              Document (PDF)
            </h4>
            <p className="text-[10px] text-zinc-500 text-center mt-1 mb-4 h-6">
              Best for printing. Supports multi-page splitting.
            </p>
            <Button
              onClick={handleExportPDF}
              disabled={isExportingImg || isExportingPDF}
              className="w-full bg-red-600 hover:bg-red-700 text-white"
            >
              {isExportingPDF ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Save PDF"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
