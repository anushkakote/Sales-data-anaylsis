import os
import io
import math
from flask import Flask, request, jsonify
from flask_cors import CORS
from sqlalchemy import create_engine, text
from sqlalchemy.exc import OperationalError
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta

app = Flask(__name__)
CORS(app)

# Database Configuration
# Default to MySQL as requested, but provide SQLite fallback for out-of-the-box running if MySQL isn't set up.
MYSQL_URL = os.environ.get('DATABASE_URL', 'mysql+pymysql://root:@localhost/sales_db')
SQLITE_URL = 'sqlite:///sales_fallback.db'

try:
    # Try connecting to MySQL
    engine = create_engine(MYSQL_URL)
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    print("Successfully connected to MySQL database engine.")
except Exception as e:
    print(f"Failed to connect to MySQL ({e}). Falling back to SQLite for testing.")
    engine = create_engine(SQLITE_URL)
    with engine.connect() as conn:
        conn.execute(text("CREATE TABLE IF NOT EXISTS sales_data (id INTEGER PRIMARY KEY)"))

TABLE_NAME = 'sales_data'

def chunker(seq, size):
    return (seq[pos:pos + size] for pos in range(0, len(seq), size))

@app.route('/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    if not file.filename.endswith('.csv'):
        return jsonify({'error': 'Only CSV files are allowed'}), 400

    try:
        # Read CSV file using pandas
        stream = io.StringIO(file.stream.read().decode("UTF8"), newline=None)
        df = pd.read_csv(stream)
        
        # --- NEW FIX: Schema Mapper ---
        # Map the incoming retail_sales_big_dataset columns to the system's expected columns
        column_mapping = {
            'Order_ID': 'OrderID',
            'Order_Date': 'Date',
            'Customer_ID': 'Customer',
            'Product_Name': 'Product',
            'Product_Category': 'Category',
            'Sales': 'TotalSales'
        }
        df = df.rename(columns=column_mapping)
        
        # The new CSV doesn't have UnitPrice, so we calculate it dynamically
        if 'UnitPrice' not in df.columns and 'TotalSales' in df.columns and 'Quantity' in df.columns:
            # Calculate UnitPrice, avoiding division by zero
            df['UnitPrice'] = np.where(df['Quantity'] > 0, df['TotalSales'] / df['Quantity'], 0.0)

        # 4. Data Preprocessing
        # Validate required columns
        required_columns = ['OrderID', 'Date', 'Customer', 'Product', 'Category', 'Region', 'Quantity', 'UnitPrice', 'TotalSales']
        missing_cols = [col for col in required_columns if col not in df.columns]
        if missing_cols:
            return jsonify({'error': f'Missing required columns: {", ".join(missing_cols)}'}), 400

        # Handle missing values: Fill missing Customer or Region with 'Unknown'
        df['Customer'] = df['Customer'].fillna('Unknown')
        df['Region'] = df['Region'].fillna('Unknown')
        
        # Drop rows where critical fields are missing
        df = df.dropna(subset=['OrderID', 'Date', 'Category', 'Quantity', 'UnitPrice'])
        
        # Format dates
        df['Date'] = pd.to_datetime(df['Date'], errors='coerce').dt.strftime('%Y-%m-%d')
        df = df.dropna(subset=['Date']) # Drop if date was unparseable

        # Type conversions to ensure cleanliness
        df['Quantity'] = pd.to_numeric(df['Quantity'], errors='coerce').fillna(0).astype(int)
        df['UnitPrice'] = pd.to_numeric(df['UnitPrice'], errors='coerce').fillna(0.0)
        df['TotalSales'] = pd.to_numeric(df['TotalSales'], errors='coerce').fillna(0.0)

        # Recalculate TotalSales just to be sure if there was an error in CSV
        df.loc[df['TotalSales'] == 0, 'TotalSales'] = df['Quantity'] * df['UnitPrice']

        # Store uploaded data in DB 
        df.to_sql(TABLE_NAME, con=engine, if_exists='replace', index=False, chunksize=10000)
        
        return jsonify({
            'message': 'File successfully uploaded and processed',
            'rows_inserted': len(df)
        }), 200

    except Exception as e:
        print(f"Error during upload: {e}")
        return jsonify({'error': str(e)}), 500

def build_filter_query(base_query, request_args, is_pandas=False):
    """Helper to build WHERE clause for SQL based on filters"""
    filters = []
    
    # Date Range
    start_date = request_args.get('start_date')
    end_date = request_args.get('end_date')
    if start_date:
        filters.append(f"Date >= '{start_date}'")
    if end_date:
        filters.append(f"Date <= '{end_date}'")
        
    # Category
    category = request_args.get('category')
    if category and category != 'All':
        filters.append(f"Category = '{category}'")
        
    # Region
    region = request_args.get('region')
    if region and region != 'All':
        filters.append(f"Region = '{region}'")

    # Product
    product = request_args.get('product')
    if product:
        filters.append(f"Product LIKE '%{product}%'")

    where_clause = " AND ".join(filters)
    if where_clause:
        return f"{base_query} WHERE {where_clause}"
    return base_query

@app.route('/sales-summary', methods=['GET'])
def sales_summary():
    try:
        query = "SELECT SUM(TotalSales) as total_revenue, COUNT(DISTINCT OrderID) as total_orders, SUM(Quantity) as total_items_sold FROM sales_data"
        query = build_filter_query(query, request.args)
        
        df = pd.read_sql(query, con=engine)
        result = df.to_dict('records')[0]
        
        # Handle NA values when table is empty
        return jsonify({
            'total_revenue': float(result['total_revenue']) if pd.notna(result['total_revenue']) else 0,
            'total_orders': int(result['total_orders']) if pd.notna(result['total_orders']) else 0,
            'total_items_sold': int(result['total_items_sold']) if pd.notna(result['total_items_sold']) else 0
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/category-sales', methods=['GET'])
def category_sales():
    try:
        query = "SELECT Category, SUM(TotalSales) as total_sales FROM sales_data"
        query = build_filter_query(query, request.args)
        query += " GROUP BY Category ORDER BY total_sales DESC"
        
        df = pd.read_sql(query, con=engine)
        return jsonify(df.to_dict('records'))
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/region-sales', methods=['GET'])
def region_sales():
    try:
        query = "SELECT Region, SUM(TotalSales) as total_sales FROM sales_data"
        query = build_filter_query(query, request.args)
        query += " GROUP BY Region ORDER BY total_sales DESC"
        
        df = pd.read_sql(query, con=engine)
        return jsonify(df.to_dict('records'))
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/monthly-trends', methods=['GET'])
def monthly_trends():
    try:
        # SQLite uses strftime('%Y-%m', Date) but MySQL uses DATE_FORMAT(Date, '%Y-%m')
        # To be DB agnostic here, we read grouped data or format in pandas.
        # Given it could be 100k rows, reading all raw is bad.
        # Let's try SUBSTR for cross-compatibility (both support SUBSTR(Date, 1, 7))
        query = "SELECT SUBSTR(Date, 1, 7) as month, SUM(TotalSales) as total_sales FROM sales_data"
        query = build_filter_query(query, request.args)
        query += " GROUP BY SUBSTR(Date, 1, 7) ORDER BY month ASC"
        
        df = pd.read_sql(query, con=engine)
        return jsonify(df.to_dict('records'))
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/filtered-data', methods=['GET'])
def filtered_data():
    try:
        query = "SELECT * FROM sales_data"
        query = build_filter_query(query, request.args)
        
        # Pagination
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 50))
        offset = (page - 1) * per_page
        
        query += f" LIMIT {per_page} OFFSET {offset}"
        
        df = pd.read_sql(query, con=engine)
        return jsonify(df.to_dict('records'))
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/filter-options', methods=['GET'])
def filter_options():
    try:
        categories = pd.read_sql("SELECT DISTINCT Category FROM sales_data WHERE Category IS NOT NULL", con=engine)['Category'].tolist()
        regions = pd.read_sql("SELECT DISTINCT Region FROM sales_data WHERE Region IS NOT NULL", con=engine)['Region'].tolist()
        
        return jsonify({
            'categories': ['All'] + categories,
            'regions': ['All'] + regions
        })
    except Exception as e:
         return jsonify({'error': str(e), 'categories': ['All'], 'regions': ['All']}), 500

@app.route('/sales-forecast', methods=['GET'])
def sales_forecast():
    try:
        # Group by month and sum sales
        query = "SELECT SUBSTR(Date, 1, 7) as month, SUM(TotalSales) as total_sales FROM sales_data"
        query = build_filter_query(query, request.args)
        query += " GROUP BY SUBSTR(Date, 1, 7) ORDER BY month ASC"
        
        df = pd.read_sql(query, con=engine)
        if df.empty or len(df) < 2:
            return jsonify([]) # Not enough data to predict
            
        # Convert month to datetime for easier extrapolation
        df['month_dt'] = pd.to_datetime(df['month'] + '-01')
        
        # --- THE FIX: Safe month calculation without using numpy timedelta ---
        min_date = df['month_dt'].min()
        df['month_num'] = (df['month_dt'].dt.year - min_date.year) * 12 + (df['month_dt'].dt.month - min_date.month)
        
        x = df['month_num'].values
        y = df['total_sales'].values
        
        # Fit linear regression line
        coeffs = np.polyfit(x, y, 1)
        poly_fn = np.poly1d(coeffs)
        
        # Predict next 6 months
        last_date = df['month_dt'].max()
        last_month_num = int(df['month_num'].max())
        
        predictions = []
        for i in range(1, 7):
            next_num = last_month_num + i
            # Calculate next month date
            next_date = last_date + relativedelta(months=i)
            pred_sales = max(0, poly_fn(next_num)) # Don't predict negative sales
            
            predictions.append({
                'month': next_date.strftime('%Y-%m'),
                'total_sales': pred_sales,
                'is_prediction': True
            })
            
        # Combine historical and predictions for a seamless chart
        historical = df[['month', 'total_sales']].copy()
        historical['is_prediction'] = False
        
        result = pd.concat([historical, pd.DataFrame(predictions)])
        
        return jsonify(result.to_dict('records'))
    except Exception as e:
        print(f"Forecast Error: {e}") # Added print for easier debugging
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
