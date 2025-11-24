import { useEffect, useState } from "react";
import "./App.css";
import leoProfanity from "leo-profanity";
import CLASS_LIST from "./class";
import filterTerms from "./filter";
import ClassroomView from "./classroomView";
import SubmissionsView from "./submissionsView";
import ResponsesView from "./responsesView";

const API_KEY = "AIzaSyBllApaYvp5Y6ghgYXboGUlwrCYDFWXeNI";
const SPREADSHEET_ID = "1MltluwelbgYCyOTT-0WRKJt4WaEjK2t12CLhX1JWHSw";
const SHEET_NAME = "Form Responses 1";
const EXIT_TICKET_SPREADSHEET_ID = "1Mkb2hnEjQgSfJNxWtEUkOQmtvqEKb9kvZ_46fJ0ACE4";
const EXIT_TICKET_SHEET_NAME = "exit-ticket";

leoProfanity.add(filterTerms);

function isInappropriate(text) {
  if (!text) return false;
  return leoProfanity.check(text);
}

function obfuscateResponse(text) {
  return "⚠️ Response flagged for inappropriate or low-effort content.";
}

function cleanSubmissionName(submissionName) {
  if (!submissionName) return "";

  // Check for parentheses and extract content inside them
  const parenMatch = submissionName.match(/\(([^)]+)\)/);
  if (parenMatch) {
    return parenMatch[1].trim();
  }

  // Check for slash and take the part after it
  if (submissionName.includes('/')) {
    const parts = submissionName.split('/');
    // Return the last part which often has the full name
    return parts[parts.length - 1].trim();
  }

  return submissionName.trim();
}

function matchesStudent(submissionName, submissionHomeroom, student) {
  if (!submissionName) return false;

  // Homeroom must match exactly (case insensitive)
  if (submissionHomeroom && student.homeroom) {
    if (submissionHomeroom.toLowerCase().trim() !== student.homeroom.toLowerCase().trim()) {
      return false;
    }
  }

  const lowerSubmission = submissionName.toLowerCase().trim();
  const lowerName = student.name.toLowerCase().trim();

  // Check exact full name match
  if (lowerSubmission === lowerName) return true;

  // Split both names into parts (split by space AND hyphen)
  const submissionParts = lowerSubmission.split(/[\s-]+/);
  const studentParts = student.name.toLowerCase().split(/[\s-]+/);

  if (submissionParts.length === 0 || studentParts.length === 0) return false;

  const submissionFirstName = submissionParts[0];
  const studentFirstName = studentParts[0];

  // Check if submission first name matches actual first name
  const firstNameMatches = submissionFirstName === studentFirstName;

  // Check if submission first name matches any nickname
  let nicknameMatches = false;
  if (student.nicknames && student.nicknames.length > 0) {
    nicknameMatches = student.nicknames.some(
      nickname => nickname.toLowerCase().trim() === submissionFirstName
    );
  }

  // First name or nickname must match
  if (!firstNameMatches && !nicknameMatches) {
    return false;
  }

  // If only first name/nickname submitted (e.g., "Lucy" or "Iker")
  if (submissionParts.length === 1) return true;

  // If submission has last name part(s) (e.g., "Lucy Simon" or "Iker Cedillos")
  if (submissionParts.length >= 2 && studentParts.length >= 2) {
    const submissionLastPart = submissionParts[submissionParts.length - 1];

    // Check if any of the student's last name parts match the submission's last part
    for (let i = 1; i < studentParts.length; i++) {
      const studentLastPart = studentParts[i];

      // Full last name match (e.g., "Simon" matches "Simon")
      if (submissionLastPart === studentLastPart) return true;

      // Last initial match (e.g., "S" matches "Simon")
      if (submissionLastPart.length === 1 && studentLastPart[0] === submissionLastPart) {
        return true;
      }
    }
  }

  return false;
}

function App() {
  const [responses, setResponses] = useState([]);
  const [exitTicketResponses, setExitTicketResponses] = useState([]);
  const [selectedHomeroom, setSelectedHomeroom] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [showTodayOnly, setShowTodayOnly] = useState(true);
  const [viewMode, setViewMode] = useState("responses"); // "responses", "submissions", or "classroom"
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  useEffect(() => {
    const fetchSheetData = async () => {
      try {
        const response = await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${encodeURIComponent(
            SHEET_NAME
          )}?key=${API_KEY}`
        );
        const data = await response.json();
        console.log("Raw Google Sheets data:", data);

        if (data.values && data.values.length > 1) {
          const headers = data.values[0];
          const rows = data.values.slice(1);

          const parsedData = rows.map((row) => {
            const obj = {};
            headers.forEach((header, i) => {
              obj[header] = row[i] || "";
            });
            return obj;
          });

          setResponses(parsedData);
        } else {
          setResponses([]);
        }
      } catch (error) {
        console.error("Error fetching Google Sheets data:", error);
      }
    };

    const fetchExitTicketData = async () => {
      try {
        const response = await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${EXIT_TICKET_SPREADSHEET_ID}/values/${encodeURIComponent(
            EXIT_TICKET_SHEET_NAME
          )}?key=${API_KEY}`
        );
        const data = await response.json();
        console.log("Raw Exit Ticket data:", data);

        if (data.values && data.values.length > 1) {
          const headers = data.values[0];
          const rows = data.values.slice(1);

          const parsedData = rows.map((row) => {
            const obj = {};
            headers.forEach((header, i) => {
              obj[header] = row[i] || "";
            });
            return obj;
          });

          setExitTicketResponses(parsedData);
        } else {
          setExitTicketResponses([]);
        }
      } catch (error) {
        console.error("Error fetching Exit Ticket data:", error);
      }
    };

    fetchSheetData();
    fetchExitTicketData();
  }, []);

  // Get unique homerooms from CLASS_LIST
  const uniqueHomerooms = Array.from(
    new Set(CLASS_LIST.map((student) => student.homeroom))
  ).sort();

  const filteredResponses = responses.filter((r) => {
    if (!r["Timestamp"]) return false;

    let isSelectedDate = true;
    if (showTodayOnly) {
      const responseDate = new Date(r["Timestamp"]);
      const responseDateString = responseDate.toISOString().split("T")[0];
      isSelectedDate = responseDateString === selectedDate;
    }

    const matchesHomeroom = selectedHomeroom
      ? r["Your Homeroom / Tu aula / Sua sala de aula"] === selectedHomeroom
      : true;

    return isSelectedDate && matchesHomeroom;
  });

  const filteredExitTickets = exitTicketResponses.filter((r) => {
    if (!r["Timestamp"]) return false;

    let isSelectedDate = true;
    if (showTodayOnly) {
      const responseDate = new Date(r["Timestamp"]);
      const responseDateString = responseDate.toISOString().split("T")[0];
      isSelectedDate = responseDateString === selectedDate;
    }

    const matchesHomeroom = selectedHomeroom
      ? r["Your Homeroom / Tu aula / Sua sala de aula"] === selectedHomeroom
      : true;

    return isSelectedDate && matchesHomeroom;
  });

  // Use CLASS_LIST as the source of truth for students
  let studentsToShow = selectedHomeroom
    ? CLASS_LIST.filter((student) => student.homeroom === selectedHomeroom)
    : CLASS_LIST;

    // Sort alphabetically by first name when showing all homerooms
  if (!selectedHomeroom) {
    studentsToShow = [...studentsToShow].sort((a, b) => {
      const firstNameA = a.name.split(/[\s-]+/)[0].toLowerCase();
      const firstNameB = b.name.split(/[\s-]+/)[0].toLowerCase();
      return firstNameA.localeCompare(firstNameB);
    });
  }

  // Check submissions for filtered date range
  const submissionStatus = studentsToShow.map((student) => {
    const hasDoNow = filteredResponses.some((r) =>
      matchesStudent(r["Your Name / Su nombre / Seu nome"], r["Your Homeroom / Tu aula / Sua sala de aula"], student)
    );
    const hasExitTicket = filteredExitTickets.some((r) =>
      matchesStudent(r["Your Name / Su nombre / Seu nome"], r["Your Homeroom / Tu aula / Sua sala de aula"], student)
    );

    return {
      name: student.name,
      homeroom: student.homeroom,
      hasDoNow,
      hasExitTicket
    };
  });

  const responseCounts = {};
  filteredResponses.forEach((response) => {
    const raw = response["Your Response / Su respuesta / Sua resposta"];
    if (raw != undefined) {
      const resp = isInappropriate(raw) ? "Flagged" : raw.trim();
      if (resp) {
        responseCounts[resp] = (responseCounts[resp] || 0) + 1;
      }
    }

  });

  return (
    <div className="App">
      <header>
        <h1>📋 Do Now Wall</h1>
        <p>See what your classmates are thinking today!</p>
      </header>

      <div style={{ marginBottom: "1em" }}>
        <label>
          View Mode:&nbsp;
          <select
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value)}
          >
            <option value="responses">Responses</option>
            <option value="submissions">Submission Tracker</option>
            <option value="classroom">Classroom</option>
          </select>
        </label>
      </div>

      <div style={{ marginBottom: "1em" }}>
        <label>
          Select Homeroom:&nbsp;
          <select
            value={selectedHomeroom}
            onChange={(e) => setSelectedHomeroom(e.target.value)}
          >
            <option value="">All</option>
            {uniqueHomerooms.map((hr, index) => (
              <option key={index} value={hr}>
                {hr}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div style={{ marginBottom: "1em" }}>
        <label>
          <input
            type="checkbox"
            checked={showTodayOnly}
            onChange={(e) => {
              setShowTodayOnly(e.target.checked);
              if (e.target.checked) {
                setSelectedDate(new Date().toISOString().split("T")[0]);
              }
            }}
          />
          &nbsp;Show only today's responses
        </label>
      </div>

      {showTodayOnly && (
        <div style={{ marginBottom: "1em" }}>
          <label>
            Select Date:&nbsp;
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              max={new Date().toISOString().split("T")[0]}
            />
          </label>
        </div>
      )}

      {viewMode === "responses" && (
        <ResponsesView
          responseCounts={responseCounts}
          filteredResponses={filteredResponses}
          isInappropriate={isInappropriate}
          obfuscateResponse={obfuscateResponse}
          anonymous={anonymous}
          setAnonymous={setAnonymous}
        />
      )}

      {viewMode === "submissions" && (
        <SubmissionsView submissionStatus={submissionStatus} />
      )}

      {viewMode === "classroom" && (
        <ClassroomView
          submissionStatus={submissionStatus}
          uniqueHomerooms={uniqueHomerooms}
          CLASS_LIST={CLASS_LIST}
        />
      )}
    </div>
  );
}

export default App;