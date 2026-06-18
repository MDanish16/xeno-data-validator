# 🚀 Xeno Data Validation Platform

A modern React-based web application that validates customer datasets uploaded in CSV format. The platform identifies missing, invalid, and inconsistent records and generates a detailed validation report for data quality analysis.

## 🌐 Live Demo

**Hosted Application:**
https://xeno-data-validator-one.vercel.app

## 📂 GitHub Repository

https://github.com/MDanish16/xeno-data-validator

---

# 📖 Project Overview

The Xeno Data Validation Platform was developed as part of an internship assignment to demonstrate data validation, data quality checks, frontend development, and deployment skills.

The application allows users to upload customer datasets in CSV format and automatically validates records based on predefined business rules.

The system detects:

* Missing fields
* Invalid email addresses
* Invalid phone numbers
* Incomplete customer records
* Data inconsistencies

After validation, the platform generates a summary report showing valid and invalid records along with detailed error information.

---

# ✨ Features

### 📁 CSV File Upload

Upload customer datasets in CSV format through an intuitive user interface.

### ✅ Data Validation

Automatically validates:

* Required fields
* Email format
* Phone number format
* Missing values

### 📊 Validation Summary

Displays:

* Total Records
* Valid Records
* Invalid Records

### ⚠️ Error Reporting

Generates a detailed error table showing:

* Row Number
* Validation Issue

### 🎨 Modern User Interface

* Dark theme dashboard
* Responsive design
* Gradient UI elements
* Modern card layout
* Interactive upload section

### ☁️ Cloud Deployment

Application is deployed publicly using Vercel.

---

# 🛠️ Technology Stack

## Frontend

* React.js
* Vite
* JavaScript (ES6+)

## Libraries Used

* PapaParse (CSV Parsing)

## Deployment

* GitHub
* Vercel

---

# 📋 Validation Rules

The application currently validates:

### Email Validation

Valid example:

[john@example.com](mailto:john@example.com)

Invalid example:

johnexample.com

---

### Phone Number Validation

Accepted:

* 10 digit phone numbers
* 8 digit phone numbers

Invalid:

* Empty values
* Incorrect lengths

---

### Missing Value Validation

Any empty or null field is reported as:

Missing field_name

Example:

Missing full_name

---

# 📷 Application Workflow

1. Upload CSV file
2. Parse CSV data using PapaParse
3. Validate each record
4. Detect errors
5. Generate validation report
6. Display results to the user

---

# 🚀 Installation & Setup

Clone the repository:

```bash
git clone https://github.com/MDanish16/xeno-data-validator.git
```

Navigate into project folder:

```bash
cd xeno-data-validator
```

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

---

# 📊 Sample Output

Validation Report:

* Total Rows: 300
* Valid Rows: 285
* Invalid Rows: 15

Error Report:

| Row | Issue                |
| --- | -------------------- |
| 3   | Missing full_name    |
| 7   | Invalid Email        |
| 15  | Invalid Phone Number |

---

# 🎯 Internship Assignment Objectives Achieved

✅ CSV Data Upload

✅ Data Validation Logic

✅ Error Detection

✅ Validation Reporting

✅ Modern React Frontend

✅ GitHub Version Control

✅ Public Deployment

✅ Hosted Product URL

---

# 👨‍💻 Developer

**Mohamed Danish**

B.Tech Computer Science Engineering

GitHub: https://github.com/MDanish16

---

# 📄 License

This project was developed for educational and internship evaluation purposes.
