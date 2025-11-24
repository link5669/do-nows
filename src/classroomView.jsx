import React, { useState } from "react";
const ClassroomView = ({
    submissionStatus,
    uniqueHomerooms,
    authenticateWithGoogle,
    verifyClassroomAccess,
    getClassroomSubmissions,
    updateStudentGrade,
    CLASS_LIST
}) => {
    const [authToken, setAuthToken] = useState(null);
    const [classroomSubmissions, setClassroomSubmissions] = useState([]);
    const [isLoadingClassroom, setIsLoadingClassroom] = useState(false);
    const [classroomStatus, setClassroomStatus] = useState("");

    // Google Classroom Constants
    const CLASSROOM_COURSE_ID = "ODAyNzAwNTQ4ODUz";
    const CLASSROOM_ASSIGNMENT_ID = "ODIzNzU2OTQwNzYy";

    async function getClassroomSubmissions(token) {
        try {
            const courseId = CLASSROOM_COURSE_ID
            const assignmentId = CLASSROOM_ASSIGNMENT_ID

            const url = `https://classroom.googleapis.com/v1/courses/${courseId}/courseWork/${assignmentId}/studentSubmissions`;
            console.log("Fetching from:", url);
            console.log("Course ID (decoded):", courseId);
            console.log("Assignment ID (decoded):", assignmentId);

            const response = await fetch(url, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMsg = errorData.error?.message || response.statusText;
                const detailedError = new Error(errorMsg);
                detailedError.status = response.status;
                detailedError.courseId = courseId;
                detailedError.assignmentId = assignmentId;
                throw detailedError;
            }

            const data = await response.json();
            return data.studentSubmissions || [];
        } catch (error) {
            console.error("Error fetching classroom submissions:", error);
            throw error; // Re-throw so caller can handle
        }
    }

    // Callback for credential response (if using One Tap)
    function handleCredentialResponse(response) {
        console.log("Encoded JWT ID token: " + response.credential);
    }

    const SCOPES = [
        "https://www.googleapis.com/auth/classroom.courses.readonly",
        "https://www.googleapis.com/auth/classroom.coursework.me",
        "https://www.googleapis.com/auth/classroom.rosters.readonly"
    ];

    async function fetchAccessToken(scope) {
        return new Promise((resolve, reject) => {
            // Initialize OAuth2 client for token exchange
            const tokenClient = window.google.accounts.oauth2.initTokenClient({
                client_id: "797186053473-1v4lp0qchtcre4puljjimojg30knv0uf.apps.googleusercontent.com",
                scope: scope,
                callback: (response) => {
                    if (response.access_token) {
                        resolve(response.access_token);
                    } else {
                        reject(new Error("Failed to get access token"));
                    }
                },
            });
            tokenClient.requestAccessToken({ prompt: "consent" });
        });
    }
    async function authenticateWithGoogle() {
        return new Promise((resolve, reject) => {
            if (!window.google) {
                reject(new Error("Google Identity Services not loaded"));
                return;
            }

            // Initialize the Google Sign-In client
            window.google.accounts.id.initialize({
                client_id: "797186053473-1v4lp0qchtcre4puljjimojg30knv0uf.apps.googleusercontent.com",
                callback: handleCredentialResponse,
            });

            // Request an access token with the required scopes
            const scope = SCOPES.join(" ");

            window.google.accounts.oauth2.initCodeClient({
                client_id: "797186053473-1v4lp0qchtcre4puljjimojg30knv0uf.apps.googleusercontent.com",
                scope: scope,
                ux_mode: "popup",
                redirect_uri: window.location.origin, // For server-side flow
                callback: (response) => {
                    if (response.code) {
                        // Send code to your backend to exchange for access token
                        // For now, we'll use the implicit flow alternative
                        fetchAccessToken(scope).then(resolve).catch(reject);
                    } else {
                        reject(new Error("Failed to get authorization code"));
                    }
                },
            }).requestCode();
        });
    }

    // Helper function to verify API access
    async function verifyClassroomAccess(token) {
        try {
            const courseId = CLASSROOM_COURSE_ID

            // Try to fetch course info
            const courseUrl = `https://classroom.googleapis.com/v1/courses/${courseId}`;
            console.log("Verifying access to course:", courseUrl);

            const response = await fetch(courseUrl, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(`Cannot access course: ${errorData.error?.message || response.statusText}`);
            }

            const courseData = await response.json();
            console.log("Course info:", courseData);
            return courseData;
        } catch (error) {
            console.error("Error verifying classroom access:", error);
            throw error;
        }
    }

    async function updateStudentGrade(token, submissionId, score, excused = false) {
      try {
        const courseId = CLASSROOM_COURSE_ID
        const assignmentId = CLASSROOM_ASSIGNMENT_ID
    
        const updateBody = {
          assignedGrade: score,
          draftGrade: score,
        };
        if (excused) {
          updateBody.draftGrade = null; // Excuse by clearing grade
        }
    
        const url = `https://classroom.googleapis.com/v1/courses/${courseId}/courseWork/${assignmentId}/studentSubmissions/${submissionId}?updateMask=draftGrade`;
    
        const response = await fetch(url, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updateBody),
        });
    
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(`API error ${response.status}: ${errorData.error?.message || response.statusText}`);
        }
    
        return await response.json();
      } catch (error) {
        console.error("Error updating grade:", error);
        throw error;
      }
    }
    
    return (
        <div style={{ marginTop: "2em" }}>
            <h2>🎓 Google Classroom Grading</h2>
            <p>Grade the "Daily Grade 11/10" assignment based on Do Now submissions.</p>

            {classroomStatus && (
                <div style={{
                    maxWidth: "800px",
                    margin: "0 auto 20px",
                    padding: "12px",
                    backgroundColor: classroomStatus.includes("Success") ? "#d4edda" : "#f8d7da",
                    border: `1px solid ${classroomStatus.includes("Success") ? "#c3e6cb" : "#f5c6cb"}`,
                    borderRadius: "4px",
                    color: classroomStatus.includes("Success") ? "#155724" : "#721c24",
                }}>
                    {classroomStatus}
                </div>
            )}

            <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px", backgroundColor: "#f9f9f9", borderRadius: "8px" }}>
                <h3>⚙️ Grading Actions</h3>

                {!authToken ? (
                    <div style={{ marginBottom: "20px" }}>
                        <button
                            onClick={async () => {
                                try {
                                    setIsLoadingClassroom(true);
                                    setClassroomStatus("Authenticating with Google...");
                                    const token = await authenticateWithGoogle();
                                    setAuthToken(token);

                                    // Verify access to the course first
                                    setClassroomStatus("Verifying access to course...");
                                    await verifyClassroomAccess(token);

                                    // If verification passed, fetch submissions
                                    setClassroomStatus("Fetching submissions...");
                                    const submissions = await getClassroomSubmissions(token);
                                    setClassroomSubmissions(submissions);
                                    setClassroomStatus(`✅ Authenticated successfully! Found ${submissions.length} submissions.`);
                                } catch (error) {
                                    let errorMsg = error.message;

                                    // Provide helpful guidance for common errors
                                    if (error.status === 403) {
                                        errorMsg = `❌ Access Denied (403): You may not be a teacher in this course, or the course ID is incorrect. Details: ${error.message}`;
                                    } else if (error.status === 404) {
                                        errorMsg = `❌ Not Found (404): Course or assignment not found. Check your course ID and assignment ID. Details: ${error.message}`;
                                    } else {
                                        errorMsg = `❌ Error: ${error.message}`;
                                    }

                                    setClassroomStatus(errorMsg);
                                    console.error("Full error:", error);
                                } finally {
                                    setIsLoadingClassroom(false);
                                }
                            }}
                            disabled={isLoadingClassroom}
                            style={{
                                padding: "10px 20px",
                                backgroundColor: "#007bff",
                                color: "#fff",
                                border: "none",
                                borderRadius: "4px",
                                cursor: isLoadingClassroom ? "not-allowed" : "pointer",
                                opacity: isLoadingClassroom ? 0.6 : 1,
                            }}
                        >
                            {isLoadingClassroom ? "Connecting..." : "Connect Google Account"}
                        </button>
                    </div>
                ) : (
                    <>
                        <p style={{ color: "#28a745", fontWeight: "bold" }}>✅ Connected to Google Classroom</p>

                        <div style={{ marginBottom: "20px" }}>
                            <h4>Grade Do Now Submitters</h4>
                            <p style={{ fontSize: "0.9em", color: "#666" }}>
                                Give 100% to all students who submitted a Do Now (for the selected date).
                            </p>
                            <button
                                onClick={async () => {
                                    try {
                                        setIsLoadingClassroom(true);
                                        setClassroomStatus("Grading Do Now submitters...");

                                        const doNowSubmitters = submissionStatus.filter(s => s.hasDoNow);

                                        for (const student of doNowSubmitters) {
                                            // Find matching Classroom submission
                                            const classroomSub = classroomSubmissions.find(sub => {
                                                const profile = sub.userProfile || {};
                                                const studentEmail = profile.emailAddress || "";
                                                const studentName = profile.name?.fullName || "";

                                                // Try to match by name
                                                return studentName.toLowerCase().includes(student.name.split(" ")[0].toLowerCase());
                                            });

                                            if (classroomSub) {
                                                await updateStudentGrade(authToken, classroomSub.id, 100);
                                            }
                                        }

                                        setClassroomStatus(`✅ Successfully graded ${doNowSubmitters.length} students!`);
                                    } catch (error) {
                                        setClassroomStatus(`❌ Error: ${error.message}`);
                                    } finally {
                                        setIsLoadingClassroom(false);
                                    }
                                }}
                                disabled={isLoadingClassroom}
                                style={{
                                    padding: "10px 20px",
                                    backgroundColor: "#28a745",
                                    color: "#fff",
                                    border: "none",
                                    borderRadius: "4px",
                                    cursor: isLoadingClassroom ? "not-allowed" : "pointer",
                                    opacity: isLoadingClassroom ? 0.6 : 1,
                                }}
                            >
                                {isLoadingClassroom ? "Processing..." : "Grade Do Now Submitters (100%)"}
                            </button>
                        </div>

                        <div>
                            <h4>Excuse Students by Homeroom</h4>
                            <p style={{ fontSize: "0.9em", color: "#666" }}>
                                Mark all students in a homeroom as excused.
                            </p>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "10px" }}>
                                {uniqueHomerooms.map((homeroom) => (
                                    <button
                                        key={homeroom}
                                        onClick={async () => {
                                            try {
                                                setIsLoadingClassroom(true);
                                                setClassroomStatus(`Excusing ${homeroom} homeroom...`);

                                                const studentsInHomeroom = CLASS_LIST.filter(s => s.homeroom === homeroom);

                                                for (const student of studentsInHomeroom) {
                                                    const classroomSub = classroomSubmissions.find(sub => {
                                                        const profile = sub.userProfile || {};
                                                        const studentName = profile.name?.fullName || "";
                                                        return studentName.toLowerCase().includes(student.name.split(" ")[0].toLowerCase());
                                                    });

                                                    if (classroomSub) {
                                                        await updateStudentGrade(authToken, classroomSub.id, null, true);
                                                    }
                                                }

                                                setClassroomStatus(`✅ Excused ${studentsInHomeroom.length} students from ${homeroom}!`);
                                            } catch (error) {
                                                setClassroomStatus(`❌ Error: ${error.message}`);
                                            } finally {
                                                setIsLoadingClassroom(false);
                                            }
                                        }}
                                        disabled={isLoadingClassroom}
                                        style={{
                                            padding: "8px 12px",
                                            backgroundColor: "#ffc107",
                                            color: "#000",
                                            border: "none",
                                            borderRadius: "4px",
                                            cursor: isLoadingClassroom ? "not-allowed" : "pointer",
                                            opacity: isLoadingClassroom ? 0.6 : 1,
                                            fontSize: "0.9em",
                                        }}
                                    >
                                        Excuse {homeroom}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </div>

            <div style={{ maxWidth: "800px", margin: "20px auto", padding: "15px", backgroundColor: "#fff3cd", borderRadius: "4px", border: "1px solid #ffc107" }}>
                <strong>⚠️ Important Setup Required:</strong>
                <p>
                    To use this feature, you need to:
                </p>
                <ol>
                    <li>Create a Google OAuth 2.0 Client ID in Google Cloud Console</li>
                    <li>Replace "YOUR_OAUTH_CLIENT_ID" in the code with your actual Client ID</li>
                    <li>Add this app's URL to authorized redirect URIs in Google Cloud Console</li>
                    <li>Enable the Google Classroom API in Google Cloud Console</li>
                </ol>
            </div>
        </div>
    )
}

export default ClassroomView;