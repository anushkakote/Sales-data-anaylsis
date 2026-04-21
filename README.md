# Sales Data Analysis and Visualization System

A modern, responsive full-stack web application designed to upload, process, and analyze large sales datasets (100k+ rows) through an interactive dashboard with premium glassmorphism aesthetics.

## Tech Stack
- **Frontend**: React (Vite), Recharts, Lucide React, Vanilla CSS with custom variables.
- **Backend**: Python Flask, Pandas, SQLAlchemy, Flask-CORS.
- **Database**: MySQL (Defaulting to SQLite fallback if MySQL is not setup natively).

## Step-by-step Setup Guide

### 1. Database Setup (Optional if using SQLite fallback)
If you wish to use MySQL (as required for scale):
1. Install and start a MySQL Server (e.g., XAMPP, MySQL Workbench).
2. Create a database named `sales_db`.
3. Open `backend/app.py` and modify the connection string `MYSQL_URL` to match your credentials (default: `mysql+pymysql://root:@localhost/sales_db`).
4. You can manually run the `database/schema.sql` to initialize the table.

*(If MySQL connection fails, the app automatically creates a local SQLite database for instantaneous testing).*

### 2. Run Backend API
1. Open a terminal and navigate to the `backend` directory.
2. Initialize virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Generate the sample dataset of 100,000 rows (this creates a file `sample_sales_data.csv` in the project root):
   ```bash
   python generate_data.py
   ```
5. Run the server:
   ```bash
   python app.py
   ```
   *(The API will be available at http://localhost:5000)*

### 3. Run Frontend Application
1. Open a new terminal and navigate to the `frontend` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the application in your browser (usually `http://localhost:5173`).

## Usage Instructions
1. Open the web app.
2. Click **Upload Data** located on the top right.
3. Select the `sample_sales_data.csv` generated in the root directory.
4. Wait for processing (Pandas will validate, clean, chunk, and insert 100,000 rows).
5. Interact with filters to dynamically refresh metrics, charts, and the data table.
6. Toggle Dark Mode using the moon/sun icon.
7. Click "Export CSV" to download the filtered table.
