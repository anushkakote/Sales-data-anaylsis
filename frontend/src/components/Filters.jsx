import React from 'react';

export default function Filters({ filters, setFilters, options }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="filters-bar animate-fade-in shadow-sm">
      <div className="input-group">
        <label htmlFor="start_date">Start Date</label>
        <input
          type="date"
          id="start_date"
          name="start_date"
          className="form-control"
          value={filters.start_date}
          onChange={handleChange}
        />
      </div>

      <div className="input-group">
        <label htmlFor="end_date">End Date</label>
        <input
          type="date"
          id="end_date"
          name="end_date"
          className="form-control"
          value={filters.end_date}
          onChange={handleChange}
        />
      </div>

      <div className="input-group">
        <label htmlFor="category">Category</label>
        <select
          id="category"
          name="category"
          className="form-control"
          value={filters.category}
          onChange={handleChange}
        >
          {options.categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="input-group">
        <label htmlFor="region">Region</label>
        <select
          id="region"
          name="region"
          className="form-control"
          value={filters.region}
          onChange={handleChange}
        >
          {options.regions.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      <div className="input-group" style={{ flexGrow: 1, minWidth: '200px' }}>
        <label htmlFor="product">Search Product</label>
        <input
          type="text"
          id="product"
          name="product"
          className="form-control"
          placeholder="e.g. Laptop"
          value={filters.product}
          onChange={handleChange}
        />
      </div>
    </div>
  );
}
