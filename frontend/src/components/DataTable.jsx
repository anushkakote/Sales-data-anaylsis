import React from 'react';
import { ChevronLeft, ChevronRight, FileDown } from 'lucide-react';

export default function DataTable({ data, page, setPage, totalRecords, onDownload }) {
  const formatCurrency = (val) => val != null ? `$${parseFloat(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-';

  return (
    <div className="glass-panel animate-fade-in delay-300 mt-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl">Detailed Sales Data</h3>
        <button onClick={onDownload} className="btn btn-secondary">
          <FileDown size={16} /> Export CSV
        </button>
      </div>

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Category</th>
              <th>Region</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? data.map((row, i) => (
              <tr key={i}>
                <td>{row.OrderID}</td>
                <td>{row.Date}</td>
                <td>{row.Customer}</td>
                <td>{row.Product}</td>
                <td>{row.Category}</td>
                <td>{row.Region}</td>
                <td>{row.Quantity}</td>
                <td>{formatCurrency(row.UnitPrice)}</td>
                <td style={{ fontWeight: 500 }}>{formatCurrency(row.TotalSales)}</td>
              </tr>
            )) : (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '32px' }}>
                  No data available. Adjust filters or upload a CSV file.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {data.length > 0 && (
        <div className="pagination">
          <span className="text-sm text-secondary">Page {page}</span>
          <div className="flex gap-2">
            <button
              className="btn btn-secondary"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setPage(p => p + 1)}
              disabled={data.length < 50}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
