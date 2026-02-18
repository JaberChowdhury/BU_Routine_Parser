import * as XLSX from "xlsx";
import { ClassSession, Day, Department } from "../types";

const convertTo24Hour = (timeStr: string, forcePM: boolean): string => {
  let [hours, minutes] = timeStr.split(/[:.]/).map(Number);
  if (forcePM && hours < 12) hours += 12;
  if (!forcePM && hours === 12) hours = 0;
  return `${hours.toString().padStart(2, "0")}:${(minutes || 0).toString().padStart(2, "0")}`;
};

const parseTimeHeader = (rawHeader: string) => {
  const clean = rawHeader.toLowerCase().replace(/\s+/g, "");
  const parts = clean.split(/[-–—]/); // Handles all dash types

  if (parts.length < 2) return { start: "00:00", end: "00:00" };

  // Logic to determine AM/PM for both parts
  const endStr = parts[1];
  const isEndPM = endStr.includes("pm") || parseInt(endStr) < 8; // If end is 1-7, it's PM
  const endTime = convertTo24Hour(endStr.replace(/[apm]/g, ""), isEndPM);

  const startStr = parts[0];
  // If start is 1-7, it's PM. If start is 8-11 but end is PM, check if start > end
  const isStartPM =
    startStr.includes("pm") ||
    parseInt(startStr) < 8 ||
    (parseInt(startStr) < 12 &&
      isEndPM &&
      parseInt(startStr) < parseInt(endStr.replace(/[apm]/g, "")));
  const startTime = convertTo24Hour(startStr.replace(/[apm]/g, ""), isStartPM);

  return { start: startTime, end: endTime };
};

export const parseRoutineFile = async (file: File): Promise<ClassSession[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

      const sessions: ClassSession[] = [];
      let currentTimeSlots: { start: string; end: string }[] = [];

      json.forEach((row, rowIndex) => {
        // Detect Time Header Row (usually contains "am" or "pm")
        if (
          row.some(
            (cell) =>
              typeof cell === "string" &&
              (cell.toLowerCase().includes("am") ||
                cell.toLowerCase().includes("pm")),
          )
        ) {
          currentTimeSlots = row.map((cell) =>
            typeof cell === "string"
              ? parseTimeHeader(cell)
              : { start: "00:00", end: "00:00" },
          );
          return;
        }

        const day = row[0] as Day;
        const days: Day[] = [
          "Saturday",
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
        ];

        if (days.includes(day)) {
          row.forEach((cell, colIndex) => {
            if (
              colIndex > 0 &&
              cell &&
              typeof cell === "string" &&
              cell.trim().length > 5
            ) {
              const time = currentTimeSlots[colIndex];
              sessions.push({
                id: Math.random().toString(36).substr(2, 9),
                day: day,
                startTime: time.start,
                endTime: time.end,
                courseTitle: cell.split("\n")[0],
                teacher: cell.match(/[A-Z]{2,3}/)?.[0] || "TBA",
                room: cell.match(/\d{3,4}/)?.[0] || "N/A",
                batch: cell.match(/Batch\s?(\d+)/i)?.[1] || "N/A",
                department: "CSE", // This should be dynamic based on sheet name or header
                shift: "Day",
              });
            }
          });
        }
      });
      resolve(sessions);
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
};
