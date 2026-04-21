import React from 'react';
import { DollarSign, ShoppingCart, Package, TrendingUp } from 'lucide-react';

export default function SummaryCards({ summary }) {
  const cards = [
    {
      title: 'Total Revenue',
      value: summary ? `$${summary.total_revenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '$0.00',
      icon: <DollarSign size={24} />,
      delay: 'delay-100',
    },
    {
      title: 'Total Orders',
      value: summary ? summary.total_orders.toLocaleString() : '0',
      icon: <ShoppingCart size={24} />,
      delay: 'delay-200',
    },
    {
      title: 'Items Sold',
      value: summary ? summary.total_items_sold.toLocaleString() : '0',
      icon: <Package size={24} />,
      delay: 'delay-300',
    }
  ];

  return (
    <div className="summary-cards">
      {cards.map((card, index) => (
        <div key={index} className={`glass-panel animate-fade-in ${card.delay}`} style={{ position: 'relative', overflow: 'hidden' }}>
          <div className="flex justify-between items-start">
            <div className="card-icon-wrapper" style={{ marginBottom: '12px' }}>
              {card.icon}
            </div>
            <div className="flex items-center gap-1 text-sm text-accent bg-accent/10 px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--accent-light)' }}>
              <TrendingUp size={14} />
              <span style={{ fontWeight: 500 }}>+2.4%</span>
            </div>
          </div>
          <div className="card-value" style={{ fontSize: '28px' }}>{card.value}</div>
          <div className="card-label">{card.title}</div>
        </div>
      ))}
    </div>
  );
}
