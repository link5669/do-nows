const SubmissionsView = ({
    submissionStatus
}) => {
    // Calculate completion statistics
    const totalStudents = submissionStatus.length;
    const doNowCount = submissionStatus.filter(s => s.hasDoNow).length;
    const exitTicketCount = submissionStatus.filter(s => s.hasExitTicket).length;
    const bothCount = submissionStatus.filter(s => s.hasDoNow && s.hasExitTicket).length;
    return (
        <div style={{ marginTop: "2em" }}>
            <h2>📝 Submission Tracker</h2>

            {/* Summary Statistics */}
            <div style={{
                maxWidth: "800px",
                margin: "0 auto 20px",
                padding: "15px",
                backgroundColor: "#f0f8ff",
                borderRadius: "8px",
                border: "1px solid #4682b4"
            }}>
                <h3 style={{ marginTop: 0 }}>📊 Summary</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "10px" }}>
                    <div>
                        <strong>Total Students:</strong> {totalStudents}
                    </div>
                    <div>
                        <strong>Do Now:</strong> {doNowCount}/{totalStudents} ({totalStudents > 0 ? Math.round((doNowCount / totalStudents) * 100) : 0}%)
                    </div>
                    <div>
                        <strong>Exit Ticket:</strong> {exitTicketCount}/{totalStudents} ({totalStudents > 0 ? Math.round((exitTicketCount / totalStudents) * 100) : 0}%)
                    </div>
                    <div>
                        <strong>Both Complete:</strong> {bothCount}/{totalStudents} ({totalStudents > 0 ? Math.round((bothCount / totalStudents) * 100) : 0}%)
                    </div>
                </div>
            </div>

            <div style={{ maxWidth: "800px", margin: "0 auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ backgroundColor: "#f0f0f0" }}>
                            <th style={{ padding: "10px", textAlign: "left", border: "1px solid #ddd" }}>
                                Student Name
                            </th>
                            <th style={{ padding: "10px", textAlign: "left", border: "1px solid #ddd" }}>
                                Homeroom
                            </th>
                            <th style={{ padding: "10px", textAlign: "center", border: "1px solid #ddd" }}>
                                Do Now ✓
                            </th>
                            <th style={{ padding: "10px", textAlign: "center", border: "1px solid #ddd" }}>
                                Exit Ticket ✓
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {submissionStatus.map((student, index) => (
                            <tr
                                key={index}
                                style={{
                                    backgroundColor: student.hasDoNow && student.hasExitTicket
                                        ? "#e8f5e9"
                                        : index % 2 === 0
                                            ? "#fff"
                                            : "#f9f9f9"
                                }}
                            >
                                <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                                    {student.name}
                                </td>
                                <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                                    {student.homeroom}
                                </td>
                                <td style={{ padding: "10px", textAlign: "center", border: "1px solid #ddd" }}>
                                    <input
                                        type="checkbox"
                                        checked={student.hasDoNow}
                                        readOnly
                                        style={{ cursor: "default" }}
                                    />
                                </td>
                                <td style={{ padding: "10px", textAlign: "center", border: "1px solid #ddd" }}>
                                    <input
                                        type="checkbox"
                                        checked={student.hasExitTicket}
                                        readOnly
                                        style={{ cursor: "default" }}
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {submissionStatus.length === 0 && (
                    <p style={{ textAlign: "center", marginTop: "1em" }}>
                        No students in class list. Please add students to the CLASS_LIST constant in the code.
                    </p>
                )}
            </div>
        </div>
    )
}

export default SubmissionsView;