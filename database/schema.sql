CREATE DATABASE IF NOT EXISTS sales_db;
USE sales_db;

CREATE TABLE IF NOT EXISTS sales_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    OrderID VARCHAR(50) NOT NULL,
    Date DATE NOT NULL,
    Customer VARCHAR(255) NOT NULL,
    Product VARCHAR(255) NOT NULL,
    Category VARCHAR(100) NOT NULL,
    Region VARCHAR(100) NOT NULL,
    Quantity INT NOT NULL,
    UnitPrice DECIMAL(10, 2) NOT NULL,
    TotalSales DECIMAL(12, 2) NOT NULL
);

-- Index recommendations for optimizing queries on 100k+ rows
CREATE INDEX idx_category ON sales_data (Category);
CREATE INDEX idx_region ON sales_data (Region);
CREATE INDEX idx_date ON sales_data (Date);
