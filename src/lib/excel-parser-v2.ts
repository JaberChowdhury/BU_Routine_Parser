import * as XLSX from "xlsx";

// import type {
//   ClassSession,
//   Day,
//   Shift,
//   ParsedRoutineData,
// } from "../types/routine";

export type Shift = "Day" | "Evening";
export type Day =
  | "Sunday"
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday";

export interface ClassSession {
  id: string;
  courseCode: string;
  courseTitle: string; // The raw string for reference
  teacher: string;
  room: string;
  startTime: string;
  endTime: string;
  day: Day;
  department: string;
  batch: string;
  section: string;
  shift: Shift;
}

export interface DeptMetadata {
  batches: string[];
  teachers: string[];
}

export interface NestedSchedule {
  [deptName: string]: {
    [shift in Shift]?: {
      [batch: string]: {
        [section: string]: ClassSession[];
      };
    };
  };
}

export interface ParsedRoutineData {
  departments: string[];
  metadata: Record<string, DeptMetadata>; // Maps Dept -> its Batches & Teachers
  schedule: NestedSchedule; // The deep nested routine map
  flatData: ClassSession[]; // Good to keep for the "All classes" list/grid view
}

// 1. Time Normalizer
const normalizeTime = (rawTime: string): string => {
  const clean = rawTime.toLowerCase().trim();
  if (clean.includes("9.00")) return "09:00";
  if (clean.includes("10.00")) return "10:00";
  if (clean.includes("11.00")) return "11:00";
  if (clean.includes("12.00")) return "12:00";
  if (clean.includes("1.30") || clean.includes("01.30")) return "13:30";
  if (clean.includes("2.30") || clean.includes("02.30")) return "14:30";
  if (clean.includes("3.30") || clean.includes("03.30")) return "15:30";
  if (clean.includes("4.00") || clean.includes("04.00")) return "16:00";
  if (clean.includes("5.00") || clean.includes("05.00")) return "17:00";
  return "00:00"; // Fallback
};

// 2. Department Inferencing
const inferDepartment = (text: string, room: string): string => {
  const upperText = text.toUpperCase();
  const upperRoom = room.toUpperCase();

  if (upperText.startsWith("CSE") || upperRoom.includes("CSE")) return "CSE";
  if (upperText.startsWith("EEE") || upperRoom.includes("EEE")) return "EEE";
  if (upperText.startsWith("ENG")) return "ENG"; // English
  if (upperText.match(/^(BUS|ACT|MKT|FIN|HRM)/) || upperRoom.includes("BUS"))
    return "BBA";
  if (upperText.startsWith("SOC")) return "SOC"; // Sociology
  if (upperText.startsWith("MAT")) return "MAT"; // Math
  if (upperText.startsWith("ECO")) return "ECO"; // Economics
  if (upperText.startsWith("PHA")) return "PHA"; // Pharmacy
  if (upperText.startsWith("LLB") || upperText.startsWith("LAW")) return "LAW";

  return "GEN"; // General / Unknown
};

// 3. Deep Cell Content Parser
const parseCellContent = (cellText: string) => {
  const cleanStr = cellText.trim().replace(/"/g, "");

  // Extract batches: looks for "68", "73", "46th", or multiple like "(63,64,65)"
  const batches: string[] = [];
  const batchRegex = /\b([3-9]\d)(?:th|st|nd|rd)?\b/gi;
  let match;
  while ((match = batchRegex.exec(cleanStr)) !== null) {
    batches.push(match[1]);
  }
  if (batches.length === 0) batches.push("N/A"); // Fallback

  // Extract Section: (A), (B), (C) or attached to a batch like 60A
  const secMatch = cleanStr.match(/\(([A-E])\)|(?<=\d{2})([A-E])\b/i);
  const section = secMatch ? (secMatch[1] || secMatch[2]).toUpperCase() : "N/A";

  // Extract Teacher: 2-4 uppercase letters usually at the end
  const exclusions = [
    "CSE",
    "EEE",
    "ENG",
    "BUS",
    "LAW",
    "PHA",
    "SOC",
    "MAT",
    "ECO",
    "ACT",
    "MKT",
    "FIN",
    "HRM",
    "NEW",
    "TBA",
  ];
  let teacher = "TBA";
  const wordTokens = cleanStr.split(/[\s,()]+/);
  for (let i = wordTokens.length - 1; i >= 0; i--) {
    const token = wordTokens[i].trim();
    if (/^[A-Z]{2,4}$/.test(token) && !exclusions.includes(token)) {
      teacher = token;
      break;
    }
  }

  // Extract Course Code: Anything matching XXX-1234 or numbers 0421-1203
  const courseMatch = cleanStr.match(/^([A-Za-z]+-\d{3,4}|\d{4}-\d{4})/);
  const courseCode = courseMatch ? courseMatch[1] : cleanStr.split(" ")[0];

  return { batches, section, teacher, courseCode };
};

export const parseRoutineFile = async (
  file: File,
): Promise<ParsedRoutineData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        const rawRows = XLSX.utils.sheet_to_json(sheet, {
          header: 1,
          defval: "",
        }) as string[][];

        const result: ParsedRoutineData = {
          departments: [],
          metadata: {},
          schedule: {},
          flatData: [],
        };

        let currentDay: Day | null = null;
        let timeSlots: string[] = [];
        const VALID_DAYS = [
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ];

        for (let i = 0; i < rawRows.length; i++) {
          const row = rawRows[i];
          const firstCell = String(row[0] || row[3]).trim();

          // 1. Detect Day
          if (VALID_DAYS.some((d) => firstCell.includes(d))) {
            currentDay = VALID_DAYS.find((d) => firstCell.includes(d)) as Day;
            continue;
          }

          // 2. Detect Time Headers
          if (row.some((c) => String(c).includes("9.00"))) {
            timeSlots = row.map((cell) => normalizeTime(String(cell)));
            continue;
          }

          // 3. Process Classes
          const roomNo = String(row[2]).trim();
          if (currentDay && roomNo && roomNo !== "Room No" && roomNo !== "") {
            for (let colIndex = 3; colIndex < row.length; colIndex++) {
              const cellContent = String(row[colIndex]).trim();
              const startTime = timeSlots[colIndex];

              if (
                !cellContent ||
                cellContent.length < 3 ||
                cellContent.toLowerCase().includes("namaz") ||
                startTime === "00:00"
              ) {
                continue;
              }

              const { batches, section, teacher, courseCode } =
                parseCellContent(cellContent);
              const dept = inferDepartment(cellContent, roomNo);
              const shift: Shift = startTime >= "15:30" ? "Evening" : "Day";

              // Initialize nested structure if it doesn't exist
              if (!result.departments.includes(dept))
                result.departments.push(dept);
              if (!result.metadata[dept])
                result.metadata[dept] = { batches: [], teachers: [] };
              if (!result.schedule[dept]) result.schedule[dept] = {};
              if (!result.schedule[dept][shift])
                result.schedule[dept][shift] = {};

              // Update metadata
              if (
                teacher !== "TBA" &&
                !result.metadata[dept].teachers.includes(teacher)
              ) {
                result.metadata[dept].teachers.push(teacher);
              }

              // Create a session for EVERY batch listed in the cell
              batches.forEach((batch) => {
                if (
                  batch !== "N/A" &&
                  !result.metadata[dept].batches.includes(batch)
                ) {
                  result.metadata[dept].batches.push(batch);
                }

                const session: ClassSession = {
                  id: crypto.randomUUID(),
                  courseCode,
                  courseTitle: cellContent,
                  teacher,
                  room: roomNo,
                  startTime,
                  endTime: "00:00", // Would require looking at next column
                  day: currentDay!,
                  department: dept,
                  batch,
                  section,
                  shift,
                };

                // Add to flat array
                result.flatData.push(session);

                // Add to deep nested object
                if (!result.schedule[dept][shift]![batch])
                  result.schedule[dept][shift]![batch] = {};
                if (!result.schedule[dept][shift]![batch][section])
                  result.schedule[dept][shift]![batch][section] = [];

                result.schedule[dept][shift]![batch][section].push(session);
              });
            }
          }
        }

        // Sort the metadata arrays for clean dropdowns
        Object.keys(result.metadata).forEach((dept) => {
          result.metadata[dept].batches.sort((a, b) => Number(b) - Number(a)); // Descending batches
          result.metadata[dept].teachers.sort(); // Alphabetical teachers
        });

        resolve(result);
      } catch (error) {
        console.error("Parsing Error:", error);
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};
