// RecentActivity.js
import React from 'react';

const RecentActivity = () => {
  const activities = [
    { action: 'New user registered', time: '2 minutes ago', type: 'user' },
    { action: 'Order #1234 completed', time: '15 minutes ago', type: 'order' },
    { action: 'System backup completed', time: '1 hour ago', type: 'system' },
    { action: 'New review received', time: '2 hours ago', type: 'review' }
  ];

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-header bg-transparent border-bottom-0 pt-3">
        <h5 className="mb-0">Recent Activity</h5>
      </div>
      <div className="card-body">
        <div className="activity-list">
          {activities.map((activity, index) => (
            <div key={index} className="d-flex align-items-center py-2 border-bottom">
              <div className={`activity-dot bg-${
                activity.type === 'user' ? 'primary' : 
                activity.type === 'order' ? 'success' : 
                activity.type === 'system' ? 'warning' : 'info'
              } rounded-circle me-3`}></div>
              <div className="flex-grow-1">
                <p className="mb-0">{activity.action}</p>
                <small className="text-muted">{activity.time}</small>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RecentActivity;