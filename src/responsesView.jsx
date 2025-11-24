import React, { useState } from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const ResponsesView = ({
    responseCounts,
    filteredResponses,
    isInappropriate,
    obfuscateResponse,
    anonymous,
    setAnonymous,
}) => {
    const [showPieChart, setShowPieChart] = useState(false);
    const chartData = {
        labels: Object.keys(responseCounts),
        datasets: [
            {
                label: "Responses",
                data: Object.values(responseCounts),
                backgroundColor: [
                    "#FF6384",
                    "#36A2EB",
                    "#FFCE56",
                    "#9966FF",
                    "#4BC0C0",
                    "#FF9F40",
                    "#C9CBCF",
                    "#84FF63",
                    "#EB36A2",
                ],
                borderWidth: 1,
            },
        ],
    };

    return (
        <>
            <div style={{ marginBottom: "1em" }}>
                <label>
                    <input
                        type="checkbox"
                        checked={showPieChart}
                        onChange={(e) => setShowPieChart(e.target.checked)}
                    />
                    &nbsp;Show response breakdown chart
                </label>
            </div>

            <div style={{ marginBottom: "1em" }}>
                <label>
                    <input
                        type="checkbox"
                        checked={anonymous}
                        onChange={(e) => setAnonymous(e.target.checked)}
                    />
                    &nbsp;Anonymous
                </label>
            </div>

            {showPieChart && Object.keys(responseCounts).length > 0 && (
                <div style={{ maxWidth: "500px", margin: "0 auto" }}>
                    <h3>📊 Response Breakdown</h3>
                    <Pie data={chartData} />
                </div>
            )}

            {filteredResponses.length > 0 ? (
                <ul>
                    {filteredResponses.map((response, index) => {
                        const rawResponse = response["Your Response / Su respuesta / Sua resposta"] || "";
                        const displayResponse = isInappropriate(rawResponse)
                            ? obfuscateResponse(rawResponse)
                            : rawResponse;

                        return (
                            <div className="response-card" key={index}>
                                <strong>{anonymous ? "Anonymous" : response["Your Name / Su nombre / Seu nome"]}</strong>
                                <div style={{ fontSize: "0.85em", marginTop: "0.25em" }}>
                                    <em>{response["Your Homeroom / Tu aula / Sua sala de aula"]}</em>
                                </div>
                                <p style={{ marginTop: "0.5em" }}>{displayResponse}</p>
                            </div>
                        );
                    })}
                </ul>
            ) : (
                <p>No responses found.</p>
            )}
        </>)
}

export default ResponsesView;