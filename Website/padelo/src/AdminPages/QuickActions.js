// QuickActions.js
import React from 'react';
import { FiUsers, FiFile, FiSettings } from 'react-icons/fi';

const QuickActions = () => {
  return (
    <div className="card border-0 shadow-sm">
      <div className="card-header bg-transparent border-bottom-0 pt-3">
        <h5 className="mb-0">Quick Actions</h5>
      </div>
      <div className="card-body">
        <div className="d-grid gap-2">
          <button className="btn btn-primary d-flex align-items-center justify-content-center">
            <FiUsers className="me-2" />
            Add New User
          </button>
          <button className="btn btn-outline-secondary d-flex align-items-center justify-content-center">
            <FiFile className="me-2" />
            Generate Report
          </button>
          <button className="btn btn-outline-secondary d-flex align-items-center justify-content-center">
            <FiSettings className="me-2" />
            System Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuickActions;