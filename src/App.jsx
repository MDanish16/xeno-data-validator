import { useState } from "react";
import Papa from "papaparse";
import "./App.css";

function App() {
  const [fileName, setFileName] = useState("");
  const [report, setReport] = useState(null);
  const [errors, setErrors] = useState([]);

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const validatePhone = (phone) => {
    const phoneStr = String(phone).replace(/\D/g, "");
    return phoneStr.length === 10 || phoneStr.length === 8;
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    setFileName(file.name);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data;

        let validRows = 0;
        let invalidRows = 0;

        const errorList = [];

        rows.forEach((row, index) => {
          let rowErrors = [];

          Object.entries(row).forEach(([key, value]) => {
            if (
              value === null ||
              value === undefined ||
              String(value).trim() === ""
            ) {
              rowErrors.push(`Missing ${key}`);
            }
          });

          if (row.email && !validateEmail(row.email)) {
            rowErrors.push("Invalid Email");
          }

          if (row.phone_number && !validatePhone(row.phone_number)) {
            rowErrors.push("Invalid Phone Number");
          }

          if (rowErrors.length > 0) {
            invalidRows++;

            errorList.push({
              row: index + 1,
              issue: rowErrors.join(", "),
            });
          } else {
            validRows++;
          }
        });

        setErrors(errorList);

        setReport({
          totalRows: rows.length,
          validRows,
          invalidRows,
        });
      },
    });
  };

  return (
    <div className="container">
      <div className="hero">
        <h1>Xeno Data Validation Platform</h1>
        <p>
          Upload customer datasets and instantly identify
          missing, invalid, and inconsistent records.
        </p>
      </div>

      <div className="upload-card">
        <h2>📁 Upload Customer Dataset</h2>

        <div className="upload-zone">
          <p style={{ fontSize: "20px", marginBottom: "10px" }}>
            ⬆️ Drag & Drop CSV File Here
          </p>

          <p style={{ opacity: "0.7", marginBottom: "15px" }}>
            or click below to browse files
          </p>

          <label className="custom-upload-btn">
  Choose CSV File
  <input
    type="file"
    accept=".csv"
    onChange={handleFileUpload}
    hidden
  />
</label>
        </div>

        {fileName && (
          <p
            style={{
              marginTop: "20px",
              fontWeight: "600",
              fontSize: "16px",
            }}
          >
            📄 {fileName}
          </p>
        )}
      </div>

      {report && (
        <div className="stats">
          <div className="stat-card">
            <h2>{report.totalRows}</h2>
            <p>📊 Total Records</p>
          </div>

          <div className="stat-card">
            <h2>{report.validRows}</h2>
            <p>✅ Valid Records</p>
          </div>

          <div className="stat-card">
            <h2>{report.invalidRows}</h2>
            <p>❌ Invalid Records</p>
          </div>
        </div>
      )}

      {errors.length > 0 && (
        <div className="error-card">
          <h2>Error Report</h2>

          <table>
            <thead>
              <tr>
                <th>Row Number</th>
                <th>Issue</th>
              </tr>
            </thead>

            <tbody>
              {errors.map((error, index) => (
                <tr key={index}>
                  <td>{error.row}</td>
                  <td>{error.issue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!report && (
        <div className="empty-message">
          Upload a CSV file to begin validation.
        </div>
      )}

      <div className="footer">
        Built for Xeno Internship Assignment • React + PapaParse • 2026
      </div>
    </div>
  );
}

export default App;