// import * as XLSX from "xlsx";
import type { ClassSession, Day, Department } from "../types";

// Helper to clean time strings (e.g., "9.00 am-10.00am" -> "09:00")
const normalizeTime = (rawTime: string): string => {
  const clean = rawTime.toLowerCase().trim();
  if (clean.includes("9.00")) return "09:00";
  if (clean.includes("10.00")) return "10:00";
  if (clean.includes("11.00")) return "11:00";
  if (clean.includes("12.00")) return "12:00";
  if (clean.includes("1.30") || clean.includes("01.30")) return "13:30";
  if (clean.includes("2.30") || clean.includes("02.30")) return "14:30";
  if (clean.includes("4.00") || clean.includes("04.00")) return "16:00";
  return "00:00";
};

// Helper to determine Department from text
const inferDepartment = (text: string, room: string): Department => {
  const upperText = text.toUpperCase();
  const upperRoom = room.toUpperCase();

  if (upperRoom.includes("CSE") || upperText.startsWith("CSE")) return "CSE";
  if (upperRoom.includes("EEE") || upperText.startsWith("EEE")) return "EEE";
  if (upperText.startsWith("ENG")) return "English";
  if (
    upperRoom.includes("BUS") ||
    upperText.startsWith("BUS") ||
    upperText.startsWith("ACT") ||
    upperText.startsWith("MKT")
  )
    return "BBA"; // Business
  if (upperText.startsWith("SOC")) return "Sociology" as any; // Cast as any if you add Sociology to types

  return "General" as any;
};

// Helper to parse the cell text: "CSE-3106 68 (A) MH"
const parseCellContent = (cellText: string) => {
  // 1. Extract Batch (look for 2-digit number 40-99 typically)
  const batchMatch = cellText.match(/\b(4[0-9]|5[0-9]|6[0-9]|7[0-9]|8[0-9])\b/);
  const batch = batchMatch ? batchMatch[0] : "N/A";

  // 2. Extract Teacher (Usually 2-3 Uppercase letters at end or middle)
  // Logic: Remove batch, remove course code-like patterns, remove (A)/(B)
  let cleanerText = cellText
    .replace(batch, "") // Remove batch
    .replace(/\b[A-Z]{3}-?[0-9]{3,4}\b/gi, "") // Remove Course Code (CSE-1234)
    .replace(/\([A-Za-z0-9]+\)/g, "") // Remove (A), (B), (58A)
    .replace(/[0-9]/g, "") // Remove remaining numbers
    .trim();

  // The teacher is likely the remaining acronym
  const teacherMatches = cleanerText.match(/[A-Z]{2,4}/);
  const teacher = teacherMatches ? teacherMatches[0] : "TBA";

  // 3. Extract Course Code (First typical code pattern)
  const courseMatch = cellText.match(/\b[A-Z]{2,4}[- ]?[0-9]{3,4}\b/i);
  const courseCode = courseMatch ? courseMatch[0] : "Class";

  return { batch, teacher, courseCode };
};

export const parseRoutineFile = async (file: File): Promise<ClassSession[]> => {
  const XLSX = await import("xlsx");
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        // Convert to array of arrays (Row[])
        const rawRows = XLSX.utils.sheet_to_json(sheet, {
          header: 1,
        }) as any[][];

        const parsedData: ClassSession[] = [];
        let currentDay: Day | null = null;
        let timeSlots: string[] = []; // Stores column indices for times

        // Iterate through every row
        for (let i = 0; i < rawRows.length; i++) {
          const row = rawRows[i];
          const firstCell = row[0] ? String(row[0]).trim() : "";

          // 1. Detect Day Header (e.g., "Sunday", "Monday")
          const dayMatch = [
            "Saturday",
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
          ];
          if (dayMatch.includes(firstCell)) {
            currentDay = firstCell as Day;
            continue;
          }

          // 2. Detect Time Header Row (Look for "Room No" or specific times)
          if (
            row.includes("Room No") ||
            row.some((c) => String(c).includes("9.00"))
          ) {
            // Map column index to time
            timeSlots = row.map((cell) => normalizeTime(String(cell)));
            continue;
          }

          // 3. Parse Data Rows
          // Only process if we have a valid Day and Room column (usually index 2 based on your file)
          if (currentDay && row[2]) {
            const roomNo = String(row[2]); // Column C is Room No

            // Loop through time columns (usually starts from index 3)
            for (let colIndex = 3; colIndex < row.length; colIndex++) {
              const cellContent = row[colIndex];
              const startTime = timeSlots[colIndex];

              // Skip empty cells or invalid times
              if (!cellContent || !startTime || startTime === "00:00") continue;

              // Handle merged cells or multiple classes in one cell if needed
              // For now, assuming one class per cell or simple string
              const contentStr = String(cellContent).trim();

              if (contentStr.length < 3 || contentStr.toLowerCase() === "namaz")
                continue;

              const { batch, teacher, courseCode } =
                parseCellContent(contentStr);
              const dept = inferDepartment(contentStr, roomNo);

              parsedData.push({
                id: `${currentDay}-${roomNo}-${startTime}-${colIndex}`,
                courseCode: courseCode,
                courseTitle: contentStr, // Keep full text as title for reference
                teacher: teacher,
                room: roomNo,
                startTime: startTime,
                endTime: "00:00", // You might need to infer this from next slot
                day: currentDay,
                department: dept,
                batch: batch,
                shift: startTime > "16:00" ? "Evening" : "Day",
              });
            }
          }
        }

        resolve(parsedData);
      } catch (error) {
        console.error("Parsing Error:", error);
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};
