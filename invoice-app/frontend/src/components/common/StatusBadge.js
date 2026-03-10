import React from 'react';

const map = {
  Completed: 'badge-completed',
  Pending:   'badge-pending',
  Draft:     'badge-draft',
  Cancelled: 'badge-cancelled',
};

export default function StatusBadge({ status }) {
  return <span className={`badge ${map[status] || 'badge-draft'}`}>{status}</span>;
}
