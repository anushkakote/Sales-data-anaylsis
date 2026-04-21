import pandas as pd
import random
import uuid
from datetime import datetime, timedelta

def generate_sales_data(num_rows=100000, filename='../sample_sales_data.csv'):
    print(f"Generating {num_rows} rows of sales data...")
    
    categories = {
        'Electronics': ['Laptop', 'Smartphone', 'Tablet', 'Headphones', 'Smartwatch'],
        'Clothing': ['T-Shirt', 'Jeans', 'Sneakers', 'Jacket', 'Sweater'],
        'Home & Garden': ['Plant', 'Chair', 'Desk', 'Lamp', 'Blender'],
        'Sports': ['Basketball', 'Yoga Mat', 'Dumbbells', 'Tennis Racket', 'Bicycle']
    }
    
    regions = ['North', 'South', 'East', 'West', 'Central']
    
    start_date = datetime(2023, 1, 1)
    
    data = []
    
    for _ in range(num_rows):
        order_id = f"ORD-{str(uuid.uuid4())[:8].upper()}"
        days_offset = random.randint(0, 365*2) # Random date in 2023-2024
        order_date = (start_date + timedelta(days=days_offset)).strftime('%Y-%m-%d')
        
        customer = f"Customer_{random.randint(1000, 9999)}"
        category = random.choice(list(categories.keys()))
        product = random.choice(categories[category])
        region = random.choice(regions)
        
        quantity = random.randint(1, 10)
        
        # Base prices depending on category roughly
        if category == 'Electronics':
            unit_price = round(random.uniform(50.0, 1500.0), 2)
        elif category == 'Clothing':
            unit_price = round(random.uniform(10.0, 100.0), 2)
        elif category == 'Home & Garden':
            unit_price = round(random.uniform(20.0, 300.0), 2)
        else:
            unit_price = round(random.uniform(15.0, 250.0), 2)
            
        total_sales = round(quantity * unit_price, 2)
        
        # Randomly introduce some missing values (about 1% of the time for customer or region)
        # to test the preprocessing logic
        if random.random() < 0.01:
            customer = None
        if random.random() < 0.01:
            region = None
            
        data.append([order_id, order_date, customer, product, category, region, quantity, unit_price, total_sales])
        
    df = pd.DataFrame(data, columns=['OrderID', 'Date', 'Customer', 'Product', 'Category', 'Region', 'Quantity', 'UnitPrice', 'TotalSales'])
    
    df.to_csv(filename, index=False)
    print(f"Data saved to {filename}")

if __name__ == '__main__':
    generate_sales_data(100000)
