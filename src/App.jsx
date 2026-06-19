import { useState } from "react";
import Papa from "papaparse";
import { motion } from "framer-motion";
import "./App.css";

function App() {
  const [fileName, setFileName] = useState("");
  const [report, setReport] = useState(null);
  const [errors, setErrors] = useState([]);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [headers, setHeaders] = useState([]);
  const [rawRows, setRawRows] = useState([]);
  const [mapping, setMapping] = useState({
    customerId: "",
    fullName: "",
    email: "",
    phone: "",
    signupDate: "",
    city: "",
  });

  const fieldConfig = [
    { label: "Customer ID", field: "customerId", required: true, hint: "Unique customer identifier" },
    { label: "Full Name", field: "fullName", required: true, hint: "Customer or account name" },
    { label: "Email", field: "email", required: true, hint: "Primary email address" },
    { label: "Phone Number", field: "phone", required: false, hint: "Mobile or landline number" },
    { label: "Signup Date", field: "signupDate", required: false, hint: "Account registration date" },
    { label: "City (optional)", field: "city", required: false, hint: "Customer city or location" },
  ];

  const normalizeHeader = (header) =>
    String(header || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, "");

  const validateEmail = (email) => {
    const trimmedEmail = String(email).trim();
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(trimmedEmail);
  };

  const validatePhone = (phone) => {
    const phoneStr = String(phone).trim().replace(/\D/g, "");
    return phoneStr.length === 10 || phoneStr.length === 8;
  };

  const validateCustomerId = (id) => {
    const trimmed = String(id).trim();
    return trimmed !== "" && /^[0-9]+$/.test(trimmed);
  };

  const validateSignupDate = (date) => {
    const trimmed = String(date).trim();
    if (trimmed === "") return false;
    // Accept YYYY-MM-DD or DD-MM-YYYY and normalize both
    const iso = trimmed.includes("-") ? trimmed.split("-") : [];
    if (iso.length !== 3) return false;

    const [p1, p2, p3] = iso;
    let year, month, day;
    if (p1.length === 4) {
      year = p1;
      month = p2;
      day = p3;
    } else {
      day = p1;
      month = p2;
      year = p3;
    }

    const dateString = `${year.padStart(4, "0")}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    const parsed = new Date(dateString);
    return (
      !Number.isNaN(parsed.getTime()) &&
      parsed.getUTCFullYear() === Number(year) &&
      parsed.getUTCMonth() + 1 === Number(month) &&
      parsed.getUTCDate() === Number(day)
    );
  };

  const normalizeValue = (value) =>
    value === null || value === undefined ? "" : String(value).trim();

  const getField = (row, keys) => {
    for (const key of keys) {
      if (!key) continue;
      const value = normalizeValue(row[key]);
      if (value !== "") {
        return value;
      }
    }
    return "";
  };

  const detectMapping = (headersToDetect) => {
    const normalizedHeaders = headersToDetect.map(normalizeHeader);

    const bestHeader = (keys) => {
      const cleanKeys = keys.map(normalizeHeader);
      const exactMatchIndex = normalizedHeaders.findIndex((header) =>
        cleanKeys.includes(header)
      );
      if (exactMatchIndex >= 0) return headersToDetect[exactMatchIndex];

      const containsMatchIndex = normalizedHeaders.findIndex((header) =>
        cleanKeys.some((key) => header.includes(key))
      );
      if (containsMatchIndex >= 0) return headersToDetect[containsMatchIndex];

      let bestScore = 0;
      let bestIndex = -1;

      normalizedHeaders.forEach((header, index) => {
        const headerTokens = header.split(/[_\s]+/).filter(Boolean);
        let score = 0;

        cleanKeys.forEach((key) => {
          const keyTokens = key.split(/[_\s]+/).filter(Boolean);
          keyTokens.forEach((token) => {
            if (headerTokens.includes(token)) score += 2;
          });
        });

        if (score > bestScore) {
          bestScore = score;
          bestIndex = index;
        }
      });

      return bestScore > 0 ? headersToDetect[bestIndex] : "";
    };

    return {
      customerId: bestHeader(["customer_id", "id", "customerid", "client_id"]),
      fullName: bestHeader(["full_name", "name", "customer_name", "fullname", "client_name"]),
      email: bestHeader(["email", "e_mail", "mail", "email_address"]),
      phone: bestHeader(["phone_number", "phone", "mobile", "mobile_number", "contact_number"]),
      signupDate: bestHeader([
        "signup_date",
        "signupdate",
        "date_of_signup",
        "registered_date",
        "joined_date",
        "registration_date",
      ]),
      city: bestHeader(["city", "location", "town", "region", "state"]),
    };
  };

  const validateRows = (rowsToValidate, fieldMapping) => {
    let validRows = 0;
    let invalidRows = 0;
    const errorList = [];
    const MAX_ERRORS_DISPLAY = 1000;

    rowsToValidate.forEach((row, index) => {
      const customerId = normalizeValue(row[fieldMapping.customerId]);
      const fullName = normalizeValue(row[fieldMapping.fullName]);
      const email = normalizeValue(row[fieldMapping.email]);
      const phoneNumber = normalizeValue(row[fieldMapping.phone]);
      const signupDate = normalizeValue(row[fieldMapping.signupDate]);
      const city = fieldMapping.city ? normalizeValue(row[fieldMapping.city]) : "";
      let rowErrors = [];

      const shouldValidate = (fieldKey) => Boolean(fieldMapping[fieldKey]);

      if (shouldValidate("customerId")) {
        if (!customerId) {
          rowErrors.push("Missing customer_id");
        } else if (!validateCustomerId(customerId)) {
          rowErrors.push("Invalid customer_id");
        }
      }

      if (shouldValidate("fullName") && !fullName) {
        rowErrors.push("Missing name");
      }

      if (shouldValidate("email")) {
        if (!email) {
          rowErrors.push("Missing email");
        } else if (!validateEmail(email)) {
          rowErrors.push("Invalid Email");
        }
      }

      if (shouldValidate("phone")) {
        if (!phoneNumber) {
          rowErrors.push("Missing phone_number");
        } else if (!validatePhone(phoneNumber)) {
          rowErrors.push("Invalid Phone Number");
        }
      }

      if (shouldValidate("signupDate")) {
        if (!signupDate) {
          rowErrors.push("Missing signup_date");
        } else if (!validateSignupDate(signupDate)) {
          rowErrors.push("Invalid signup_date");
        }
      }

      if (shouldValidate("city") && !city) {
        rowErrors.push("Missing city");
      }

      if (rowErrors.length > 0) {
        invalidRows++;
        if (errorList.length < MAX_ERRORS_DISPLAY) {
          errorList.push({
            row: index + 2,
            issue: rowErrors.join(", "),
          });
        }
      } else {
        validRows++;
      }
    });

    setErrors(errorList);
    setReport({
      totalRows: rowsToValidate.length,
      validRows,
      invalidRows,
      errorsTruncated:
        errorList.length >= MAX_ERRORS_DISPLAY && invalidRows > MAX_ERRORS_DISPLAY,
    });
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    setFileName(file.name);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      transformHeader: (header) =>
        String(header || "")
          .trim()
          .toLowerCase()
          .replace(/\s+/g, "_")
          .replace(/[^a-z0-9_]/g, ""),
      complete: (results) => {
        if (results.errors && results.errors.length > 0) {
          console.warn("CSV Parse Errors:", results.errors);
        }

        const parsedHeaders = results.meta.fields || [];
        let rows = results.data || [];

        rows = rows.filter((row) =>
          Object.values(row).some(
            (val) => val !== null && val !== undefined && String(val).trim() !== ""
          )
        );

        const autoMapping = detectMapping(parsedHeaders);

        setHeaders(parsedHeaders);
        setRawRows(rows);
        setMapping(autoMapping);

        validateRows(rows, autoMapping);
      },
      error: (error) => {
        console.error("Error parsing CSV:", error);
        alert("Error parsing CSV file: " + error.message);
      },
    });
  };

  const handleMappingChange = (field, value) => {
    const nextMapping = { ...mapping, [field]: value };
    setMapping(nextMapping);
    validateRows(rawRows, nextMapping);
  };

  const handleRevalidate = () => {
    validateRows(rawRows, mapping);
  };

  const autoMapping = detectMapping(headers);
  const missingRequiredFields = fieldConfig
    .filter(
      (field) =>
        field.required && !mapping[field.field] && Boolean(autoMapping[field.field])
    )
    .map((field) => field.label.replace(/ \(optional\)$/, ""));

  return (
    <div 
      className="container" 
      onMouseMove={(e) => {
        setMousePosition({ x: e.clientX, y: e.clientY });
      }}
    >
      {/* Animated Background */}
      <div className="animated-bg">
        <motion.div 
          className="bg-gradient-1"
          animate={{ x: [0, 100, 0], y: [0, 50, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="bg-gradient-2"
          animate={{ x: [0, -80, 0], y: [0, -60, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="bg-gradient-3"
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Floating Particles */}
      <div className="particles">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="particle"
            initial={{ y: Math.random() * -100, opacity: 0 }}
            animate={{ y: [0, -50, 0], opacity: [0, 0.6, 0] }}
            transition={{ 
              duration: 4 + Math.random() * 4,
              repeat: Infinity,
              delay: Math.random() * 2
            }}
            style={{
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 8 + 2}px`,
              height: `${Math.random() * 8 + 2}px`,
            }}
          />
        ))}
      </div>

      {/* Hero Section */}
      <motion.div
        className="hero"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          Xeno Data Validation
        </motion.h1>
        <motion.p
          className="hero-subtitle"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
        >
          Upload customer datasets and instantly identify
          missing, invalid, and inconsistent records.
        </motion.p>
      </motion.div>

      {/* Upload Card with 3D Effect */}
      <motion.div
        className="upload-card-wrapper"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
      >
        <div className="upload-card">
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            📁 Upload Customer Dataset
          </motion.h2>

          <div className="upload-zone">
            <motion.p
              className="upload-text-main"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              ⬆️ Drag & Drop CSV File Here
            </motion.p>

            <motion.p
              className="upload-text-sub"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              or click below to browse files
            </motion.p>

            <motion.label
              className="custom-upload-btn"
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
            >
              Choose CSV File
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                hidden
              />
            </motion.label>
          </div>

          {fileName && (
            <motion.p
              className="file-name"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              📄 {fileName}
            </motion.p>
          )}
        </div>
      </motion.div>

      {headers.length > 0 && (
        <motion.div
          className="mapping-panel"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <h3>Field Mapping</h3>
          <p>Select the CSV column for each required field.</p>
            <div className="mapping-grid">
            {fieldConfig.map((item) => {
              const suggestion = autoMapping[item.field];
              const selected = mapping[item.field] || "";
              const helperText = selected
                ? `Mapped to ${selected}`
                : suggestion
                ? `Suggested ${suggestion}`
                : "No auto-match found";

              return (
                <label className="mapping-field" key={item.field}>
                  <div className="mapping-field-header">
                    <span>{item.label}</span>
                    {item.required && <span className="field-badge">Required</span>}
                  </div>
                  <select
                    value={selected}
                    onChange={(e) => handleMappingChange(item.field, e.target.value)}
                  >
                    <option value="">Select column</option>
                    {headers.map((header) => (
                      <option key={header} value={header}>
                        {header}
                      </option>
                    ))}
                  </select>
                  <p className="mapping-note">{helperText}</p>
                </label>
              );
            })}
          </div>
          <button className="revalidate-btn" onClick={handleRevalidate}>
            Revalidate with current mapping
          </button>
          {missingRequiredFields.length > 0 && (
            <p className="mapping-warning">
              Missing required mapping for: {missingRequiredFields.join(", ")}. If a field exists in your CSV, select it above.
            </p>
          )}
        </motion.div>
      )}

      {/* Stats Cards with 3D Flip Animation */}
      {report && (
        <motion.div
          className="stats"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          {[
            { value: report.totalRows, label: "📊 Total Records", index: 0 },
            { value: report.validRows, label: "✅ Valid Records", index: 1 },
            { value: report.invalidRows, label: "❌ Invalid Records", index: 2 },
          ].map((stat) => (
            <motion.div
              key={stat.index}
              className="stat-card"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 + stat.index * 0.1 }}
              whileHover={{
                rotateX: 5,
                rotateY: 5,
                scale: 1.08,
                y: -10,
              }}
            >
              <motion.div
                className="stat-card-inner"
                initial={{ rotateY: 0 }}
                whileHover={{ rotateY: 360 }}
                transition={{ duration: 0.8 }}
              >
                <h2>{stat.value}</h2>
                <p>{stat.label}</p>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Error Report Table */}
      {errors.length > 0 && (
        <motion.div
          className="error-card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            Error Report
            {report?.errorsTruncated && (
              <span className="truncated-note"> (Showing first 1000 errors)</span>
            )}
          </motion.h2>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Row Number</th>
                  <th>Issue</th>
                </tr>
              </thead>

              <tbody>
                {errors.map((error, index) => (
                  <motion.tr
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + index * 0.05 }}
                    whileHover={{ backgroundColor: "rgba(99, 102, 241, 0.2)", x: 5 }}
                  >
                    <td>{error.row}</td>
                    <td>{error.issue}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Empty State */}
      {!report && (
        <motion.div
          className="empty-message"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          <motion.div
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            ⭐ Upload a CSV file to begin validation
          </motion.div>
        </motion.div>
      )}

      {/* Footer */}
      <motion.div
        className="footer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
      >
        Built for Xeno Internship Assignment • By Mohamed Danish K
      </motion.div>
    </div>
  );
}

export default App;