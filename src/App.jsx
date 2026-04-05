import React, { useState, useEffect, useMemo } from 'react';
import ReactDOM from 'react-dom/client';
import LoginPage from './pages/auth/LoginPage';
import InspectionPage from './pages/employee/InspectionPage';
import DashboardPage from './pages/admin/DashboardPage';
import GraphsPage from './pages/admin/GraphsPage';
import ReportsPage from './pages/shared/ReportsPage';
import EmployeesPage from './pages/admin/EmployeesPage';
import SettingsPage from './pages/admin/SettingsPage';
import Profile from './components/Profile';
import ReportModal from './components/ReportModal';
import AppHeader from './components/AppHeader';
import NavigationTabs from './components/NavigationTabs';
import SuccessNotification from './components/SuccessNotification';
import { handleExportReport } from './utils/reportExport';
import './index.css';

function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('inspection');
  const [inspectionResults, setInspectionResults] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccessNotification, setShowSuccessNotification] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);


  const [allInspectionRecords, setAllInspectionRecords] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [dbConnected, setDbConnected] = useState(true);



  /* ===============================
     DATA LOADING
  =============================== */

  useEffect(() => {
    // Persist inspection records locally but guard against storage quota exceed
    try {
      const serialized = JSON.stringify(allInspectionRecords);
      // avoid storing extremely large data
      if (serialized.length < 2000000) { // ~2MB threshold
        localStorage.setItem('inspectionRecords', serialized);
      } else {
        console.warn('Inspection records too large to store locally, skipping.');
      }
    } catch (err) {
      console.warn('Failed to persist inspection records:', err);
    }
  }, [allInspectionRecords]);

  useEffect(() => {
    setInspectionResults(null);

    // Listen for exportReport event from InspectionPage
    const handleExportReportEvent = async (event) => {
      try {
        const { handleExportReport: exportReport } = await import('./utils/reportExport');
        await exportReport(event.detail);
      } catch (error) {
        console.error('Error exporting report:', error);
        alert('Failed to export report: ' + error.message);
      }
    };

    window.addEventListener('exportReport', handleExportReportEvent);

    return () => {
      window.removeEventListener('exportReport', handleExportReportEvent);
    };
  }, []);

  const loadInspectionRecords = async () => {
    try {
      const apiUrl = window.API_BASE_URL ?
        `${window.API_BASE_URL}/inspections?role=${user?.role || 'employee'}&employeeId=${user?.employeeId || ''}` :
        `http://localhost:5000/api/inspections?role=${user?.role || 'employee'}&employeeId=${user?.employeeId || ''}`;

      const response = await fetch(apiUrl);
      if (!response.ok) throw new Error('Failed to fetch inspection records');

      const records = await response.json();

      const transformedRecords = records.map(record => ({
        id: record.itemId || `INS-${Date.now()}`,
        date: new Date(record.timestamp).toLocaleString(),
        item: record.item || 'Bullet Inspection',
        status: record.status,
        defects: record.defects || 0,
        defectDetails: record.defectDetails || [],
        confidence: record.confidence,
        employeeId: record.employeeId,
        employeeName: record.employeeName,
        details: record.details || {},
        image: record.image || ''
      }));

      setAllInspectionRecords(transformedRecords);
      setDbConnected(true);
    } catch (error) {
      console.error(error);
      setAllInspectionRecords([]);
      setDbConnected(false);
    }
  };

  const loadEmployees = async () => {
    try {
      // Wait for API_BASE_URL to be available
      let apiUrl = 'http://localhost:5000/api/users'; // fallback
      if (window.API_BASE_URL) {
        apiUrl = `${window.API_BASE_URL}/users`;
      }

      const response = await fetch(apiUrl);
      if (!response.ok) throw new Error('Failed to fetch employees');

      const users = await response.json();
      const employees = users
        .filter(user => user.role === 'employee')
        .map(user => ({
          id: user.employeeId,
          name: user.name,
          email: user.email,
          role: user.role,
          department: 'Quality Control',
          status: 'Active'
        }));

      setAllEmployees(employees);
      setDbConnected(true);
    } catch (error) {
      console.error(error);
      setAllEmployees([]);
      setDbConnected(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    if (user) loadInspectionRecords();
  }, [user]);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      // Load profile image from saved profile data
      const savedProfile = localStorage.getItem(`user_profile_${userData.email}`);
      if (savedProfile) {
        try {
          const profileData = JSON.parse(savedProfile);
          userData.profileImage = profileData.profileImage || userData.profileImage;
        } catch (error) {
          console.error('Error loading profile image:', error);
        }
      }
      setUser(userData);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') setActiveTab('dashboard');
    if (user?.role === 'employee') setActiveTab('inspection');
  }, [user]);

  useEffect(() => {
    if (showSuccessNotification) {
      const timer = setTimeout(() => setShowSuccessNotification(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showSuccessNotification]);

  const getFilteredRecords = () => {
    if (!user) return [];
    if (user.role === 'admin') return allInspectionRecords;
    return allInspectionRecords.filter(
      record => record.employeeId === user.employeeId
    );
  };

  const dashboardStats = useMemo(() => {
    const total = allInspectionRecords.length;
    const passed = allInspectionRecords.filter(r => r.status === 'Passed').length;
    const failed = total - passed;
    const avgConfidence = total
      ? allInspectionRecords.reduce((sum, r) => sum + (r.confidence || 0), 0) / total
      : 0;

    // Calculate defects by type
    const defectsByType = {};
    allInspectionRecords.forEach(record => {
      if (record.defectDetails && Array.isArray(record.defectDetails)) {
        record.defectDetails.forEach(defect => {
          const type = defect.type || 'Unknown';
          defectsByType[type] = (defectsByType[type] || 0) + 1;
        });
      }
    });

    return { total, passed, failed, avgConfidence, defectsByType };
  }, [allInspectionRecords]);

  /* ===============================
     AUTH
  =============================== */

  const handleAuthSubmit = async (formData, isLogin) => {
    try {
      const endpoint = isLogin ? '/api/login' : '/api/register';
      const apiUrl = window.API_BASE_URL ? `${window.API_BASE_URL}${endpoint}` : `http://localhost:5000${endpoint}`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      if (isLogin) {
        // Store user data and token
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('token', data.token);
        setUser(data.user);
      } else {
        // Registration successful, switch to login
        alert('Registration successful! Please login with your credentials.');
      }
    } catch (error) {
      console.error('Authentication error:', error);
      alert(error.message || 'Authentication failed. Please try again.');
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
  };

  const handleInspectionComplete = async (results) => {
    try {
      setShowSuccessNotification(true);
      // Reload inspection records to show the new inspection
      await loadInspectionRecords();
    } catch (error) {
      console.error('Error handling inspection complete:', error);
    }
  };

  const handleViewReport = (record) => {
    setSelectedReport(record);
    setShowReportModal(true);
  };

  const handleExportReport = async (record) => {
    try {
      const { handleExportReport: exportReport } = await import('./utils/reportExport');
      await exportReport(record);
    } catch (error) {
      console.error('Error exporting report:', error);
      alert('Failed to export report: ' + error.message);
    }
  };

  const handleDeleteReport = async (recordId) => {
    if (!window.confirm('Are you sure you want to delete this report?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const apiUrl = window.API_BASE_URL ? `${window.API_BASE_URL}/inspections/${recordId}` : `http://localhost:5000/api/inspections/${recordId}`;

      const response = await fetch(apiUrl, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete report');
      }

      await loadInspectionRecords();
    } catch (error) {
      console.error('Error deleting report:', error);
      alert('Failed to delete report: ' + error.message);
    }
  };

  /* ===============================
     AUTH PAGE
  =============================== */

  if (!user) {
    return <LoginPage onLogin={handleAuthSubmit} />;
  }

  /* ===============================
     MAIN APP UI
  =============================== */

  return (
    <div
      className="min-h-screen transition-all duration-500 bg-[#0B0F14] text-gray-200"
    >
      {/* Tactical Grid Background */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #16A34A 1px, transparent 1px), linear-gradient(to bottom, #16A34A 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }}
      ></div>

      <AppHeader
        user={user}
      />

      <NavigationTabs
        user={user}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={handleLogout}
      />

      {showSuccessNotification && (
        <SuccessNotification
          message="Inspection Complete"
          subMessage="Results have been saved to history"
        />
      )}

      <main className="max-w-7xl mx-auto px-6 py-8 relative z-10">
        {activeTab === 'inspection' && (
          <InspectionPage
            user={user}
            onInspectionComplete={handleInspectionComplete}
            isProcessing={isProcessing}
            setIsProcessing={setIsProcessing}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardPage
            dashboardStats={dashboardStats}
            dbConnected={dbConnected}
            totalEmployees={allEmployees.length}
            onExportAllReports={() => alert('Export all reports feature coming soon!')}
            onAddEmployee={() => setActiveTab('employees')}
          />
        )}

        {activeTab === 'history' && (
          <ReportsPage
            user={user}
            records={getFilteredRecords()}
            onViewReport={handleViewReport}
            onExportReport={handleExportReport}
            onDeleteReport={handleDeleteReport}
          />
        )}

        {activeTab === 'graphs' && (
          <GraphsPage records={getFilteredRecords()} />
        )}

        {activeTab === 'employees' && (
          <EmployeesPage employees={allEmployees} />
        )}

        {activeTab === 'profile' && (
          <Profile user={user} allEmployees={allEmployees} allInspectionRecords={allInspectionRecords} />
        )}

        {activeTab === 'settings' && <SettingsPage />}
      </main>

      {showReportModal && selectedReport && (
        <ReportModal
          report={selectedReport}
          user={user}
          onExport={handleExportReport}
          onClose={() => setShowReportModal(false)}
        />
      )}
    </div>
  );
}

export default App;

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
