import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { SchoolProvider } from './context/SchoolContext';

import Layout from './components/layout/Layout';
import Dashboard from './routes/Dashboard';
import Login from './routes/Login';
import Schools from './routes/Schools';
import Branches from './routes/Branches';
import Users from './routes/Users';
import StudentDashboard from './routes/student/StudentDashboard';
import Attendance from './routes/student/Attendance';
import Assignments from './routes/student/Assignments';
import ClassWork from './routes/student/ClassWork';
import Notifications from './routes/student/Notifications';
import Timetable from './routes/student/Timetable';
import Events from './routes/student/Events';
import Marks from './routes/student/Marks';
import Leave from './routes/student/Leave';
import Profile from './routes/student/Profile';
import StudentMaster from './routes/student/StudentMaster';

import StudentForm from './routes/student/StudentForm';
import Library from './routes/student/Library';
import Transport from './routes/student/Transport';
import Documents from './routes/student/Documents';
import Payments from './routes/parent/Payments';
import Announcements from './routes/Announcements';
import PrincipalDashboard from './routes/principal/PrincipalDashboard';

import RoleRoute from './components/RoleRoute';
import HomeRedirect from './components/HomeRedirect';

const queryClient = new QueryClient();

// Inline Dashboard component removed in favor of routes/Dashboard.tsx

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SchoolProvider>
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Layout />}>
                <Route index element={
                  <>
                    <HomeRedirect />
                    <RoleRoute allowedRoles={['Admin', 'SuperAdmin', 'Teacher']}>
                      <Dashboard />
                    </RoleRoute>
                  </>
                } />
                <Route path="schools" element={<Schools />} />
                <Route path="branches" element={<Branches />} />
                <Route path="users" element={<Users />} />
                <Route path="reports" element={<div>Reports Placeholder</div>} />
                <Route path="principal" element={<PrincipalDashboard />} />

                {/* Student Dashboard - Restricted to Student/Parent */}
                <Route element={<RoleRoute allowedRoles={['Student', 'Parent']} />}>
                  <Route path="student" element={<StudentDashboard />} />
                </Route>

                {/* Shared Accessible Routes (Student/Parent/Teacher) */}
                <Route path="student" element={<RoleRoute allowedRoles={['Student', 'Parent', 'Teacher']} />}>
                  <Route path="fees" element={<Payments />} />
                  <Route path="library" element={<Library />} />
                  <Route path="timetable" element={<Timetable />} />
                  <Route path="attendance" element={<Attendance />} />
                  <Route path="announcements" element={<Announcements />} />
                  <Route path="assignments" element={<Assignments />} />
                  <Route path="classwork" element={<ClassWork />} />
                  <Route path="notifications" element={<Notifications />} />
                  <Route path="events" element={<Events />} />
                  <Route path="marks" element={<Marks />} />
                  <Route path="leave" element={<Leave />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="documents" element={<Documents />} />
                  <Route path="transport" element={<Transport />} />
                </Route>


                {/* Admin Student Master */}
                <Route path="students" element={<StudentMaster />} />
                <Route path="students/create" element={<StudentForm />} />
                <Route path="students/edit/:id" element={<StudentForm />} />
              </Route>
            </Routes>
          </Router>
        </SchoolProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
