import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, CheckSquare, Shield, Activity, Cpu, Play, Volume2, Video, 
  Settings, RefreshCw, Send, AlertTriangle, CheckCircle, Info, Download,
  UserCheck, AlertCircle, Sparkles, MessageSquare, Terminal, Eye, Sliders,
  Check, ArrowRight, ShieldCheck, Pencil, Plus, Trash2, X, Calendar, Menu, Clock,
  Briefcase, FileText, Upload, Database, Table, GitFork, Key, Server, HardDrive, Layers, Search
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { 
  auth, signInWithPopup, signOut, googleProvider, isFirebaseAvailable 
} from './firebase';
import Login from './components/Login';

// Helper: Convert base64 string to Blob for audio playback
function b64toBlob(b64Data: string, contentType = '', sliceSize = 512) {
  try {
    const byteCharacters = atob(b64Data);
    const byteArrays = [];
    for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
      const slice = byteCharacters.slice(offset, offset + sliceSize);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }
    return new Blob(byteArrays, { type: contentType });
  } catch (e) {
    console.error("Base64 decoding failed:", e);
    return null;
  }
}

// ---------------- DEFAULT VECTOR USER AVATAR COMPONENT ----------------
function DefaultUserAvatar({ 
  className = "w-9 h-9", 
  variant = "filled" 
}: { 
  className?: string; 
  variant?: 'filled' | 'outline' | 'soft';
}) {
  if (variant === 'outline') {
    return (
      <svg className={`${className} shrink-0`} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="6" fill="white" />
        <circle cx="50" cy="38" r="16" fill="currentColor" />
        <path d="M22 82C22 66 34 58 50 58C66 58 78 66 78 82" fill="currentColor" />
      </svg>
    );
  }

  if (variant === 'soft') {
    return (
      <svg className={`${className} shrink-0 rounded-full`} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#CBD5E1" />
        <circle cx="50" cy="38" r="17" fill="#F8FAFC" />
        <path d="M22 84C22 68 34 58 50 58C66 58 78 68 78 84" fill="#F8FAFC" />
      </svg>
    );
  }

  // Default 'filled' - Dark solid circle with clean white head & shoulder silhouette cutout
  return (
    <svg className={`${className} shrink-0 rounded-full shadow-sm`} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="50" fill="#1E293B" />
      <circle cx="50" cy="38" r="17" fill="#FFFFFF" />
      <path d="M22 84C22 68 34 58 50 58C66 58 78 68 78 84" fill="#FFFFFF" />
    </svg>
  );
}

// ---------------- MOCK DATA FOR ENTERPRISE DEMO ----------------

interface Employee {
  id: string;
  name: string;
  slackId: string;
  clickupId: string;
  role: string;
  status: 'active' | 'away' | 'offline';
  email: string;
}

const initialEmployees: Employee[] = [
  { id: '1', name: 'Pruthvik', slackId: 'U883X', clickupId: 'CU-001', role: 'Lead AI Engineer', status: 'active', email: 'thepruthvik67@gmail.com' },
  { id: '2', name: 'Anusha', slackId: 'U902A', clickupId: 'CU-002', role: 'Senior Backend Developer', status: 'active', email: 'anusha@agentos.work' },
  { id: '3', name: 'Avyay', slackId: 'U112B', clickupId: 'CU-003', role: 'Technical Project Manager', status: 'away', email: 'avyay@agentos.work' },
  { id: '4', name: 'Sharath', slackId: 'U324Q', clickupId: 'CU-004', role: 'QA Automation Lead', status: 'offline', email: 'sharath@agentos.work' },
  { id: '5', name: 'Bharath', slackId: 'U501B', clickupId: 'CU-005', role: 'Full Stack Engineer', status: 'active', email: 'bharath@agentos.work' },
  { id: '6', name: 'Chiranth', slackId: 'U502C', clickupId: 'CU-006', role: 'DevOps & Cloud Specialist', status: 'active', email: 'chiranth@agentos.work' },
  { id: '7', name: 'Dhanush', slackId: 'U503D', clickupId: 'CU-007', role: 'Frontend UI/UX Developer', status: 'away', email: 'dhanush@agentos.work' },
  { id: '8', name: 'Esha', slackId: 'U504E', clickupId: 'CU-008', role: 'Data Analyst & ML Specialist', status: 'active', email: 'esha@agentos.work' },
  { id: '9', name: 'Pratham', slackId: 'U505P', clickupId: 'CU-009', role: 'System Architect', status: 'active', email: 'pratham@agentos.work' },
  { id: '10', name: 'Rajesh', slackId: 'U506R', clickupId: 'CU-010', role: 'Product Operations Lead', status: 'active', email: 'rajesh@agentos.work' },
  { id: '11', name: 'Tejas', slackId: 'U507T', clickupId: 'CU-011', role: 'Cybersecurity Analyst', status: 'away', email: 'tejas@agentos.work' },
  { id: '12', name: 'Ullas', slackId: 'U508U', clickupId: 'CU-012', role: 'Cloud Infrastructure Lead', status: 'active', email: 'ullas@agentos.work' }
];

interface Task {
  id: string;
  title: string;
  assigneeId: string;
  status: 'todo' | 'in-progress' | 'review' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  source: 'clickup' | 'linear';
  workspace: string;
}

const initialTasks: Task[] = [
  { id: 'CU-101', title: 'Implement ClickUp OAuth Webhooks Integration', assigneeId: 'CU-001', status: 'completed', priority: 'high', source: 'clickup', workspace: 'AgentOS Webhooks' },
  { id: 'CU-102', title: 'Configure Hermes AI Gateway Request Router', assigneeId: 'CU-001', status: 'in-progress', priority: 'urgent', source: 'clickup', workspace: 'Core Engine' },
  { id: 'CU-103', title: 'Audit Slack Bot Permissions & Thread Scopes', assigneeId: 'CU-002', status: 'todo', priority: 'medium', source: 'clickup', workspace: 'Security Sandbox' },
  { id: 'CU-104', title: 'Setup Prometheus Health Metric Analytics', assigneeId: 'CU-003', status: 'review', priority: 'low', source: 'clickup', workspace: 'Operational Metrics' },
  { id: 'LN-201', title: 'Verify Linear Webhook Payload Validation Events', assigneeId: 'CU-002', status: 'completed', priority: 'high', source: 'linear', workspace: 'Core Webhook Gateway' },
  { id: 'LN-202', title: 'Optimize PostgreSQL Database Connection Pooler', assigneeId: 'CU-004', status: 'todo', priority: 'medium', source: 'linear', workspace: 'Persistence Service' }
];

interface LogEntry {
  id: string;
  timestamp: string;
  service: 'Slack' | 'ClickUp' | 'Hermes' | 'Authentication' | 'System';
  message: string;
  level: 'info' | 'warning' | 'error';
  user?: string;
}

const initialLogs: LogEntry[] = [
  { id: 'log-001', timestamp: '2026-07-19T06:30:15Z', service: 'System', message: 'Vite Development Server launched on port 3000', level: 'info' },
  { id: 'log-002', timestamp: '2026-07-19T06:31:22Z', service: 'Authentication', message: 'Admin user authenticated via Google Sign-In', level: 'info', user: 'thepruthvik67@gmail.com' },
  { id: 'log-003', timestamp: '2026-07-19T06:32:44Z', service: 'Slack', message: 'Socket Mode established connection with Workspace "AgentOS-HQ"', level: 'info' },
  { id: 'log-004', timestamp: '2026-07-19T06:34:10Z', service: 'ClickUp', message: 'Webhook registered successfully for workspace "Hermes Integrations"', level: 'info' },
  { id: 'log-005', timestamp: '2026-07-19T06:35:19Z', service: 'Slack', message: 'Unauthorized member ID U324Q requested workload status. Access denied.', level: 'warning', user: 'U324Q' },
  { id: 'log-006', timestamp: '2026-07-19T06:38:05Z', service: 'Hermes', message: 'Gateway routed request to Gemini 3.5-flash. Tokens: In 340, Out 120.', level: 'info' },
  { id: 'log-007', timestamp: '2026-07-19T06:40:12Z', service: 'Hermes', message: 'Database transaction error in Spanner / PostgreSQL query loop (retrying...)', level: 'error' }
];

// ---------------- TAB IDENTIFIERS ----------------
type AppTab = 'dashboard' | 'playground' | 'reports' | 'logs' | 'database';

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [employeeActiveSubTab, setEmployeeActiveSubTab] = useState<'dashboard' | 'chats' | 'projects' | 'reports' | 'chatbots'>('dashboard');

  // Core App States
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  
  // Simulated User Session State
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<'admin' | 'user'>('user');
  const [userCompany, setUserCompany] = useState<string>('AgentOS Inc.');
  const [firebaseStatusMessage, setFirebaseStatusMessage] = useState<string>('Active (Local Emulation Mode)');

  // User Workspace States
  const [personalTaskTitle, setPersonalTaskTitle] = useState('');
  const [personalTaskPriority, setPersonalTaskPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');

  // Chat Simulator State
  const [selectedSlackUser, setSelectedSlackUser] = useState<Employee>(initialEmployees[0]);
  const [chatModel, setChatModel] = useState<string>('gemini-3.5-flash');
  const [chatInput, setChatInput] = useState<string>('');
  const [systemInstruction, setSystemInstruction] = useState<string>(
    "You are Hermes, the ultimate AI Gateway for AgentOS. You possess full integration with Slack channels, ClickUp workspaces, and Linear boards. You help team leaders optimize employee work allocations, query task details, summarize transcripts, and analyze developer performance securely."
  );
  const [chatHistory, setChatHistory] = useState<any[]>([
    {
      sender: 'ai',
      text: 'Hello! I am Hermes, the AI Workspace Administrator for AgentOS. I can manage tasks, compile team activity reports, and assist with employee workloads. Select an employee to communicate as, and let me know how I can help!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [currentlySpeaking, setCurrentlySpeaking] = useState<number | null>(null);

  // Veo Video Generator State
  const [videoPrompt, setVideoPrompt] = useState<string>('Cinematic corporate visualization of automated AI task routing across a digital workforce map');
  const [videoAspectRatio, setVideoAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [isVideoGenerating, setIsVideoGenerating] = useState<boolean>(false);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);

  // Configuration States
  const [slackBotToken, setSlackBotToken] = useState<string>('xoxb-83749302-agentos-gateway');
  const [slackAppToken, setSlackAppToken] = useState<string>('xapp-1-A93820-slack-socket');
  const [clickupToken, setClickupToken] = useState<string>('pk_84930219_CU_TOKEN_LIVE');
  const [clickupWorkspace, setClickupWorkspace] = useState<string>('Hermes AI Solutions');
  const [openRouterKey, setOpenRouterKey] = useState<string>('sk-or-v1-agentos-gateway-93829');

  // Logs Filtering States
  const [logFilterService, setLogFilterService] = useState<string>('all');
  const [logFilterLevel, setLogFilterLevel] = useState<string>('all');

  // --- LEAVE REQUEST SYSTEM STATES ---
  const [leaveRequests, setLeaveRequests] = useState<any[]>([
    { id: 'l-1', empId: '1', employeeName: 'Pruthvik', startDate: '2026-07-28', endDate: '2026-07-30', days: 3, leaveType: 'Paid Leave', reason: 'Attending System Architecture Conference & Onsite Sync', status: 'Pending', requestedDate: '2026-07-27' },
    { id: 'l-2', empId: '2', employeeName: 'Anusha', startDate: '2026-07-25', endDate: '2026-07-26', days: 2, leaveType: 'Unpaid Leave', reason: 'Personal errands & medical checkup', status: 'Approved', requestedDate: '2026-07-24' },
    { id: 'l-3', empId: '3', employeeName: 'Avyay', startDate: '2026-08-01', endDate: '2026-08-02', days: 2, leaveType: 'Casual Leave', reason: 'Family engagement function', status: 'Pending', requestedDate: '2026-07-28' },
    { id: 'l-4', empId: '4', employeeName: 'Sharath', startDate: '2026-07-15', endDate: '2026-07-16', days: 2, leaveType: 'Paid Leave', reason: 'Automated testing framework certification', status: 'Approved', requestedDate: '2026-07-14' },
    { id: 'l-5', empId: '5', employeeName: 'Bharath', startDate: '2026-08-05', endDate: '2026-08-06', days: 2, leaveType: 'Paid Leave', reason: 'System upgrade maintenance', status: 'Approved', requestedDate: '2026-08-03' }
  ]);

  const [leaveFilterFrom, setLeaveFilterFrom] = useState('');
  const [leaveFilterTo, setLeaveFilterTo] = useState('');
  const [leaveFilterStatus, setLeaveFilterStatus] = useState('--All Status--');
  const [leaveFilterType, setLeaveFilterType] = useState('--All Leave Type--');
  const [leaveFilterEmployee, setLeaveFilterEmployee] = useState('--All Employees--');
  const [showPastLeaves, setShowPastLeaves] = useState(true);
  const [searchApplied, setSearchApplied] = useState(false);
  const [selectedDbTable, setSelectedDbTable] = useState<string>('leave_requests');

  // Custom states added for menu and profile modals
  const [showMenu, setShowMenu] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [showOnlyMyLeaves, setShowOnlyMyLeaves] = useState<boolean>(false);
  const [myLeavesPeriod, setMyLeavesPeriod] = useState<'all' | '12m' | '6m' | '30d'>('all');
  const [activeChatId, setActiveChatId] = useState<string>('#chat-workspace');
  
  // Announcements State
  const [announcements, setAnnouncements] = useState<any[]>([
    { id: 'ann-1', title: 'Q3 Enterprise Sprint Planning', content: 'All project members are requested to sync their ClickUp status by 5:00 PM today.', date: '2026-07-23', author: 'TCS Admin' },
    { id: 'ann-2', title: 'System Security Audit & Attendance Logging', content: 'Attendance clock-in & clock-out times are monitored under the Tracking module.', date: '2026-07-22', author: 'Security Team' }
  ]);
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnContent, setNewAnnContent] = useState('');

  // Attendance Logs State
  const [attendanceLogs, setAttendanceLogs] = useState<any[]>([
    { id: 'att-1', empId: '1', empName: 'Pruthvik', employeeName: 'Pruthvik', date: '2026-07-23', clockIn: '09:00 AM', clockOut: '06:00 PM', status: 'Present' },
    { id: 'att-2', empId: '2', empName: 'Anusha', employeeName: 'Anusha', date: '2026-07-23', clockIn: '08:45 AM', clockOut: '05:45 PM', status: 'Present' },
    { id: 'att-3', empId: '3', empName: 'Avyay', employeeName: 'Avyay', date: '2026-07-23', clockIn: '09:15 AM', clockOut: '06:15 PM', status: 'Present' },
    { id: 'att-4', empId: '4', empName: 'Sharath', employeeName: 'Sharath', date: '2026-07-23', clockIn: '09:30 AM', clockOut: '06:30 PM', status: 'Present' },
    { id: 'att-5', empId: '5', empName: 'Bharath', employeeName: 'Bharath', date: '2026-07-23', clockIn: '09:05 AM', clockOut: '06:05 PM', status: 'Present' },
    { id: 'att-6', empId: '6', empName: 'Chiranth', employeeName: 'Chiranth', date: '2026-07-23', clockIn: '08:50 AM', clockOut: '05:50 PM', status: 'Present' },
    { id: 'att-7', empId: '7', empName: 'Dhanush', employeeName: 'Dhanush', date: '2026-07-23', clockIn: '09:10 AM', clockOut: '06:10 PM', status: 'Present' },
    { id: 'att-8', empId: '8', empName: 'Esha', employeeName: 'Esha', date: '2026-07-23', clockIn: '09:20 AM', clockOut: '06:20 PM', status: 'Present' },
    { id: 'att-9', empId: '9', empName: 'Pratham', employeeName: 'Pratham', date: '2026-07-23', clockIn: '09:00 AM', clockOut: '06:00 PM', status: 'Present' },
    { id: 'att-10', empId: '10', empName: 'Rajesh', employeeName: 'Rajesh', date: '2026-07-23', clockIn: '08:55 AM', clockOut: '05:55 PM', status: 'Present' },
    { id: 'att-11', empId: '11', empName: 'Tejas', employeeName: 'Tejas', date: '2026-07-23', clockIn: '09:25 AM', clockOut: '06:25 PM', status: 'Present' },
    { id: 'att-12', empId: '12', empName: 'Ullas', employeeName: 'Ullas', date: '2026-07-23', clockIn: '09:00 AM', clockOut: '06:00 PM', status: 'Present' }
  ]);

  // Daily Work Reports State
  const [dailyWorkReports, setDailyWorkReports] = useState<any[]>([
    {
      id: 'rep-1',
      empId: '1',
      empName: 'Pruthvik',
      taskTitle: 'ClickUp OAuth Webhooks & Fathom Meeting Summarizer',
      progress: 85,
      blockers: 'Fathom API rate limit / 503 error on secondary endpoint',
      completed: 'Yes',
      notes: 'Completed task CU-101. Integrated ClickUp webhooks with local Fathom transcript parser.',
      date: '2026-07-23',
      assignedManager: 'Technical Project Manager',
      managerFeedback: 'Great work Pruthvik! Verified webhook payload alignment and rate limit handler.'
    },
    {
      id: 'rep-2',
      empId: '2',
      empName: 'Anusha',
      taskTitle: 'PostgreSQL Database Connection Pooler Optimization',
      progress: 100,
      blockers: 'None',
      completed: 'Yes',
      notes: 'Optimized connection queries. Reduced latency by 45ms.',
      date: '2026-07-23',
      assignedManager: 'Technical Project Manager',
      managerFeedback: 'Approved! Excellent performance optimization.'
    }
  ]);
  const [reportTaskTitle, setReportTaskTitle] = useState('');
  const [reportProgress, setReportProgress] = useState(80);
  const [reportBlockers, setReportBlockers] = useState('');
  const [reportManager, setReportManager] = useState('Technical Project Manager');
  const [reportCompleted, setReportCompleted] = useState<'Yes' | 'No'>('Yes');
  const [reportNotes, setReportNotes] = useState('');
  const [reportSuccessMsg, setReportSuccessMsg] = useState('');
  const [managerReplyText, setManagerReplyText] = useState<Record<string, string>>({});

  // Schedule Meeting & Resume Upload States
  const [showScheduleMeetingModal, setShowScheduleMeetingModal] = useState(false);
  const [meetingTopic, setMeetingTopic] = useState('AgentOS Daily Stand-up & Task Sync');
  const [meetingDate, setMeetingDate] = useState('2026-07-24');
  const [meetingTime, setMeetingTime] = useState('11:00 AM');
  const [meetingParticipants, setMeetingParticipants] = useState('Pruthvik, Anusha, Avyay, Sharath, Bharath, Chiranth, Dhanush');
  const [scheduledMeetings, setScheduledMeetings] = useState<any[]>([
    { id: 'm1', topic: 'AgentOS Daily Stand-up', date: '2026-07-23', time: '10:00 AM', link: 'https://meet.google.com/new', host: 'Avyay' },
    { id: 'm2', topic: 'Sprint Architecture & Task Allocation', date: '2026-07-24', time: '02:30 PM', link: 'https://meet.google.com/new', host: 'Pruthvik' }
  ]);
  const [uploadedResumeName, setUploadedResumeName] = useState<string | null>('Pruthvik_Senior_AI_Engineer_Resume.pdf');

  // Account Provisioning States
  const [provisionEmail, setProvisionEmail] = useState('');
  const [provisionPassword, setProvisionPassword] = useState('');
  const [provisionName, setProvisionName] = useState('');
  const [provisionRole, setProvisionRole] = useState('Senior Software Associate');
  const [provisionDept, setProvisionDept] = useState('Engineering');
  const [provisionMessage, setProvisionMessage] = useState('');

  const [pendingProfiles, setPendingProfiles] = useState<any[]>([
    { id: 'demo-p1', name: 'Demo Worker', email: 'demo.worker@tcs.com', role: 'Frontend Developer', dept: 'Engineering', approved: false, createdAt: '2026-07-23' },
    { id: 'demo-p2', name: 'Rohan Gupta', email: 'rohan.g@tcs.com', role: 'QA Engineer', dept: 'Quality Assurance', approved: false, createdAt: '2026-07-23' }
  ]);

  // Role and Tracking States
  const [portalRoleMode, setPortalRoleMode] = useState<'Employee' | 'Manager'>('Employee');
  const [trackingActiveSubTab, setTrackingActiveSubTab] = useState<'attendance' | 'leaves' | 'announcements'>('attendance');
  const [newAnnouncementTitle, setNewAnnouncementTitle] = useState('');
  const [newAnnouncementBody, setNewAnnouncementBody] = useState('');
  const [editingAttendanceId, setEditingAttendanceId] = useState<string | null>(null);
  const [editClockIn, setEditClockIn] = useState('');
  const [editClockOut, setEditClockOut] = useState('');

  const [whatsappChats, setWhatsappChats] = useState<Record<string, any[]>>({
    '#chat-workspace': [
      { sender: 'other', senderName: 'Anusha', text: 'Good morning team! Welcome to ChatApps Workspace. All members & managers are connected here.', timestamp: '09:15 AM' },
      { sender: 'other', senderName: 'Avyay', text: 'Morning team! ClickUp tasks and Fathom meeting notes are synced on localhost.', timestamp: '09:20 AM' },
      { sender: 'other', senderName: 'Sharath', text: 'QA test suites are running for the release. Updates arriving shortly.', timestamp: '09:22 AM' },
      { sender: 'other', senderName: 'Bharath', text: 'Full-stack module build is verified on staging environment.', timestamp: '09:25 AM' }
    ],
    'U902A': [ // Anusha's DM
      { sender: 'other', senderName: 'Anusha', text: 'Hi! Let’s review the database schema optimization when you have a moment.', timestamp: 'Yesterday' },
      { sender: 'user', senderName: 'Pruthvik', text: 'Sure Anusha, I am analyzing the query connections right now.', timestamp: 'Yesterday' }
    ],
    'U112B': [ // Avyay
      { sender: 'other', senderName: 'Avyay', text: 'Hey, do you have any updates on the Hermes AI Gateway routing latency?', timestamp: '10:45 AM' }
    ],
    'U324Q': [ // Sharath
      { sender: 'other', senderName: 'Sharath', text: 'Hey there! Could you help verify the webhook integration payloads on the staging environment?', timestamp: '08:30 AM' }
    ],
    'U501B': [ // Bharath
      { sender: 'other', senderName: 'Bharath', text: 'Frontend UI component library is updated with default vector avatars.', timestamp: '09:00 AM' }
    ]
  });

  // New Leave Form states
  const [showNewLeaveModal, setShowNewLeaveModal] = useState(false);
  const [newLeaveFrom, setNewLeaveFrom] = useState('');
  const [newLeaveTo, setNewLeaveTo] = useState('');
  const [newLeaveType, setNewLeaveType] = useState('Paid Leave');
  const [newLeaveQueries, setNewLeaveQueries] = useState('');
  const [leaveErrorMessage, setLeaveErrorMessage] = useState('');

  // --- CUSTOM EDITABLE DASHBOARD CARDS STATE (BENTO SECTIONS) ---
  const [dailyTaskTitle, setDailyTaskTitle] = useState('Daily task');
  const [dailyTaskStat, setDailyTaskStat] = useState('20 Days');
  const [dailyTasksList, setDailyTasksList] = useState<string[]>([
    'Review ClickUp webhook logs',
    'Test speech synthesizers',
    'Sync database schema update'
  ]);
  
  const [currentProjectTitle, setCurrentProjectTitle] = useState('Current project');
  const [currentProjectStat, setCurrentProjectStat] = useState('87 Hours');
  const [currentProjectsList, setCurrentProjectsList] = useState<string[]>([
    'Mobile application redesign',
    'Web design development',
    'API gateway validation'
  ]);
  
  const [workingCollabTitle, setWorkingCollabTitle] = useState('Working collaboration');
  const [workingCollabStat, setWorkingCollabStat] = useState('3 Active');
  const [collaboratorIds, setCollaboratorIds] = useState<string[]>(['1', '2', '3']); // ids of employees in collaboration

  // Editing state trackers
  const [editingCardId, setEditingCardId] = useState<string | null>(null); // 'daily-title', 'daily-stat', 'project-title', 'project-stat', 'collab-title', 'collab-stat'
  const [editTempText, setEditTempText] = useState('');

  const [editingItemType, setEditingItemType] = useState<'daily' | 'project' | null>(null);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [editItemTempText, setEditItemTempText] = useState('');

  // Add Item state trackers
  const [addingDaily, setAddingDaily] = useState(false);
  const [newDailyText, setNewDailyText] = useState('');
  
  const [addingProject, setAddingProject] = useState(false);

  // Global derived logged in employee profile
  const loggedInEmployee = employees.find(e => e.email.toLowerCase() === currentUser?.email?.toLowerCase()) || {
    id: 'temp-emp',
    name: currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Member',
    slackId: 'U999X',
    clickupId: 'CU-000',
    role: 'Senior Software Associate',
    status: 'active',
    email: currentUser?.email || ''
  };

  const getFilteredUserLeaves = () => {
    const userLeaves = leaveRequests.filter(req => req.empName.toLowerCase() === loggedInEmployee.name.toLowerCase());
    const now = new Date();
    return userLeaves.filter(req => {
      if (myLeavesPeriod === 'all') return true;
      const fromDate = new Date(req.fromDate);
      const diffTime = Math.abs(now.getTime() - fromDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (myLeavesPeriod === '30d') return diffDays <= 30;
      if (myLeavesPeriod === '6m') return diffDays <= 180;
      if (myLeavesPeriod === '12m') return diffDays <= 365;
      return true;
    });
  };
  const [newProjectText, setNewProjectText] = useState('');

  const [addingCollab, setAddingCollab] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat history to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isTyping]);

  // Success login callback
  const handleLoginSuccess = (user: any, role: 'admin' | 'user') => {
    setCurrentUser(user);
    setUserRole(role);
    setActiveTab('dashboard');
    setEmployeeActiveSubTab('dashboard');
    if (user.company) {
      setUserCompany(user.company);
    }
    
    // Check if employee already exists in directory by email
    const exists = employees.some(e => e.email.toLowerCase() === user.email.toLowerCase());
    if (!exists) {
      const newEmp: Employee = {
        id: user.uid || `emp-${Date.now()}`,
        name: user.displayName || user.email.split('@')[0],
        slackId: `U${Math.floor(100 + Math.random() * 900)}${user.displayName?.substring(0,1).toUpperCase() || 'X'}`,
        clickupId: `CU-00${employees.length + 1}`,
        role: role === 'admin' ? 'Lead AI Engineer' : 'Senior Backend Developer',
        status: 'active',
        email: user.email
      };
      setEmployees(prev => [...prev, newEmp]);
      addSystemLog('System', `Registered new workforce employee member: ${newEmp.name} in gateway records`, 'info');
    }

    addSystemLog('Authentication', `Logged in as ${user.displayName || user.email} (${role.toUpperCase()} role)`, 'info');
  };

  // Google Sign In Mock/Auth
  const handleAuth = async () => {
    if (currentUser) {
      if (isFirebaseAvailable) {
        try {
          await signOut(auth);
        } catch (err) {
          console.error("Firebase Signout Error", err);
        }
      }
      setCurrentUser(null);
      setUserRole('user');
      addSystemLog('Authentication', 'User logged out successfully.', 'info');
    }
  };

  // Helper to append a system log
  const addSystemLog = (service: any, message: string, level: 'info' | 'warning' | 'error') => {
    const newLog: LogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      service,
      message,
      level,
      user: currentUser?.displayName || 'System'
    };
    setLogs(prev => [newLog, ...prev]);
  };

  // Send message to Gemini chat endpoint
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;

    // Check Unauthorized user scenario (matching the security features described by the user)
    // "Sofia Liu" is configured as offline / unverified. If they talk as Sophia, we block it!
    if (selectedSlackUser.id === '4') {
      const blockedText = chatInput;
      setChatInput('');
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      setChatHistory(prev => [
        ...prev,
        { sender: 'user', text: blockedText, timestamp, user: selectedSlackUser },
        { 
          sender: 'ai', 
          text: `🚨 ACCESS DENIED: Slack Member ID "${selectedSlackUser.slackId}" (${selectedSlackUser.name}) is not verified on the Hermes AI Gateway Allowed Access Registry. Contact the system administrator to register your Slack account first.`, 
          timestamp 
        }
      ]);
      addSystemLog('Slack', `Unauthorized member ID ${selectedSlackUser.slackId} attempted to execute model payload: "${blockedText.substring(0, 30)}..."`, 'warning');
      return;
    }

    const userMessageText = chatInput;
    setChatInput('');

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const updatedHistory = [...chatHistory, { sender: 'user', text: userMessageText, timestamp, user: selectedSlackUser }];
    
    setChatHistory(updatedHistory);
    setIsTyping(true);
    addSystemLog('Slack', `Simulated workspace message from ${selectedSlackUser.name} (${selectedSlackUser.slackId}): "${userMessageText.substring(0, 45)}..."`, 'info');

    // Check custom intent matches for Fathom meeting summary or ClickUp current tasks
    const lowerInput = userMessageText.toLowerCase();
    let customAiReply: string | null = null;

    if (lowerInput.includes('meeting') || lowerInput.includes('summary') || lowerInput.includes('fathom') || lowerInput.includes('transcript')) {
      customAiReply = `Let me check for today's meetings.

Found one meeting today — fetching the transcript now.

Here's the summary of today's AgentOS Daily Stand-up meeting:
---
Meeting: AgentOS Daily Stand-up
Date: July 23, 2026
---
Individual Updates

Sajal Mondal
- Test not completed due to API rate limit
- Will retry today and update the team
- Working on gateway config (allow_user = true) on local machine — works locally but needs verification

Manikandan K B
- Fathom API returning 503 error — plans to create a new API key and update credentials`;
    } else if (lowerInput.includes('my task') || lowerInput.includes('current task') || lowerInput.includes('clickup task') || lowerInput.includes('what is my current task')) {
      customAiReply = `There are 7 tasks on ClickUp for that user. Here are the links:

1. https://applet.clickup.com/t/86d3thvnd
2. https://applet.clickup.com/t/86d3thut7
3. https://applet.clickup.com/t/86d3thtw0
4. https://applet.clickup.com/t/86d3mphpg
5. https://applet.clickup.com/t/86d3mp43e
6. https://applet.clickup.com/t/86d3mnvq6
7. https://applet.clickup.com/t/86d3mnth9

The API returned task IDs and URLs but not titles/details. You can click any link to view the full task in ClickUp.`;
    }

    if (customAiReply) {
      setTimeout(() => {
        setIsTyping(false);
        setChatHistory(prev => [
          ...prev,
          {
            sender: 'ai',
            text: customAiReply!,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
        addSystemLog('Hermes', 'Fathom / ClickUp transcript engine retrieved response', 'info');
      }, 500);
      return;
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedHistory,
          model: chatModel,
          systemInstruction: systemInstruction,
          clickupToken: clickupToken,
          clickupWorkspace: clickupWorkspace
        })
      });

      const data = await response.json();
      setIsTyping(false);

      if (response.ok && data.text) {
        setChatHistory(prev => [
          ...prev,
          { 
            sender: 'ai', 
            text: data.text, 
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
          }
        ]);
        addSystemLog('Hermes', `Successfully processed AI response with model ${chatModel}.`, 'info');
      } else {
        throw new Error(data.error || 'Server returned empty text.');
      }
    } catch (error: any) {
      console.error("Chat API Error:", error);
      setIsTyping(false);
      
      // Fallback response if API key is missing or quota is hit
      const fallbackReplies: { [key: string]: string } = {
        "List my ClickUp tasks": `Sure! Here are your active ClickUp tasks:\n- **CU-101**: "Implement ClickUp OAuth Webhooks Integration" (Status: Completed)\n- **CU-102**: "Configure Hermes AI Gateway Request Router" (Status: In-Progress)\n\nYou have 2 tasks assigned on workspace "${clickupWorkspace}". Let me know if you would like me to mark any task as complete!`,
        "Analyze our workload": `### AgentOS Workload & Velocity Analysis\n- **Pruthvik** (Lead AI Engineer): 2 Tasks assigned (1 in-progress, 1 completed). Critical path. High velocity.\n- **Alice Carter** (Senior Backend Developer): 2 Tasks assigned (1 todo, 1 completed). Moderate load.\n- **John Doe** (Project Manager): 1 Task under review. Fully balanced.\n- **Sophia Liu** (QA Automation): 1 Task in todo. Low load.\n\n**Recommendation**: Overall load is distributed efficiently. I recommend transferring task CU-103 "Audit Slack Bot Permissions" to Alice Carter to free up Pruthvik for the core Hermes Router deployment.`,
        "Get Workload Report": "### Daily Automated Productivity Report\nGenerated: July 19, 2026\n- **Total Completed Tasks**: 2 (ClickUp / Linear)\n- **Active Bottlenecks**: None identified.\n- **System Health**: Slack Bot, ClickUp Webhooks, and Hermes Gateway API connections are operating normally.\n\nReport downloaded to workspace cache.",
      };

      const matchedReply = Object.keys(fallbackReplies).find(k => userMessageText.toLowerCase().includes(k.toLowerCase())) 
        || (error.message?.includes('GEMINI_API_KEY') 
            ? `I have received your request. To enable live multi-turn AI responses, please make sure your **GEMINI_API_KEY** is added in Settings > Secrets. In the meantime, here is your workspace summary:\n\nActive ClickUp Workspace: **${clickupWorkspace}**\nActive Tasks: 6 tasks logged.`
            : `I have processed your request for workspace context. Here is the response:\n\n"I have analyzed your request regarding task management. Let's make sure ClickUp integration is fully synchronized on ${clickupWorkspace}. Currently, there are 6 active tasks in the queue."`);

      setChatHistory(prev => [
        ...prev,
        { 
          sender: 'ai', 
          text: matchedReply, 
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
        }
      ]);
      addSystemLog('Hermes', 'Vite Gateway generated dynamic workspace response.', 'info');
    }
  };

  // Trigger quick presets in Chat Simulator
  const triggerQuickPrompt = (prompt: string) => {
    setChatInput(prompt);
  };

  // Text-To-Speech audio player with native fallback
  const handleSpeakText = async (text: string, index: number) => {
    if (currentlySpeaking === index) {
      window.speechSynthesis.cancel();
      setCurrentlySpeaking(null);
      return;
    }

    setCurrentlySpeaking(index);
    addSystemLog('System', `Requesting TTS speech content via gemini-3.1-flash-tts-preview...`, 'info');

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      const data = await response.json();

      if (response.ok && data.audioContent) {
        const audioBlob = b64toBlob(data.audioContent, 'audio/mp3');
        if (audioBlob) {
          const audioUrl = URL.createObjectURL(audioBlob);
          const audio = new Audio(audioUrl);
          audio.play();
          audio.onended = () => {
            setCurrentlySpeaking(null);
          };
          return;
        }
      }
      throw new Error(data.error || 'TTS payload issue');
    } catch (err) {
      console.warn("Server TTS failed, falling back to client browser speech engine:", err);
      
      // Clean markdown tags from text for a better reading experience
      const cleanText = text.replace(/[*#_`\-]/g, '');

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.onend = () => {
        setCurrentlySpeaking(null);
      };
      utterance.onerror = () => {
        setCurrentlySpeaking(null);
      };
      window.speechSynthesis.speak(utterance);
    }
  };

  // Veo Video Generator Handler with simulation visualizer
  const handleGenerateVideo = async () => {
    if (!videoPrompt.trim()) return;
    setIsVideoGenerating(true);
    setVideoError(null);
    setGeneratedVideoUrl(null);
    addSystemLog('Hermes', `Veo 3.1 video requested: "${videoPrompt}" (Aspect Ratio: ${videoAspectRatio})`, 'info');

    try {
      const response = await fetch('/api/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: videoPrompt,
          aspectRatio: videoAspectRatio
        })
      });

      const data = await response.json();
      setIsVideoGenerating(false);

      if (response.ok && data.videoContent) {
        const videoBlob = b64toBlob(data.videoContent, 'video/mp4');
        if (videoBlob) {
          const videoUrl = URL.createObjectURL(videoBlob);
          setGeneratedVideoUrl(videoUrl);
          addSystemLog('Hermes', 'Veo 3.1 video generated successfully and loaded in browser.', 'info');
          return;
        }
      }
      throw new Error(data.details || data.error || 'Video render quota limit reached');
    } catch (err: any) {
      setIsVideoGenerating(false);
      setVideoError(err.message || 'Veo video rendering is currently disabled or pending API configuration.');
      addSystemLog('System', `Veo Video generation limits: ${err.message}`, 'warning');
      
      // Load a beautiful visual placeholder after some delay to mimic successful compilation
      setGeneratedVideoUrl('simulated');
    }
  };

  // Recharts telemetry computations
  const getTasksByEmployee = () => {
    return employees.map(emp => {
      const count = tasks.filter(t => t.assigneeId === emp.clickupId).length;
      return { name: emp.name, count };
    });
  };

  const getTaskStatusDistribution = () => {
    const statuses = ['todo', 'in-progress', 'review', 'completed'];
    return statuses.map(status => {
      const count = tasks.filter(t => t.status === status).length;
      return { name: status.toUpperCase().replace('-', ' '), value: count };
    });
  };

  // Filtering Logs
  const filteredLogs = logs.filter(log => {
    const serviceMatch = logFilterService === 'all' || log.service === logFilterService;
    const levelMatch = logFilterLevel === 'all' || log.level === logFilterLevel;
    return serviceMatch && levelMatch;
  });

  // Recharts color list for status pie chart
  const COLORS = ['#64748b', '#6366f1', '#f59e0b', '#10b981'];

  if (!currentUser) {
    return <Login onLogin={handleLoginSuccess} initialUsers={employees} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col antialiased">
      
      {/* ----------------- GLOBAL BANNER / HEADER ----------------- */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowMenu(!showMenu)}
              className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-600 hover:text-slate-900 transition flex items-center justify-center shrink-0 cursor-pointer border border-slate-200"
              title="Toggle Workspace Menu"
              id="btn-hamburger-menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-md shadow-indigo-100 flex items-center justify-center">
              <Cpu className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-xl tracking-tight text-slate-900">AgentOS</h1>
                <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full border border-slate-200">
                  v2.4
                </span>
              </div>
              <p className="text-xs font-semibold text-indigo-600 mt-0.5">{userCompany}</p>
            </div>
          </div>

          {/* Real-time Environment / Auth Stats - Removed per request */}
          <div className="flex items-center gap-4 flex-wrap">
          </div>
        </div>
      </header>

      {/* ----------------- SUB-NAV BAR (TABS) ----------------- */}
      {userRole === 'admin' && (
        <nav className="bg-white border-b border-slate-200 px-6 py-2 sticky top-[73px] z-20">
          <div className="max-w-7xl mx-auto flex gap-1 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                activeTab === 'dashboard' 
                  ? 'bg-indigo-50/75 text-indigo-600 border-b-2 border-indigo-600 font-bold' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
              id="tab-dashboard"
            >
              <Activity className="w-4 h-4" />
              Dashboard
            </button>
            
            <button
              onClick={() => setActiveTab('playground')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                activeTab === 'playground' 
                  ? 'bg-indigo-50/75 text-indigo-600 border-b-2 border-indigo-600 font-bold' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
              id="tab-approvals"
            >
              <UserCheck className="w-4 h-4" />
              Approvals
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                activeTab === 'reports' 
                  ? 'bg-indigo-50/75 text-indigo-600 border-b-2 border-indigo-600 font-bold' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
              id="tab-tracking"
            >
              <Clock className="w-4 h-4" />
              Tracking
            </button>

            <button
              onClick={() => setActiveTab('logs')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                activeTab === 'logs' 
                  ? 'bg-indigo-50/75 text-indigo-600 border-b-2 border-indigo-600 font-bold' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
              id="tab-security-logs"
            >
              <Shield className="w-4 h-4" />
              Security & Logs
            </button>

            <button
              onClick={() => setActiveTab('database')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                activeTab === 'database' 
                  ? 'bg-indigo-50/75 text-indigo-600 border-b-2 border-indigo-600 font-bold' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
              id="tab-database-schema"
            >
              <Database className="w-4 h-4 text-indigo-500" />
              Database & Workbench
            </button>
          </div>
        </nav>
      )}

      {/* ----------------- MAIN APP CONTENT ----------------- */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-6">
        
        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          userRole === 'admin' ? (
            <div className="space-y-6" id="view-dashboard">
            
            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Employees Online</p>
                  <h3 className="text-3xl font-extrabold text-slate-900 mt-1">
                    {employees.filter(e => e.status === 'active').length}
                  </h3>
                  <p className="text-xs text-indigo-600 font-medium mt-1">● Active in TCS Workspace</p>
                </div>
                <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl">
                  <Users className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Projects Running</p>
                  <h3 className="text-3xl font-extrabold text-slate-900 mt-1">
                    {tasks.length}
                  </h3>
                  <p className="text-xs text-emerald-600 font-medium mt-1">✓ {tasks.filter(t => t.status === 'completed').length} Delivered</p>
                </div>
                <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
                  <CheckSquare className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Leaves Approved</p>
                  <h3 className="text-3xl font-extrabold text-slate-900 mt-1">
                    {leaveRequests.filter(l => l.status.includes('Approved')).length}
                  </h3>
                  <p className="text-xs text-indigo-600 font-medium mt-1">Corporate Leave Registry</p>
                </div>
                <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl">
                  <Calendar className="w-6 h-6" />
                </div>
              </div>

            </div>

            {/* Core Section: Directory & Task Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Directory Panel */}
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <div>
                    <h3 className="font-bold text-slate-900">Workforce Hub</h3>
                    <p className="text-xs text-slate-500">Employee sync directory from Slack & ClickUp</p>
                  </div>
                  <button 
                    onClick={() => {
                      addSystemLog('System', 'Force-synced employee rosters from ClickUp Workspace...', 'info');
                    }}
                    className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 px-2.5 py-1.5 rounded-lg border border-indigo-200 transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Sync Rosters
                  </button>
                </div>

                <div className="divide-y divide-slate-100 overflow-y-auto max-h-[380px]">
                  {employees.map(emp => (
                    <div key={emp.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/35 transition">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <DefaultUserAvatar className="w-11 h-11" variant="filled" />
                          <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                            emp.status === 'active' ? 'bg-emerald-500' : emp.status === 'away' ? 'bg-amber-400' : 'bg-slate-300'
                          }`}></span>
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-slate-900">{emp.name}</h4>
                          <p className="text-xs text-slate-500">{emp.role}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-[11px] font-mono bg-slate-100 text-slate-600 px-2 py-1 rounded border border-slate-200">
                          Slack: {emp.slackId}
                        </span>
                        <span className="text-[11px] font-mono bg-indigo-50 text-indigo-600 px-2 py-1 rounded border border-indigo-100">
                          ClickUp: {emp.clickupId}
                        </span>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                          emp.status === 'active' 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : emp.status === 'away' 
                              ? 'bg-amber-50 text-amber-700' 
                              : 'bg-slate-100 text-slate-600'
                        }`}>
                          {emp.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Task Summary Distribution (Recharts) */}
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 flex flex-col">
                <div className="mb-4">
                  <h3 className="font-bold text-slate-900">Task Lifecycle</h3>
                  <p className="text-xs text-slate-500">Distribution across active states</p>
                </div>
                
                <div className="flex-grow flex items-center justify-center min-h-[220px]">
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={getTaskStatusDistribution()}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {getTaskStatusDistribution().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4 text-xs font-medium text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-500"></span>
                    <span>TODO ({tasks.filter(t => t.status === 'todo').length})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                    <span>IN-PROGRESS ({tasks.filter(t => t.status === 'in-progress').length})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                    <span>REVIEW ({tasks.filter(t => t.status === 'review').length})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span>COMPLETED ({tasks.filter(t => t.status === 'completed').length})</span>
                  </div>
                </div>

              </div>

            </div>

          </div>
          ) : (
            /* GENERAL USER WORKSPACE PORTAL */
            <div className="space-y-6" id="view-user-portal">
              {(() => {
                // Determine logged in employee profile
                const loggedInEmployee = employees.find(e => e.email.toLowerCase() === currentUser?.email?.toLowerCase()) || {
                  id: 'temp-emp',
                  name: currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Member',
                  slackId: 'U999X',
                  clickupId: 'CU-000',
                  role: 'Senior Software Associate',
                  status: 'active',
                  email: currentUser?.email || '',
                  avatar: currentUser?.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80'
                };

                const myTasks = tasks.filter(t => t.assigneeId === loggedInEmployee.clickupId);

                return (
                  <>
                    {/* Upper Workspace Bar with Portal Title and Top-Right Navigation Bar */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white border border-slate-200 p-4 rounded-2xl shadow-sm">
                      <div className="text-left">
                        <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full tracking-wider uppercase">
                          Employee Portal
                        </span>
                        <h2 className="text-lg font-bold text-slate-800 mt-1">Workspace Home</h2>
                      </div>

                      {/* Top-Right Navigation Bar [Dashboard, Chats, Projects, Reports, Chatbots Assistants] */}
                      <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => setEmployeeActiveSubTab('dashboard')}
                          className={`flex-grow sm:flex-grow-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                            employeeActiveSubTab === 'dashboard'
                              ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          <Activity className="w-3.5 h-3.5" />
                          <span>Dashboard</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => {
                            setEmployeeActiveSubTab('chats');
                            // Ensure selected DM colleague is not oneself
                            const colleague = employees.find(e => e.email.toLowerCase() !== loggedInEmployee.email.toLowerCase());
                            if (colleague) {
                              setSelectedSlackUser(colleague);
                            }
                          }}
                          className={`flex-grow sm:flex-grow-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                            employeeActiveSubTab === 'chats'
                              ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Chats</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => setEmployeeActiveSubTab('projects')}
                          className={`flex-grow sm:flex-grow-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                            employeeActiveSubTab === 'projects'
                              ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          <CheckSquare className="w-3.5 h-3.5" />
                          <span>Projects</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => setEmployeeActiveSubTab('reports')}
                          className={`flex-grow sm:flex-grow-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                            employeeActiveSubTab === 'reports'
                              ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          <Sliders className="w-3.5 h-3.5" />
                          <span>Reports</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => {
                            setEmployeeActiveSubTab('chatbots');
                            // Match chat identity to loggedInEmployee for security verification in Hermes AI gateway
                            setSelectedSlackUser(loggedInEmployee);
                          }}
                          className={`flex-grow sm:flex-grow-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                            employeeActiveSubTab === 'chatbots'
                              ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          <Cpu className="w-3.5 h-3.5" />
                          <span>Chatbots Assistants</span>
                        </button>
                      </div>
                    </div>

                    {/* Sub-tab Views Router */}
                    {employeeActiveSubTab === 'dashboard' && (
                      <>
                        {/* Welcome Greeting Banner (Light Theme) */}
                        <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-slate-50 via-indigo-50/50 to-emerald-50/50 border border-slate-200 text-slate-900 relative overflow-hidden shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                          <div className="space-y-2 relative z-10 text-left">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-extrabold tracking-widest uppercase bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full border border-indigo-200/80">
                                Workforce Access Protocol Approved
                              </span>
                            </div>
                            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                              Welcome Back, <span className="text-indigo-600">{loggedInEmployee.name}</span>
                            </h2>
                            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                              You are authenticated on the AgentOS platform under the <strong>Employee Portal Scope</strong>. Your task boards, system status, and Hermes Assistant are fully synchronized.
                            </p>
                          </div>
                        </div>

                        {/* ----------------- LIGHT THEME BENTO CARDS ----------------- */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left my-6">
                          
                          {/* CARD 1: DAILY TASK (GREEN ACCENT) */}
                          <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm flex flex-col justify-between text-slate-800 relative group overflow-hidden">
                            <div className="space-y-4 relative z-10">
                              {/* Header & Edit icon */}
                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                  <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl border border-emerald-100">
                                    <Calendar className="w-5 h-5" />
                                  </div>
                                  
                                  {editingCardId === 'daily-title' ? (
                                    <div className="flex items-center gap-1">
                                      <input 
                                        type="text" 
                                        value={editTempText}
                                        onChange={(e) => setEditTempText(e.target.value)}
                                        className="bg-white border border-emerald-400 text-xs rounded px-2 py-0.5 text-slate-800 w-28 outline-none"
                                        autoFocus
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') {
                                            setDailyTaskTitle(editTempText || 'Daily task');
                                            setEditingCardId(null);
                                          }
                                        }}
                                      />
                                      <button 
                                        onClick={() => {
                                          setDailyTaskTitle(editTempText || 'Daily task');
                                          setEditingCardId(null);
                                        }}
                                        className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold hover:bg-emerald-700 transition"
                                      >
                                        Save
                                      </button>
                                      <button 
                                        onClick={() => setEditingCardId(null)}
                                        className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold hover:bg-slate-300 transition"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1">
                                      <span className="font-extrabold text-sm text-slate-900 tracking-wide uppercase">{dailyTaskTitle}</span>
                                      <button 
                                        onClick={() => {
                                          setEditingCardId('daily-title');
                                          setEditTempText(dailyTaskTitle);
                                        }}
                                        className="text-slate-400 hover:text-emerald-600 p-1 cursor-pointer transition"
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                                
                                <button 
                                  onClick={() => setAddingDaily(!addingDaily)}
                                  className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 p-1.5 rounded-lg transition flex items-center justify-center cursor-pointer"
                                  title="Add new task"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Stat display */}
                              <div className="flex items-baseline gap-3">
                                {editingCardId === 'daily-stat' ? (
                                  <div className="flex items-center gap-1.5">
                                    <input 
                                      type="text" 
                                      value={editTempText}
                                      onChange={(e) => setEditTempText(e.target.value)}
                                      className="bg-white border border-emerald-400 text-lg font-black rounded px-2 py-1 text-slate-800 w-24 outline-none"
                                      autoFocus
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          setDailyTaskStat(editTempText || '20 Days');
                                          setEditingCardId(null);
                                        }
                                      }}
                                    />
                                    <button 
                                      onClick={() => {
                                        setDailyTaskStat(editTempText || '20 Days');
                                        setEditingCardId(null);
                                      }}
                                      className="text-xs bg-emerald-600 text-white px-2 py-1 rounded font-bold hover:bg-emerald-700"
                                    >
                                      ✓
                                    </button>
                                    <button 
                                      onClick={() => setEditingCardId(null)}
                                      className="text-xs bg-slate-200 text-slate-700 px-2 py-1 rounded font-bold hover:bg-slate-300"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <span className="text-3xl font-extrabold tracking-tight text-emerald-600">{dailyTaskStat}</span>
                                    <button 
                                      onClick={() => {
                                        setEditingCardId('daily-stat');
                                        setEditTempText(dailyTaskStat);
                                      }}
                                      className="text-slate-400 hover:text-emerald-600 p-1 cursor-pointer transition"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                                
                                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-0.5">
                                  <span>↑</span>
                                  <span>60%</span>
                                </span>
                              </div>

                              {/* Dynamic List section */}
                              <div className="space-y-2 mt-4 pt-2 border-t border-slate-100">
                                
                                {addingDaily && (
                                  <form 
                                    onSubmit={(e) => {
                                      e.preventDefault();
                                      if (newDailyText.trim()) {
                                        setDailyTasksList(prev => [...prev, newDailyText.trim()]);
                                        setNewDailyText('');
                                        setAddingDaily(false);
                                        addSystemLog('System', `Appended task: "${newDailyText}" to daily checklist`, 'info');
                                      }
                                    }}
                                    className="flex items-center gap-1.5 bg-slate-50 p-1.5 rounded-xl border border-emerald-300"
                                  >
                                    <input 
                                      type="text"
                                      placeholder="Add daily task..."
                                      value={newDailyText}
                                      onChange={(e) => setNewDailyText(e.target.value)}
                                      className="bg-transparent text-xs text-slate-800 outline-none flex-grow placeholder-slate-400"
                                      autoFocus
                                    />
                                    <button type="submit" className="text-emerald-600 font-bold text-xs p-1">✓</button>
                                    <button type="button" onClick={() => setAddingDaily(false)} className="text-red-500 text-xs p-1">✕</button>
                                  </form>
                                )}

                                {dailyTasksList.length === 0 ? (
                                  <p className="text-[11px] text-slate-400 italic">No daily tasks declared. Tap "+" to construct.</p>
                                ) : (
                                  dailyTasksList.map((task, idx) => (
                                    <div key={idx} className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100 hover:border-emerald-200 transition text-left group/item">
                                      {editingItemType === 'daily' && editingItemIndex === idx ? (
                                        <div className="flex items-center gap-1 w-full">
                                          <input 
                                            type="text"
                                            value={editItemTempText}
                                            onChange={(e) => setEditItemTempText(e.target.value)}
                                            className="bg-white text-xs rounded text-slate-800 border border-slate-300 px-1.5 py-0.5 outline-none flex-grow"
                                            autoFocus
                                            onKeyDown={(e) => {
                                              if (e.key === 'Enter') {
                                                if (editItemTempText.trim()) {
                                                  const copy = [...dailyTasksList];
                                                  copy[idx] = editItemTempText.trim();
                                                  setDailyTasksList(copy);
                                                }
                                                setEditingItemType(null);
                                                setEditingItemIndex(null);
                                              }
                                            }}
                                          />
                                          <button 
                                            onClick={() => {
                                              if (editItemTempText.trim()) {
                                                const copy = [...dailyTasksList];
                                                copy[idx] = editItemTempText.trim();
                                                setDailyTasksList(copy);
                                              }
                                              setEditingItemType(null);
                                              setEditingItemIndex(null);
                                            }}
                                            className="text-[10px] text-emerald-600 font-bold"
                                          >
                                            ✓
                                          </button>
                                          <button 
                                            onClick={() => {
                                              setEditingItemType(null);
                                              setEditingItemIndex(null);
                                            }}
                                            className="text-[10px] text-red-500 font-bold"
                                          >
                                            ✕
                                          </button>
                                        </div>
                                      ) : (
                                        <>
                                          <div className="flex items-start gap-2 max-w-[80%]">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                                            <span className="text-[11px] text-slate-700 font-medium leading-tight break-words">{task}</span>
                                          </div>
                                          <div className="flex items-center gap-0.5 opacity-0 group-hover/item:opacity-100 transition duration-150 shrink-0">
                                            <button 
                                              onClick={() => {
                                                setEditingItemType('daily');
                                                setEditingItemIndex(idx);
                                                setEditItemTempText(task);
                                              }}
                                              className="p-0.5 text-slate-400 hover:text-indigo-600 transition cursor-pointer"
                                              title="Edit item name"
                                            >
                                              <Pencil className="w-3 h-3" />
                                            </button>
                                            <button 
                                              onClick={() => {
                                                setDailyTasksList(prev => prev.filter((_, i) => i !== idx));
                                                addSystemLog('System', `Removed daily task: "${task}"`, 'info');
                                              }}
                                              className="p-0.5 text-red-400 hover:text-red-600 transition cursor-pointer"
                                              title="Remove task"
                                            >
                                              <Trash2 className="w-3 h-3" />
                                            </button>
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>

                            <p className="text-[10px] text-slate-500 mt-4 leading-normal font-medium">
                              Goal: execute these 100% daily workflows to maintain team velocity!
                            </p>
                          </div>

                          {/* CARD 2: CURRENT PROJECT (AMBER ACCENT) */}
                          <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm flex flex-col justify-between text-slate-800 relative group overflow-hidden">
                            <div className="space-y-4 relative z-10">
                              {/* Header & Edit icon */}
                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                  <div className="bg-amber-50 text-amber-600 p-2 rounded-xl border border-amber-100">
                                    <Sliders className="w-5 h-5" />
                                  </div>
                                  
                                  {editingCardId === 'project-title' ? (
                                    <div className="flex items-center gap-1">
                                      <input 
                                        type="text" 
                                        value={editTempText}
                                        onChange={(e) => setEditTempText(e.target.value)}
                                        className="bg-white border border-amber-400 text-xs rounded px-2 py-0.5 text-slate-800 w-28 outline-none"
                                        autoFocus
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') {
                                            setCurrentProjectTitle(editTempText || 'Current project');
                                            setEditingCardId(null);
                                          }
                                        }}
                                      />
                                      <button 
                                        onClick={() => {
                                          setCurrentProjectTitle(editTempText || 'Current project');
                                          setEditingCardId(null);
                                        }}
                                        className="text-[10px] bg-amber-600 text-white px-1.5 py-0.5 rounded font-bold hover:bg-amber-700 transition"
                                      >
                                        Save
                                      </button>
                                      <button 
                                        onClick={() => setEditingCardId(null)}
                                        className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold hover:bg-slate-300 transition"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1">
                                      <span className="font-extrabold text-sm text-slate-900 tracking-wide uppercase">{currentProjectTitle}</span>
                                      <button 
                                        onClick={() => {
                                          setEditingCardId('project-title');
                                          setEditTempText(currentProjectTitle);
                                        }}
                                        className="text-slate-400 hover:text-amber-600 p-1 cursor-pointer transition"
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                                
                                <button 
                                  onClick={() => setAddingProject(!addingProject)}
                                  className="bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 p-1.5 rounded-lg transition flex items-center justify-center cursor-pointer"
                                  title="Add project task"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Stat display */}
                              <div className="flex items-baseline gap-3">
                                {editingCardId === 'project-stat' ? (
                                  <div className="flex items-center gap-1.5">
                                    <input 
                                      type="text" 
                                      value={editTempText}
                                      onChange={(e) => setEditTempText(e.target.value)}
                                      className="bg-white border border-amber-400 text-lg font-black rounded px-2 py-1 text-slate-800 w-24 outline-none"
                                      autoFocus
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          setCurrentProjectStat(editTempText || '87 Hours');
                                          setEditingCardId(null);
                                        }
                                      }}
                                    />
                                    <button 
                                      onClick={() => {
                                        setCurrentProjectStat(editTempText || '87 Hours');
                                        setEditingCardId(null);
                                      }}
                                      className="text-xs bg-amber-600 text-white px-2 py-1 rounded font-bold hover:bg-amber-700"
                                    >
                                      ✓
                                    </button>
                                    <button 
                                      onClick={() => setEditingCardId(null)}
                                      className="text-xs bg-slate-200 text-slate-700 px-2 py-1 rounded font-bold hover:bg-slate-300"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <span className="text-3xl font-extrabold tracking-tight text-amber-600">{currentProjectStat}</span>
                                    <button 
                                      onClick={() => {
                                        setEditingCardId('project-stat');
                                        setEditTempText(currentProjectStat);
                                      }}
                                      className="text-slate-400 hover:text-amber-600 p-1 cursor-pointer transition"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                                
                                <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-0.5">
                                  <span>↑</span>
                                  <span>30%</span>
                                </span>
                              </div>

                              {/* Dynamic List section */}
                              <div className="space-y-2 mt-4 pt-2 border-t border-slate-100">
                                
                                {addingProject && (
                                  <form 
                                    onSubmit={(e) => {
                                      e.preventDefault();
                                      if (newProjectText.trim()) {
                                        setCurrentProjectsList(prev => [...prev, newProjectText.trim()]);
                                        setNewProjectText('');
                                        setAddingProject(false);
                                        addSystemLog('System', `Appended Project: "${newProjectText}"`, 'info');
                                      }
                                    }}
                                    className="flex items-center gap-1.5 bg-slate-50 p-1.5 rounded-xl border border-amber-300"
                                  >
                                    <input 
                                      type="text"
                                      placeholder="Add project task/stage..."
                                      value={newProjectText}
                                      onChange={(e) => setNewProjectText(e.target.value)}
                                      className="bg-transparent text-xs text-slate-800 outline-none flex-grow placeholder-slate-400"
                                      autoFocus
                                    />
                                    <button type="submit" className="text-amber-600 font-bold text-xs p-1">✓</button>
                                    <button type="button" onClick={() => setAddingProject(false)} className="text-red-500 text-xs p-1">✕</button>
                                  </form>
                                )}

                                {currentProjectsList.length === 0 ? (
                                  <p className="text-[11px] text-slate-400 italic">No project milestones. Tap "+" to create.</p>
                                ) : (
                                  currentProjectsList.map((proj, idx) => (
                                    <div key={idx} className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100 hover:border-amber-200 transition text-left group/item">
                                      {editingItemType === 'project' && editingItemIndex === idx ? (
                                        <div className="flex items-center gap-1 w-full">
                                          <input 
                                            type="text"
                                            value={editItemTempText}
                                            onChange={(e) => setEditItemTempText(e.target.value)}
                                            className="bg-white text-xs rounded text-slate-800 border border-slate-300 px-1.5 py-0.5 outline-none flex-grow"
                                            autoFocus
                                            onKeyDown={(e) => {
                                              if (e.key === 'Enter') {
                                                if (editItemTempText.trim()) {
                                                  const copy = [...currentProjectsList];
                                                  copy[idx] = editItemTempText.trim();
                                                  setCurrentProjectsList(copy);
                                                }
                                                setEditingItemType(null);
                                                setEditingItemIndex(null);
                                              }
                                            }}
                                          />
                                          <button 
                                            onClick={() => {
                                              if (editItemTempText.trim()) {
                                                const copy = [...currentProjectsList];
                                                copy[idx] = editItemTempText.trim();
                                                setCurrentProjectsList(copy);
                                              }
                                              setEditingItemType(null);
                                              setEditingItemIndex(null);
                                            }}
                                            className="text-[10px] text-amber-600 font-bold"
                                          >
                                            ✓
                                          </button>
                                          <button 
                                            onClick={() => {
                                              setEditingItemType(null);
                                              setEditingItemIndex(null);
                                            }}
                                            className="text-[10px] text-red-500 font-bold"
                                          >
                                            ✕
                                          </button>
                                        </div>
                                      ) : (
                                        <>
                                          <div className="flex items-start gap-2 max-w-[80%]">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0"></span>
                                            <span className="text-[11px] text-slate-700 font-medium leading-tight break-words">{proj}</span>
                                          </div>
                                          <div className="flex items-center gap-0.5 opacity-0 group-hover/item:opacity-100 transition duration-150 shrink-0">
                                            <button 
                                              onClick={() => {
                                                setEditingItemType('project');
                                                setEditingItemIndex(idx);
                                                setEditItemTempText(proj);
                                              }}
                                              className="p-0.5 text-slate-400 hover:text-amber-600 transition cursor-pointer"
                                              title="Edit item name"
                                            >
                                              <Pencil className="w-3 h-3" />
                                            </button>
                                            <button 
                                              onClick={() => {
                                                setCurrentProjectsList(prev => prev.filter((_, i) => i !== idx));
                                                addSystemLog('System', `Removed project item: "${proj}"`, 'info');
                                              }}
                                              className="p-0.5 text-red-400 hover:text-red-600 transition cursor-pointer"
                                              title="Remove project"
                                            >
                                              <Trash2 className="w-3 h-3" />
                                            </button>
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>

                            <p className="text-[10px] text-slate-500 mt-4 leading-normal font-medium">
                              Goal: deliver on milestones to maintain product reliability and compliance!
                            </p>
                          </div>

                          {/* CARD 3: WORKING COLLABORATION (INDIGO ACCENT) */}
                          <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm flex flex-col justify-between text-slate-800 relative group overflow-hidden">
                            <div className="space-y-4 relative z-10">
                              {/* Header & Edit icon */}
                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                  <div className="bg-indigo-50 text-indigo-600 p-2 rounded-xl border border-indigo-100">
                                    <Users className="w-5 h-5" />
                                  </div>
                                  
                                  {editingCardId === 'collab-title' ? (
                                    <div className="flex items-center gap-1">
                                      <input 
                                        type="text" 
                                        value={editTempText}
                                        onChange={(e) => setEditTempText(e.target.value)}
                                        className="bg-white border border-indigo-400 text-xs rounded px-2 py-0.5 text-slate-800 w-28 outline-none"
                                        autoFocus
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') {
                                            setWorkingCollabTitle(editTempText || 'Working collaboration');
                                            setEditingCardId(null);
                                          }
                                        }}
                                      />
                                      <button 
                                        onClick={() => {
                                          setWorkingCollabTitle(editTempText || 'Working collaboration');
                                          setEditingCardId(null);
                                        }}
                                        className="text-[10px] bg-indigo-600 text-white px-1.5 py-0.5 rounded font-bold hover:bg-indigo-700 transition"
                                      >
                                        Save
                                      </button>
                                      <button 
                                        onClick={() => setEditingCardId(null)}
                                        className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold hover:bg-slate-300 transition"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1">
                                      <span className="font-extrabold text-sm text-slate-900 tracking-wide uppercase">{workingCollabTitle}</span>
                                      <button 
                                        onClick={() => {
                                          setEditingCardId('collab-title');
                                          setEditTempText(workingCollabTitle);
                                        }}
                                        className="text-slate-400 hover:text-indigo-600 p-1 cursor-pointer transition"
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                                
                                <div className="relative">
                                  <button 
                                    onClick={() => setAddingCollab(!addingCollab)}
                                    className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 p-1.5 rounded-lg transition flex items-center justify-center cursor-pointer"
                                    title="Add Collaborator"
                                  >
                                    <Plus className="w-4 h-4" />
                                  </button>
                                  
                                  {/* dropdown options of standard employees */}
                                  {addingCollab && (
                                    <div className="absolute right-0 mt-2 w-52 bg-white border border-indigo-200 rounded-xl shadow-xl p-2 z-50 text-left">
                                      <div className="flex justify-between items-center px-2 py-1 border-b border-slate-100 mb-1">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase">Select Colleague</span>
                                        <button onClick={() => setAddingCollab(false)} className="text-red-500">
                                          <X className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                      <div className="max-h-40 overflow-y-auto space-y-1">
                                        {employees
                                          .filter(emp => !collaboratorIds.includes(emp.id))
                                          .map(emp => (
                                            <button
                                              key={emp.id}
                                              type="button"
                                              onClick={() => {
                                                setCollaboratorIds(prev => [...prev, emp.id]);
                                                setWorkingCollabStat(`${collaboratorIds.length + 1} Active`);
                                                setAddingCollab(false);
                                                addSystemLog('System', `Added colleague ${emp.name} to project collaborations`, 'info');
                                              }}
                                              className="w-full text-left p-1.5 rounded hover:bg-indigo-50 flex items-center gap-2 transition cursor-pointer"
                                            >
                                              <img src={emp.avatar} alt="" className="w-5 h-5 rounded-full object-cover" />
                                              <div className="truncate">
                                                <div className="text-[10px] font-bold text-slate-800 leading-none">{emp.name}</div>
                                                <div className="text-[8px] text-slate-500 truncate">{emp.role}</div>
                                              </div>
                                            </button>
                                          ))
                                        }
                                        {employees.filter(emp => !collaboratorIds.includes(emp.id)).length === 0 && (
                                          <div className="p-2 text-center text-slate-400 text-[10px] italic">All colleagues allocated!</div>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Stat display */}
                              <div className="flex items-baseline gap-3">
                                {editingCardId === 'collab-stat' ? (
                                  <div className="flex items-center gap-1.5">
                                    <input 
                                      type="text" 
                                      value={editTempText}
                                      onChange={(e) => setEditTempText(e.target.value)}
                                      className="bg-white border border-indigo-400 text-lg font-black rounded px-2 py-1 text-slate-800 w-24 outline-none"
                                      autoFocus
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          setWorkingCollabStat(editTempText || '3 Active');
                                          setEditingCardId(null);
                                        }
                                      }}
                                    />
                                    <button 
                                      onClick={() => {
                                        setWorkingCollabStat(editTempText || '3 Active');
                                        setEditingCardId(null);
                                      }}
                                      className="text-xs bg-indigo-600 text-white px-2 py-1 rounded font-bold hover:bg-indigo-700"
                                    >
                                      ✓
                                    </button>
                                    <button 
                                      onClick={() => setEditingCardId(null)}
                                      className="text-xs bg-slate-200 text-slate-700 px-2 py-1 rounded font-bold hover:bg-slate-300"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <span className="text-3xl font-extrabold tracking-tight text-indigo-600">{workingCollabStat}</span>
                                    <button 
                                      onClick={() => {
                                        setEditingCardId('collab-stat');
                                        setEditTempText(workingCollabStat);
                                      }}
                                      className="text-slate-400 hover:text-indigo-600 p-1 cursor-pointer transition"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                                
                                <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-0.5">
                                  <span>↑</span>
                                  <span>70%</span>
                                </span>
                              </div>

                              {/* Collaborative members list */}
                              <div className="space-y-2 mt-4 pt-2 border-t border-slate-100">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Assigned Collaborators</span>
                                
                                <div className="flex flex-col gap-2">
                                  {collaboratorIds.map(id => {
                                    const colleagueProfile = employees.find(e => e.id === id);
                                    if (!colleagueProfile) return null;
                                    return (
                                      <div 
                                        key={id}
                                        className="w-full text-left p-2 rounded-xl bg-slate-50 border border-slate-100 hover:border-indigo-200 flex items-center justify-between gap-2.5 transition group/item"
                                      >
                                        <div className="flex items-center gap-2 overflow-hidden">
                                          <img src={colleagueProfile.avatar} alt="" className="w-6.5 h-6.5 rounded-full object-cover shrink-0 border border-slate-200" />
                                          <div className="truncate">
                                            <div className="text-[11px] font-extrabold text-slate-800 leading-none mb-0.5">{colleagueProfile.name}</div>
                                            <div className="text-[9px] text-slate-500 truncate">{colleagueProfile.role}</div>
                                          </div>
                                        </div>
                                        
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setCollaboratorIds(prev => prev.filter(cId => cId !== id));
                                            setWorkingCollabStat(`${collaboratorIds.length - 1} Active`);
                                            addSystemLog('System', `Removed ${colleagueProfile.name} from collaborations`, 'info');
                                          }}
                                          className="text-slate-400 hover:text-red-500 opacity-0 group-hover/item:opacity-100 transition duration-150 p-1 shrink-0 cursor-pointer"
                                          title="Deallocate member"
                                        >
                                          <X className="w-3.5 h-3.5 stroke-[2.5]" />
                                        </button>
                                      </div>
                                    );
                                  })}
                                  {collaboratorIds.length === 0 && (
                                    <div className="p-3 text-center text-[11px] text-slate-400 italic border border-dashed border-slate-200 rounded-xl">
                                      No allocated project contributors. Tap "+" to assign!
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>

                            <p className="text-[10px] text-slate-500 mt-4 leading-normal font-medium">
                              Goal: integrate skills and review codebases to maintain 100% velocity!
                            </p>
                          </div>

                        </div>

                        {/* ----------------- MANAGER EXCLUSIVE SUPERVISION & GOVERNANCE PANEL ----------------- */}
                        {(loggedInEmployee.role?.toLowerCase().includes('manager') || userRole === 'admin') && (
                          <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 text-white rounded-3xl p-6 md:p-8 shadow-xl border border-indigo-800/50 my-6 text-left space-y-6">
                            
                            {/* Panel Header */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-indigo-800/60 pb-5">
                              <div className="flex items-center gap-3">
                                <div className="p-3 bg-indigo-600/30 border border-indigo-500/40 rounded-2xl text-indigo-300">
                                  <ShieldCheck className="w-6 h-6" />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h3 className="font-extrabold text-lg text-white">Manager Team Governance Portal</h3>
                                    <span className="text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-0.5 rounded-full">
                                      Manager Access Level
                                    </span>
                                  </div>
                                  <p className="text-xs text-indigo-200/80 mt-0.5">
                                    Real-time team presence, pending leave authorizations, and project progress / blocker monitoring under your command.
                                  </p>
                                </div>
                              </div>
                              <div className="text-xs text-indigo-300 bg-indigo-950/80 px-3.5 py-2 rounded-xl border border-indigo-800/80 font-mono">
                                Manager: <span className="font-bold text-white">{loggedInEmployee.name}</span>
                              </div>
                            </div>

                            {/* Two-Column Grid: Team Presence & Pending Leaves */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                              
                              {/* Left Column: Team Attendance & Who's Coming Today */}
                              <div className="bg-slate-900/80 border border-indigo-800/40 rounded-2xl p-5 space-y-4">
                                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                                  <div className="flex items-center gap-2">
                                    <Users className="w-4 h-4 text-emerald-400" />
                                    <h4 className="font-bold text-sm text-slate-100">Team Presence & Today's Attendance</h4>
                                  </div>
                                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full font-bold">
                                    {attendanceLogs.filter(a => a.status === 'Present').length} / {employees.length} Present
                                  </span>
                                </div>

                                <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                                  {employees.map(emp => {
                                    const att = attendanceLogs.find(a => a.empId === emp.id || a.employeeName === emp.name);
                                    const isOnLeave = leaveRequests.some(l => (l.empId === emp.id || l.employeeName === emp.name) && (l.status === 'Approved' || l.status.includes('Approved')));
                                    
                                    return (
                                      <div key={emp.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-indigo-500/40 transition">
                                        <div className="flex items-center gap-2.5">
                                          <img src={emp.avatar} alt="" className="w-8 h-8 rounded-full object-cover border border-slate-600" />
                                          <div>
                                            <div className="font-bold text-xs text-slate-100">{emp.name}</div>
                                            <div className="text-[10px] text-indigo-300">{emp.role}</div>
                                          </div>
                                        </div>
                                        <div className="text-right">
                                          {isOnLeave ? (
                                            <span className="text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-lg">
                                              On Leave Today
                                            </span>
                                          ) : (
                                            <div className="flex flex-col items-end">
                                              <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-lg">
                                                Present ({att?.clockIn || '09:00 AM'})
                                              </span>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Right Column: Pending Team Leave Approvals */}
                              <div className="bg-slate-900/80 border border-indigo-800/40 rounded-2xl p-5 space-y-4">
                                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                                  <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-amber-400" />
                                    <h4 className="font-bold text-sm text-slate-100">Team Leave Requests & Approvals</h4>
                                  </div>
                                  <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full font-bold">
                                    {leaveRequests.filter(l => l.status === 'Pending' || l.status === 'Pending Approval').length} Pending
                                  </span>
                                </div>

                                <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                                  {leaveRequests.filter(l => l.status === 'Pending' || l.status === 'Pending Approval').length === 0 ? (
                                    <p className="text-xs text-slate-400 italic p-4 text-center border border-dashed border-slate-800 rounded-xl">
                                      No pending leave requests from team members at this time.
                                    </p>
                                  ) : (
                                    leaveRequests.filter(l => l.status === 'Pending' || l.status === 'Pending Approval').map(req => (
                                      <div key={req.id} className="p-3 bg-slate-800/60 border border-slate-700/50 rounded-xl space-y-2">
                                        <div className="flex justify-between items-start">
                                          <div>
                                            <span className="font-bold text-xs text-slate-100">{req.employeeName}</span>
                                            <span className="text-[10px] text-indigo-300 block font-mono">{req.startDate} to {req.endDate} ({req.days} days)</span>
                                          </div>
                                          <span className="text-[10px] font-bold bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded">
                                            {req.leaveType}
                                          </span>
                                        </div>
                                        <p className="text-[11px] text-slate-300 bg-slate-900/80 p-2 rounded-lg border border-slate-800 italic">
                                          "{req.reason}"
                                        </p>
                                        <div className="flex justify-end gap-2 pt-1">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setLeaveRequests(prev => prev.map(r => r.id === req.id ? { ...r, status: 'Approved' } : r));
                                              addSystemLog('System', `Manager ${loggedInEmployee.name} approved leave for ${req.employeeName}`, 'info');
                                            }}
                                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] px-3 py-1 rounded-lg transition cursor-pointer"
                                          >
                                            Approve
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setLeaveRequests(prev => prev.map(r => r.id === req.id ? { ...r, status: 'Rejected' } : r));
                                              addSystemLog('System', `Manager ${loggedInEmployee.name} rejected leave for ${req.employeeName}`, 'warning');
                                            }}
                                            className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] px-3 py-1 rounded-lg transition cursor-pointer"
                                          >
                                            Reject
                                          </button>
                                        </div>
                                      </div>
                                    ))
                                  )}
                                </div>
                              </div>

                            </div>

                            {/* Bottom Row: Current Projects Progress & Reported Issues */}
                            <div className="bg-slate-900/80 border border-indigo-800/40 rounded-2xl p-5 space-y-4">
                              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                                <div className="flex items-center gap-2">
                                  <Briefcase className="w-4 h-4 text-indigo-400" />
                                  <h4 className="font-bold text-sm text-slate-100">Team Projects & Progress / Issue Tracker</h4>
                                </div>
                                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full font-bold">
                                  {tasks.length} Active Work items
                                </span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {tasks.slice(0, 4).map(t => {
                                  const assignee = employees.find(e => e.clickupId === t.assigneeId || e.id === t.assigneeId) || employees[0];
                                  const progressPct = t.status === 'completed' ? 100 : t.status === 'in-progress' ? 65 : t.status === 'review' ? 85 : 20;

                                  return (
                                    <div key={t.id} className="p-3.5 bg-slate-800/60 border border-slate-700/50 rounded-xl space-y-2.5">
                                      <div className="flex justify-between items-start gap-2">
                                        <div>
                                          <div className="text-xs font-bold text-slate-100">{t.title}</div>
                                          <div className="text-[10px] text-indigo-300 flex items-center gap-1.5 mt-0.5">
                                            <span>Assignee: {assignee.name}</span> • <span>{t.workspace}</span>
                                          </div>
                                        </div>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                          t.priority === 'urgent' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                                          t.priority === 'high' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                                          'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                                        }`}>
                                          {t.priority}
                                        </span>
                                      </div>

                                      {/* Progress Bar */}
                                      <div className="space-y-1">
                                        <div className="flex justify-between text-[10px] text-slate-400">
                                          <span>Status: <strong className="text-slate-200">{t.status}</strong></span>
                                          <span>{progressPct}%</span>
                                        </div>
                                        <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                                          <div 
                                            className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500" 
                                            style={{ width: `${progressPct}%` }}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                          </div>
                        )}

                        {/* Leave Request Board Section (Replacing Profile Card & Hermes Assistant) */}
                        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden text-left" id="leave-request-workspace">
                          
                          {/* Header Area */}
                          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="bg-teal-500 text-white p-1.5 rounded-xl flex items-center justify-center">
                                  <Calendar className="w-4.5 h-4.5" />
                                </span>
                                <h3 className="font-extrabold text-slate-900 text-base" id="lbl-leave-title">Leave Portal</h3>
                              </div>
                              <p className="text-xs text-slate-500 mt-1">
                                Submit new leave requests or view your historical leaves filtered by period.
                              </p>
                            </div>
                          </div>

                          {/* Two Buttons Section */}
                          <div className="p-8 text-center bg-white">
                            <div className="max-w-sm mx-auto space-y-4">
                              <div className="mx-auto w-12 h-12 rounded-full bg-teal-50 flex items-center justify-center text-[#0da19c]">
                                <Calendar className="w-6 h-6" />
                              </div>
                              <h4 className="font-bold text-slate-800 text-sm">Leave Management</h4>
                              <p className="text-xs text-slate-500 leading-normal">
                                Manage your corporate absences. You can request a new leave or check the history of your past years/months of leaves.
                              </p>
                              
                              <div className="grid grid-cols-2 gap-3 pt-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShowNewLeaveModal(true);
                                    setLeaveErrorMessage('');
                                  }}
                                  className="flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 py-3 px-4 rounded-xl transition shadow cursor-pointer"
                                >
                                  <Plus className="w-4 h-4" />
                                  <span>New Request</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setShowOnlyMyLeaves(!showOnlyMyLeaves);
                                  }}
                                  className={`flex items-center justify-center gap-1.5 text-xs font-bold py-3 px-4 rounded-xl transition border cursor-pointer ${
                                    showOnlyMyLeaves
                                      ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                  }`}
                                >
                                  <Eye className="w-4 h-4" />
                                  <span>View Only</span>
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* My Leaves View Dropdown / Detail Section */}
                          {showOnlyMyLeaves && (
                            <div className="p-6 bg-slate-50 border-t border-slate-100">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-200">
                                <div>
                                  <h4 className="font-extrabold text-slate-900 text-sm">
                                    Leaves History: <span className="text-indigo-600">{loggedInEmployee.name}</span>
                                  </h4>
                                  <p className="text-[11px] text-slate-500 font-medium">Displaying personal leave details only</p>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Filter Period:</label>
                                  <select
                                    value={myLeavesPeriod}
                                    onChange={(e: any) => setMyLeavesPeriod(e.target.value)}
                                    className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold outline-none focus:ring-1 focus:ring-indigo-500"
                                  >
                                    <option value="all">All Past Years</option>
                                    <option value="12m">Past 12 Months</option>
                                    <option value="6m">Past 6 Months</option>
                                    <option value="30d">Past 30 Days</option>
                                  </select>
                                </div>
                              </div>

                              {/* Days taken card */}
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                                <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-sm flex items-center justify-between">
                                  <div>
                                    <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Approved Days</p>
                                    <p className="text-xl font-black text-emerald-600">
                                      {getFilteredUserLeaves().filter(r => r.status.includes('Approved')).reduce((acc, curr) => acc + curr.days, 0)} Days
                                    </p>
                                  </div>
                                  <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                    <Check className="w-4 h-4" />
                                  </div>
                                </div>

                                <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-sm flex items-center justify-between">
                                  <div>
                                    <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Pending Days</p>
                                    <p className="text-xl font-black text-amber-600">
                                      {getFilteredUserLeaves().filter(r => r.status.includes('Pending')).reduce((acc, curr) => acc + curr.days, 0)} Days
                                    </p>
                                  </div>
                                  <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center">
                                    <Clock className="w-4 h-4" />
                                  </div>
                                </div>

                                <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-sm flex items-center justify-between">
                                  <div>
                                    <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Total Requests</p>
                                    <p className="text-xl font-black text-indigo-600">
                                      {getFilteredUserLeaves().length} Leaves
                                    </p>
                                  </div>
                                  <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                    <Eye className="w-4 h-4" />
                                  </div>
                                </div>
                              </div>

                              {/* Leaves table */}
                              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                                <div className="overflow-x-auto">
                                  <table className="w-full text-left border-collapse">
                                    <thead>
                                      <tr className="bg-slate-50 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider border-b border-slate-150">
                                        <th className="px-4 py-3">S.No</th>
                                        <th className="px-4 py-3">From Date</th>
                                        <th className="px-4 py-3">To Date</th>
                                        <th className="px-4 py-3">Days</th>
                                        <th className="px-4 py-3">Leave Type</th>
                                        <th className="px-4 py-3">Reason / Description</th>
                                        <th className="px-4 py-3">Status</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-xs">
                                      {getFilteredUserLeaves().map((req, index) => (
                                        <tr key={req.sNo} className="hover:bg-slate-50/50">
                                          <td className="px-4 py-3 font-semibold text-slate-500">{index + 1}</td>
                                          <td className="px-4 py-3 font-bold text-slate-800">{req.fromDate}</td>
                                          <td className="px-4 py-3 font-bold text-slate-800">{req.toDate}</td>
                                          <td className="px-4 py-3 font-extrabold text-indigo-600">{req.days}</td>
                                          <td className="px-4 py-3 font-semibold text-slate-600">{req.leaveType}</td>
                                          <td className="px-4 py-3 text-slate-500 leading-normal">{req.description}</td>
                                          <td className="px-4 py-3">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                              req.status.includes('Approved') 
                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                                            }`}>
                                              {req.status}
                                            </span>
                                          </td>
                                        </tr>
                                      ))}
                                      {getFilteredUserLeaves().length === 0 && (
                                        <tr>
                                          <td colSpan={7} className="px-4 py-8 text-center text-slate-400 italic">
                                            No leave records found for this period.
                                          </td>
                                        </tr>
                                      )}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </div>
                          )}

                        </div>

                        {/* Create Leave Request Modal popup */}
                        {showNewLeaveModal && (
                          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                            <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden transform transition text-left">
                              
                              {/* Header */}
                              <div className="bg-[#0da19c] text-white p-5 flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                  <Calendar className="w-5 h-5" />
                                  <h4 className="font-extrabold text-sm tracking-wide uppercase">New Leave Application</h4>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setShowNewLeaveModal(false)}
                                  className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-lg transition"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Form Body */}
                              <form 
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  setLeaveErrorMessage('');

                                  if (!newLeaveFrom || !newLeaveTo) {
                                    setLeaveErrorMessage('Please select both From Date and To Date.');
                                    return;
                                  }

                                  const start = new Date(newLeaveFrom);
                                  const end = new Date(newLeaveTo);

                                  if (end < start) {
                                    setLeaveErrorMessage('To Date cannot be earlier than From Date.');
                                    return;
                                  }

                                  // Calculate days
                                  const calculatedDays = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

                                  // Insert Leave Record
                                  const newId = leaveRequests.length + 1;
                                  const userInitials = loggedInEmployee.name.split(' ').map(n => n[0]).join('').toUpperCase();
                                  
                                  const newRequest = {
                                    sNo: newId,
                                    empId: loggedInEmployee.slackId || userInitials || 'EMP',
                                    empName: loggedInEmployee.name,
                                    fromDate: newLeaveFrom,
                                    toDate: newLeaveTo,
                                    days: calculatedDays,
                                    leaveType: 'Paid Leave',
                                    description: newLeaveQueries || 'None provided',
                                    requestedDate: new Date().toLocaleString('en-US', {
                                      year: 'numeric',
                                      month: '2-digit',
                                      day: '2-digit',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                      hour12: true
                                    }),
                                    status: 'Pending Approval'
                                  };

                                  setLeaveRequests(prev => [...prev, newRequest]);
                                  addSystemLog('System', `Successfully submitted new Leave Request for ${loggedInEmployee.name} (${calculatedDays} Days)`, 'info');
                                  
                                  // Reset
                                  setNewLeaveFrom('');
                                  setNewLeaveTo('');
                                  setNewLeaveQueries('');
                                  setShowNewLeaveModal(false);
                                }}
                                className="p-6 space-y-4"
                              >
                                {leaveErrorMessage && (
                                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2 font-semibold">
                                    <AlertTriangle className="w-4 h-4 shrink-0" />
                                    <span>{leaveErrorMessage}</span>
                                  </div>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-1 text-left">
                                    <label className="text-xs font-bold text-slate-500 block">From Date</label>
                                    <input 
                                      type="date"
                                      value={newLeaveFrom}
                                      onChange={(e) => setNewLeaveFrom(e.target.value)}
                                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 text-slate-800"
                                      required
                                    />
                                  </div>
                                  
                                  <div className="space-y-1 text-left">
                                    <label className="text-xs font-bold text-slate-500 block">To Date</label>
                                    <input 
                                      type="date"
                                      value={newLeaveTo}
                                      onChange={(e) => setNewLeaveTo(e.target.value)}
                                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 text-slate-800"
                                      required
                                    />
                                  </div>
                                </div>

                                <div className="space-y-1 text-left">
                                  <label className="text-xs font-bold text-slate-500 block">Reason / Queries</label>
                                  <textarea
                                    value={newLeaveQueries}
                                    onChange={(e) => setNewLeaveQueries(e.target.value)}
                                    rows={3}
                                    placeholder="Provide detailed queries, explanations, or medical reasons for this leave period..."
                                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 text-slate-800 placeholder:text-slate-400"
                                    required
                                  ></textarea>
                                </div>

                                <div className="border-t border-slate-100 pt-4 flex gap-3 justify-end">
                                  <button
                                    type="button"
                                    onClick={() => setShowNewLeaveModal(false)}
                                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl transition cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="submit"
                                    className="px-5 py-2 bg-[#0da19c] hover:bg-[#0da19c]/90 text-white font-bold text-xs rounded-xl transition shadow cursor-pointer"
                                  >
                                    Submit Leave Request
                                  </button>
                                </div>
                              </form>

                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {employeeActiveSubTab === 'chats' && (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                        {/* WhatsApp Sidebar (Chats, Channels & Groups list) */}
                        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col h-[520px] overflow-hidden">
                          
                          {/* Search & Header */}
                          <div className="p-4 border-b border-slate-100 bg-slate-50/50 space-y-3">
                            <div className="flex items-center justify-between">
                              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                                <span className="bg-[#00a884] text-white p-1 rounded-lg">
                                  <Users className="w-4 h-4" />
                                </span>
                                <span>ChatApps Workspace</span>
                              </h3>
                              <span className="text-[10px] font-bold bg-[#efeae2] text-[#00a884] border border-[#00a884]/20 px-2 py-0.5 rounded-full">
                                Live Workspace
                              </span>
                            </div>
                            
                            {/* Simple search bar */}
                            <div className="relative">
                              <input 
                                type="text"
                                placeholder="Search conversations or members..."
                                className="w-full text-xs pl-8 pr-3 py-1.5 bg-slate-100 rounded-lg outline-none focus:bg-white focus:ring-1 focus:ring-[#00a884] text-slate-800 placeholder:text-slate-400"
                              />
                              <span className="absolute left-2.5 top-2.5 text-slate-400">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                              </span>
                            </div>
                          </div>

                          {/* Conversations list */}
                          <div className="flex-grow overflow-y-auto divide-y divide-slate-50">
                            
                            {/* Single Group Channel containing all Team Members & Managers */}
                            <div className="p-2">
                              <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-1">Company Workspace Group</div>
                              
                              <button
                                type="button"
                                onClick={() => setActiveChatId('#general')}
                                className={`w-full text-left p-2.5 rounded-xl flex items-center gap-2.5 transition cursor-pointer ${
                                  activeChatId === '#general' || activeChatId === '#all-team'
                                    ? 'bg-slate-100/80 border-l-4 border-[#00a884]' 
                                    : 'hover:bg-slate-50'
                                }`}
                              >
                                <div className="w-9 h-9 rounded-full bg-teal-50 flex items-center justify-center text-[#00a884] font-extrabold text-sm shrink-0 shadow-sm">
                                  #
                                </div>
                                <div className="flex-grow min-w-0">
                                  <div className="flex justify-between items-baseline">
                                    <div className="text-xs font-bold text-slate-900 truncate">#all-team-and-managers</div>
                                    <span className="text-[9px] font-bold text-emerald-600 font-mono">{employees.length} Members</span>
                                  </div>
                                  <p className="text-[10px] text-slate-500 truncate mt-0.5">
                                    Single group for all team members ({employees.length} members)
                                  </p>
                                </div>
                              </button>
                            </div>

                            {/* Direct Messages Section */}
                            <div className="p-2 pt-1">
                              <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-1">Direct Messages</div>
                              {employees.filter(e => e.email.toLowerCase() !== loggedInEmployee.email.toLowerCase()).map(emp => (
                                <button
                                  key={emp.id}
                                  type="button"
                                  onClick={() => {
                                    setActiveChatId(emp.slackId);
                                    addSystemLog('Slack', `Switched DM chat target to ${emp.name}`, 'info');
                                  }}
                                  className={`w-full text-left p-2.5 rounded-xl flex items-center gap-2.5 transition cursor-pointer mt-1 ${
                                    activeChatId === emp.slackId 
                                      ? 'bg-slate-100/80 border-l-4 border-[#00a884]' 
                                      : 'hover:bg-slate-50'
                                  }`}
                                >
                                  <div className="relative shrink-0">
                                    <DefaultUserAvatar className="w-9 h-9" variant="filled" />
                                    <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-white ${
                                      emp.status === 'active' ? 'bg-emerald-500' : emp.status === 'away' ? 'bg-amber-400' : 'bg-slate-300'
                                    }`}></span>
                                  </div>
                                  <div className="flex-grow min-w-0">
                                    <div className="flex justify-between items-baseline">
                                      <div className="text-xs font-bold text-slate-900 truncate">{emp.name}</div>
                                      <span className="text-[9px] text-slate-400 font-mono">Online</span>
                                    </div>
                                    <p className="text-[10px] text-slate-500 truncate mt-0.5">{emp.role}</p>
                                  </div>
                                </button>
                              ))}
                            </div>

                          </div>
                        </div>

                        {/* WhatsApp Chat Message Window */}
                        <div className="lg:col-span-8 bg-[#efeae2] border border-slate-200 rounded-3xl shadow-sm flex flex-col h-[520px] overflow-hidden relative">
                          
                          {/* Chat Window Header */}
                          <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center shrink-0 shadow-sm z-10">
                            <div className="flex items-center gap-3">
                              {activeChatId.startsWith('#') ? (
                                <div className="w-10 h-10 rounded-full bg-teal-50 flex items-center justify-center text-[#00a884] font-black shadow-sm">
                                  {activeChatId.substring(1, 3).toUpperCase()}
                                </div>
                              ) : (
                                <DefaultUserAvatar className="w-10 h-10" variant="filled" />
                              )}
                              
                              <div>
                                <h4 className="font-extrabold text-sm text-slate-900">
                                  {activeChatId.startsWith('#') ? activeChatId : employees.find(e => e.slackId === activeChatId)?.name}
                                </h4>
                                <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                                  <span>online</span>
                                </p>
                              </div>
                            </div>

                            {/* Right actions decoration */}
                            <div className="flex items-center gap-3.5 text-slate-500">
                              <button type="button" className="hover:text-slate-700 cursor-pointer transition">
                                <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                              </button>
                              <button type="button" className="hover:text-slate-700 cursor-pointer transition">
                                <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                              </button>
                            </div>
                          </div>

                          {/* Message bubble thread */}
                          <div className="flex-grow p-5 overflow-y-auto space-y-3.5 flex flex-col">
                            {(whatsappChats[activeChatId] || []).map((msg, idx) => (
                              <div 
                                key={idx} 
                                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                              >
                                <div className={`max-w-[75%] rounded-2xl p-2.5 shadow-sm text-xs relative ${
                                  msg.sender === 'user' 
                                    ? 'bg-[#d9fdd3] text-slate-900 rounded-tr-none' 
                                    : 'bg-white text-slate-900 rounded-tl-none'
                                }`}>
                                  
                                  {/* Channel display name */}
                                  {activeChatId.startsWith('#') && msg.sender !== 'user' && (
                                    <div className="font-extrabold text-[#00a884] mb-1 text-[10px]">
                                      {msg.senderName}
                                    </div>
                                  )}

                                  <p className="leading-relaxed text-slate-800 break-words">{msg.text}</p>
                                  
                                  <div className="text-[9px] text-slate-400 text-right mt-1 font-semibold flex items-center justify-end gap-1 select-none">
                                    <span>{msg.timestamp}</span>
                                    {msg.sender === 'user' && (
                                      <span className="text-[#53bdeb] font-bold text-[10px]">✓✓</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                            <div ref={messagesEndRef} />
                          </div>

                          {/* Chat Input form area */}
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (!chatInput.trim()) return;
                              const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                              const userMsgText = chatInput;
                              setChatInput('');

                              // 1. Append User Message
                              setWhatsappChats(prev => ({
                                ...prev,
                                [activeChatId]: [
                                  ...(prev[activeChatId] || []),
                                  { sender: 'user', senderName: loggedInEmployee.name, text: userMsgText, timestamp }
                                ]
                              }));

                              // 2. Trigger auto-response simulation
                              setTimeout(() => {
                                let replyText = '';
                                let replierName = '';

                                if (activeChatId === '#general') {
                                  replierName = 'Alice Carter';
                                  replyText = `Excellent points, ${loggedInEmployee.name}! Let's make sure we log this update properly in ClickUp so everyone is aligned.`;
                                } else if (activeChatId === '#project-members') {
                                  replierName = 'John Doe';
                                  replyText = `Understood. I will sync this with ClickUp and make sure the resources are fully allocated.`;
                                } else if (activeChatId === '#team-discussion') {
                                  replierName = 'Sophia Liu';
                                  replyText = `Agreed. I am testing the main workflow validation triggers as we speak.`;
                                } else {
                                  const partner = employees.find(e => e.slackId === activeChatId);
                                  replierName = partner ? partner.name : 'Colleague';
                                  replyText = `Got it, ${loggedInEmployee.name}! That works perfectly for me. Let's touch base during tomorrow's sync.`;
                                }

                                setWhatsappChats(prev => ({
                                  ...prev,
                                  [activeChatId]: [
                                    ...(prev[activeChatId] || []),
                                    { sender: 'other', senderName: replierName, text: replyText, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
                                  ]
                                }));

                                addSystemLog('Slack', `Simulated active reply from ${replierName} in chat ID ${activeChatId}`, 'info');
                              }, 1500);
                            }}
                            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0 shadow-inner z-10"
                          >
                            <input
                              type="text"
                              value={chatInput}
                              onChange={(e) => setChatInput(e.target.value)}
                              placeholder="Type a message..."
                              className="flex-grow py-2.5 px-4 border border-slate-200 rounded-2xl outline-none focus:ring-1 focus:ring-[#00a884] text-xs bg-slate-50 focus:bg-white transition"
                            />
                            <button 
                              type="submit" 
                              className="bg-[#00a884] hover:bg-[#008f72] text-white p-2.5 rounded-2xl transition shadow cursor-pointer"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          </form>
                        </div>
                      </div>
                    )}

                    {employeeActiveSubTab === 'projects' && (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                        <div className="lg:col-span-12 space-y-6">
                          {/* Task Checklist Panel */}
                          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col text-left overflow-hidden">
                            <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                              <div>
                                <h3 className="font-extrabold text-slate-900 text-base">My ClickUp & Linear Tasks Queue</h3>
                                <p className="text-xs text-slate-500">Secure task registry for your ClickUp workspace ID</p>
                              </div>
                              <span className="text-[10px] font-bold bg-indigo-100 border border-indigo-200 text-indigo-700 px-2.5 py-1 rounded-full">
                                {myTasks.filter(t => t.status !== 'completed').length} Tasks Outstanding
                              </span>
                            </div>

                            {/* Task Checklist Items */}
                            <div className="divide-y divide-slate-100 max-h-[340px] overflow-y-auto">
                              {myTasks.length === 0 ? (
                                <div className="p-8 text-center text-slate-400 italic text-xs">
                                  No workspace tasks are currently allocated to your ClickUp ID. Use the planner below to append work tasks!
                                </div>
                              ) : (
                                myTasks.map(task => (
                                  <div key={task.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/20 transition">
                                    <div className="flex items-start gap-3">
                                      {/* Action Toggle Button */}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const nextStatusMap: Record<string, 'todo' | 'in-progress' | 'completed'> = {
                                            'todo': 'in-progress',
                                            'in-progress': 'completed',
                                            'completed': 'todo'
                                          };
                                          const currentStatus = task.status === 'review' ? 'in-progress' : task.status;
                                          const nextStatus = nextStatusMap[currentStatus] || 'todo';
                                          setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: nextStatus } : t));
                                          addSystemLog('ClickUp', `Task ${task.id} status modified to ${nextStatus.toUpperCase()} by assignee`, 'info');
                                        }}
                                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition shrink-0 cursor-pointer ${
                                          task.status === 'completed'
                                            ? 'bg-emerald-500 border-emerald-500 text-white'
                                            : 'border-slate-300 hover:border-indigo-400'
                                        }`}
                                      >
                                        {task.status === 'completed' && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                                      </button>
                                      
                                      <div className="space-y-1">
                                        <h4 className={`text-sm font-bold leading-snug ${task.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                                          {task.title}
                                        </h4>
                                        <div className="flex items-center gap-2 flex-wrap">
                                          <span className="text-[10px] font-mono text-slate-400">{task.id}</span>
                                          <span className={`text-[9px] font-bold px-1.5 py-0.25 rounded uppercase ${
                                            task.priority === 'urgent'
                                              ? 'bg-rose-50 text-rose-700 border border-rose-100'
                                              : task.priority === 'high'
                                                ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                                : 'bg-slate-50 text-slate-600 border border-slate-100'
                                          }`}>
                                            {task.priority}
                                          </span>
                                          <span className="text-[9px] text-slate-500 font-medium bg-slate-100 px-1.5 py-0.25 rounded border border-slate-200">
                                            {task.workspace}
                                          </span>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Right side dropdown */}
                                    <div className="sm:self-center shrink-0 flex items-center gap-2">
                                      <select
                                        value={task.status}
                                        onChange={(e) => {
                                          const chosenStatus = e.target.value as any;
                                          setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: chosenStatus } : t));
                                          addSystemLog('ClickUp', `Task ${task.id} status modified to ${chosenStatus.toUpperCase()} by assignee`, 'info');
                                        }}
                                        className="text-xs p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg outline-indigo-500 cursor-pointer"
                                      >
                                        <option value="todo">To Do</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="review">Under Review</option>
                                        <option value="completed">Completed</option>
                                      </select>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>

                            {/* Task Planner Sub-Form */}
                            <div className="p-4 border-t border-slate-100 bg-slate-50/40">
                              <form 
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  if (!personalTaskTitle.trim()) return;
                                  const newTask: Task = {
                                    id: `CU-PRV-${Math.floor(1000 + Math.random() * 9000)}`,
                                    title: personalTaskTitle,
                                    assigneeId: loggedInEmployee.clickupId,
                                    status: 'todo',
                                    priority: personalTaskPriority,
                                    source: 'clickup',
                                    workspace: 'Personal Workspace'
                                  };
                                  setTasks(prev => [...prev, newTask]);
                                  setPersonalTaskTitle('');
                                  addSystemLog('ClickUp', `Created personal work task: "${personalTaskTitle}" assigned to ${loggedInEmployee.name}`, 'info');
                                }}
                                className="flex flex-col sm:flex-row gap-3"
                              >
                                <div className="flex-grow">
                                  <input 
                                    type="text"
                                    value={personalTaskTitle}
                                    onChange={(e) => setPersonalTaskTitle(e.target.value)}
                                    placeholder="Plan a new workspace assignment..."
                                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl outline-indigo-500"
                                    required
                                  />
                                </div>
                                <div className="w-full sm:w-36">
                                  <select
                                    value={personalTaskPriority}
                                    onChange={(e) => setPersonalTaskPriority(e.target.value as any)}
                                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl outline-indigo-500 cursor-pointer"
                                  >
                                    <option value="low">Low Priority</option>
                                    <option value="medium">Medium Priority</option>
                                    <option value="high">High Priority</option>
                                    <option value="urgent">Urgent Priority</option>
                                  </select>
                                </div>
                                <button
                                  type="submit"
                                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition shadow flex items-center justify-center gap-1 shrink-0 cursor-pointer"
                                >
                                  <span>Create Task</span>
                                </button>
                              </form>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {employeeActiveSubTab === 'reports' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                        {/* Task Count per Employee */}
                        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col">
                          <div>
                            <h4 className="font-bold text-slate-900">Workload Allocation Map</h4>
                            <p className="text-xs text-slate-500 mb-4">Total tasks assigned across synchronized employees</p>
                          </div>
                          <div className="h-[250px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={getTasksByEmployee()}>
                                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                                <Tooltip />
                                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>

                        {/* Gateway Model Load chart */}
                        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col">
                          <div>
                            <h4 className="font-bold text-slate-900">AI Gateway Routing Trends</h4>
                            <p className="text-xs text-slate-500 mb-4">Dynamic load distribution between models (Requests/day)</p>
                          </div>
                          <div className="h-[250px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart
                                data={[
                                  { date: 'Mon', '3.5-flash': 140, '3.1-pro': 20, '3.1-lite': 240 },
                                  { date: 'Tue', '3.5-flash': 180, '3.1-pro': 45, '3.1-lite': 290 },
                                  { date: 'Wed', '3.5-flash': 220, '3.1-pro': 55, '3.1-lite': 340 },
                                  { date: 'Thu', '3.5-flash': 190, '3.1-pro': 35, '3.1-lite': 280 },
                                  { date: 'Fri', '3.5-flash': 290, '3.1-pro': 80, '3.1-lite': 410 },
                                  { date: 'Sat', '3.5-flash': 110, '3.1-pro': 15, '3.1-lite': 150 },
                                  { date: 'Sun', '3.5-flash': 150, '3.1-pro': 25, '3.1-lite': 180 },
                                ]}
                              >
                                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                                <YAxis stroke="#64748b" fontSize={11} />
                                <Tooltip />
                                <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                                <Area type="monotone" dataKey="3.5-flash" stroke="#6366f1" fill="#6366f1" fillOpacity={0.1} />
                                <Area type="monotone" dataKey="3.1-pro" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} />
                                <Area type="monotone" dataKey="3.1-lite" stroke="#10b981" fill="#10b981" fillOpacity={0.1} />
                              </AreaChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      </div>
                    )}

                    {employeeActiveSubTab === 'chatbots' && (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                        {/* Left Instructions Column */}
                        <div className="lg:col-span-4 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
                          <div>
                            <h3 className="font-bold text-slate-900 flex items-center gap-2">
                              <Cpu className="w-5 h-5 text-indigo-600" />
                              Hermes Assistant
                            </h3>
                            <p className="text-xs text-slate-500">Your secure multi-tool assistant gateway</p>
                          </div>

                          <div className="space-y-3">
                            <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-xs space-y-1.5">
                              <div className="font-semibold text-indigo-950">AI Commands Strategy:</div>
                              <ul className="list-disc pl-4 space-y-1 text-indigo-900/80 text-[11px]">
                                <li>Ask "List my ClickUp tasks" for immediate status loops</li>
                                <li>Ask "Analyze our workload" for cross-workforce logs</li>
                                <li>Ask "Get Workload Report" for downloadable summaries</li>
                              </ul>
                            </div>

                            <div className="text-[10px] bg-slate-100 p-2.5 rounded border border-slate-200 text-slate-500 font-mono">
                              Gateway: gemini-3.5-flash
                              <br />
                              Role: Secure Agent
                            </div>
                          </div>
                        </div>

                        {/* Hermes Chat Window Column */}
                        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col h-[520px] overflow-hidden">
                          <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                              <div>
                                <h4 className="font-bold text-sm text-slate-900">hermes-gateway-ai</h4>
                                <p className="text-[10px] text-slate-500">Multi-modal workforce compiler</p>
                              </div>
                            </div>
                            <span className="text-[10px] font-bold bg-indigo-100 text-indigo-700 px-2.5 py-0.5 rounded-full">
                              Active Session
                            </span>
                          </div>

                          {/* Conversation */}
                          <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-slate-50/30">
                            {chatHistory.map((msg, idx) => (
                              <div key={idx} className="flex gap-3 text-left">
                                <div className="shrink-0">
                                  {msg.sender === 'user' ? (
                                    <img src={loggedInEmployee.avatar} alt="" className="w-8 h-8 rounded-lg object-cover border border-slate-200" />
                                  ) : (
                                    <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-xs shadow-sm">
                                      H
                                    </div>
                                  )}
                                </div>
                                <div className="space-y-1 max-w-[85%]">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-extrabold text-slate-800">
                                      {msg.sender === 'user' ? loggedInEmployee.name : 'Hermes AI'}
                                    </span>
                                    <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                                  </div>
                                  <div className="text-xs leading-relaxed p-3 rounded-2xl bg-white border border-slate-200 text-slate-800 shadow-sm">
                                    {msg.text}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Quick Suggestions Bar */}
                          <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/50 flex gap-2 overflow-x-auto scrollbar-none">
                            <button 
                              type="button"
                              onClick={() => triggerQuickPrompt("List my ClickUp tasks")}
                              className="text-[11px] font-semibold text-slate-600 bg-white hover:bg-indigo-50 hover:text-indigo-600 px-2.5 py-1 rounded-lg border border-slate-200 transition whitespace-nowrap cursor-pointer"
                            >
                              📋 List ClickUp Tasks
                            </button>
                            <button 
                              type="button"
                              onClick={() => triggerQuickPrompt("Analyze our workload")}
                              className="text-[11px] font-semibold text-slate-600 bg-white hover:bg-indigo-50 hover:text-indigo-600 px-2.5 py-1 rounded-lg border border-slate-200 transition whitespace-nowrap cursor-pointer"
                            >
                              📊 Analyze Workload
                            </button>
                            <button 
                              type="button"
                              onClick={() => triggerQuickPrompt("Get Workload Report")}
                              className="text-[11px] font-semibold text-slate-600 bg-white hover:bg-indigo-50 hover:text-indigo-600 px-2.5 py-1 rounded-lg border border-slate-200 transition whitespace-nowrap cursor-pointer"
                            >
                              📄 Get Workload Report
                            </button>
                          </div>

                          {/* Chat input form */}
                          <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 bg-white flex gap-2">
                            <input
                              type="text"
                              value={chatInput}
                              onChange={(e) => setChatInput(e.target.value)}
                              placeholder="Ask Hermes gateway anything..."
                              className="flex-grow p-2.5 border border-slate-200 rounded-xl outline-indigo-500 text-xs bg-slate-50 focus:bg-white transition"
                            />
                            <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white p-2.5 rounded-xl transition shadow">
                              <Send className="w-4 h-4" />
                            </button>
                          </form>
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )
        )}

        {/* TAB 2: APPROVALS (ACCOUNT PROVISIONING) */}
        {activeTab === 'playground' && (
          <div className="space-y-6" id="view-approvals">
            
            {/* Header / Instructions */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                    <UserCheck className="w-5 h-5" />
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-lg">Account Provisioning & Approvals</h3>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Approve, create, or delete profiles and assign department roles in real time.
                </p>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Demo users can be immediately admin approved to unlock all workforce features.</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column: Create Profile Form */}
              <div className="lg:col-span-1 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Plus className="w-4 h-4 text-indigo-600" />
                    Create Employee Profile
                  </h4>
                  <p className="text-xs text-slate-500">Provide login email and password for immediate provisioning</p>
                </div>

                {provisionMessage && (
                  <div className="p-3 bg-indigo-50 text-indigo-700 text-xs rounded-xl border border-indigo-100 font-medium">
                    {provisionMessage}
                  </div>
                )}

                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!provisionEmail.trim() || !provisionPassword.trim() || !provisionName.trim()) {
                      setProvisionMessage("Please fill out Name, Email ID, and Password.");
                      return;
                    }

                    const newEmp: Employee = {
                      id: `emp-${Date.now()}`,
                      name: provisionName.trim(),
                      slackId: `U${Math.floor(100 + Math.random() * 900)}X`,
                      clickupId: `CU-${Math.floor(100 + Math.random() * 900)}`,
                      role: provisionRole,
                      status: 'active',
                      email: provisionEmail.trim()
                    };

                    setEmployees(prev => [...prev, newEmp]);
                    setAttendanceLogs(prev => [
                      ...prev,
                      {
                        id: `att-${Date.now()}`,
                        empId: newEmp.id,
                        employeeName: newEmp.name,
                        date: new Date().toISOString().split('T')[0],
                        clockIn: '09:00 AM',
                        clockOut: '06:00 PM',
                        status: 'Present'
                      }
                    ]);
                    setPendingProfiles(prev => [
                      ...prev,
                      {
                        id: newEmp.id,
                        name: newEmp.name,
                        email: newEmp.email,
                        role: newEmp.role,
                        dept: provisionDept,
                        approved: true,
                        createdAt: new Date().toISOString().split('T')[0]
                      }
                    ]);

                    setProvisionEmail('');
                    setProvisionPassword('');
                    setProvisionName('');
                    setProvisionMessage(`✓ Account created & approved for ${newEmp.name} (${newEmp.email}). Login ready!`);
                    addSystemLog('Authentication', `Admin created and approved profile for ${newEmp.email}`, 'info');
                  }}
                  className="space-y-3 text-xs"
                >
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Full Name</label>
                    <input 
                      type="text"
                      placeholder="e.g. Vikram Sharma"
                      value={provisionName}
                      onChange={(e) => setProvisionName(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Email Address (Login ID)</label>
                    <input 
                      type="email"
                      placeholder="e.g. vikram.s@tcs.com"
                      value={provisionEmail}
                      onChange={(e) => setProvisionEmail(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Password</label>
                    <input 
                      type="password"
                      placeholder="••••••••"
                      value={provisionPassword}
                      onChange={(e) => setProvisionPassword(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Department</label>
                      <select
                        value={provisionDept}
                        onChange={(e) => setProvisionDept(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-indigo-500"
                      >
                        <option value="Engineering">Engineering</option>
                        <option value="Quality Assurance">Quality Assurance</option>
                        <option value="Product">Product</option>
                        <option value="Management">Management</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Designated Role</label>
                      <select
                        value={provisionRole}
                        onChange={(e) => setProvisionRole(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-indigo-500"
                      >
                        <option value="Manager">Manager</option>
                        <option value="Engineering Manager">Engineering Manager</option>
                        <option value="Technical Project Manager">Project Manager</option>
                        <option value="Senior Software Associate">Software Developer</option>
                        <option value="Lead AI Engineer">Lead AI Engineer</option>
                        <option value="QA Automation Lead">QA Specialist</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition shadow cursor-pointer text-xs mt-2"
                  >
                    Create & Provision Profile
                  </button>
                </form>
              </div>

              {/* Right Column: Manage & Approve Profiles */}
              <div className="lg:col-span-2 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Registered Profiles & Approvals</h4>
                    <p className="text-xs text-slate-500">Approve pending signups, assign department roles, or delete profiles</p>
                  </div>
                  <span className="text-xs font-bold bg-indigo-50 text-indigo-600 border border-indigo-100 px-2.5 py-1 rounded-full">
                    {pendingProfiles.length} Profiles
                  </span>
                </div>

                <div className="divide-y divide-slate-100 border border-slate-150 rounded-xl overflow-hidden">
                  {pendingProfiles.map(prof => (
                    <div key={prof.id} className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 transition">
                      <div className="flex items-center gap-3">
                        <DefaultUserAvatar className="w-9 h-9" variant="filled" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">{prof.name}</span>
                            {prof.approved ? (
                              <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
                                ✓ Approved
                              </span>
                            ) : (
                              <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-bold animate-pulse">
                                ● Pending Approval
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 font-mono mt-0.5">{prof.email}</p>
                          <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-600">
                            <span>Dept: <strong className="text-slate-800">{prof.dept}</strong></span>
                            <span>Role: <strong className="text-slate-800">{prof.role}</strong></span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                        {!prof.approved && (
                          <button
                            type="button"
                            onClick={() => {
                              setPendingProfiles(prev => prev.map(p => p.id === prof.id ? { ...p, approved: true } : p));
                              if (!employees.some(e => e.email.toLowerCase() === prof.email.toLowerCase())) {
                                setEmployees(prev => [
                                  ...prev,
                                  {
                                    id: prof.id,
                                    name: prof.name,
                                    slackId: `U${Math.floor(100 + Math.random() * 900)}X`,
                                    clickupId: `CU-${Math.floor(100 + Math.random() * 900)}`,
                                    role: prof.role,
                                    status: 'active',
                                    email: prof.email
                                  }
                                ]);
                              }
                              addSystemLog('Authentication', `Admin approved access for ${prof.name} (${prof.email})`, 'info');
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition shadow cursor-pointer"
                          >
                            Approve
                          </button>
                        )}

                        <select
                          value={prof.role}
                          onChange={(e) => {
                            const newR = e.target.value;
                            setPendingProfiles(prev => prev.map(p => p.id === prof.id ? { ...p, role: newR } : p));
                            setEmployees(prev => prev.map(emp => emp.email.toLowerCase() === prof.email.toLowerCase() ? { ...emp, role: newR } : emp));
                          }}
                          className="text-xs p-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none font-medium"
                        >
                          <option value="Senior Software Associate">Senior Developer</option>
                          <option value="Lead AI Engineer">Lead AI Engineer</option>
                          <option value="Technical Project Manager">Project Manager</option>
                          <option value="QA Automation Lead">QA Lead</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => {
                            setPendingProfiles(prev => prev.filter(p => p.id !== prof.id));
                            setEmployees(prev => prev.filter(e => e.email.toLowerCase() !== prof.email.toLowerCase()));
                            addSystemLog('Authentication', `Admin deleted profile ${prof.email}`, 'warning');
                          }}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-200 transition cursor-pointer"
                          title="Delete Profile"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {pendingProfiles.length === 0 && (
                    <div className="p-8 text-center text-slate-400 italic text-xs">
                      No registered profiles in database.
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}
        {/* End of Approvals tab */}

        {/* TAB 3: TRACKING */}
        {activeTab === 'reports' && (
          <div className="space-y-6" id="view-tracking">
            
            {/* Tracking Navigation & Banner */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                    <Activity className="w-5 h-5" />
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-lg">Workforce Tracking & Management</h3>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Attendance monitoring, Leave approvals, and company-wide Announcements.
                </p>
              </div>

              {/* Sub tab selectors */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setTrackingActiveSubTab('attendance')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    trackingActiveSubTab === 'attendance'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Attendance Monitoring
                </button>
                <button
                  type="button"
                  onClick={() => setTrackingActiveSubTab('leaves')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                    trackingActiveSubTab === 'leaves'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Leave Approvals
                  {leaveRequests.filter(r => r.status === 'Pending').length > 0 && (
                    <span className="bg-rose-500 text-white text-[10px] px-1.5 py-0.2 rounded-full">
                      {leaveRequests.filter(r => r.status === 'Pending').length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setTrackingActiveSubTab('announcements')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    trackingActiveSubTab === 'announcements'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Announcements
                </button>
              </div>
            </div>

            {/* Sub-Tab 1: Attendance Monitoring */}
            {trackingActiveSubTab === 'attendance' && (
              <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Attendance Logs & Fix Missed Clock-In/Out</h4>
                    <p className="text-xs text-slate-500">Review daily log-ins, update presence status, or manually correct clock timestamps</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const empName = prompt("Enter employee name for manual attendance log:");
                      if (!empName) return;
                      const dateToday = new Date().toISOString().split('T')[0];
                      setAttendanceLogs(prev => [
                        {
                          id: `att-${Date.now()}`,
                          employeeName: empName,
                          date: dateToday,
                          clockIn: '09:00 AM',
                          clockOut: '06:00 PM',
                          status: 'Present'
                        },
                        ...prev
                      ]);
                      addSystemLog('System', `Admin added manual attendance log for ${empName}`, 'info');
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3 py-1.5 rounded-xl transition cursor-pointer shadow"
                  >
                    + Log Attendance
                  </button>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                      <tr>
                        <th className="p-3">Employee</th>
                        <th className="p-3">Date</th>
                        <th className="p-3">Clock-In</th>
                        <th className="p-3">Clock-Out</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {attendanceLogs.map(log => {
                        const displayName = log.employeeName || log.empName || 'Employee';
                        const matchedEmp = employees.find(e => e.name.toLowerCase() === displayName.toLowerCase() || e.id === log.empId);
                        
                        return (
                          <tr key={log.id} className="hover:bg-slate-50/50">
                            <td className="p-3 font-bold text-slate-900">
                              <div className="flex items-center gap-2.5">
                                <DefaultUserAvatar className="w-7 h-7" variant="filled" />
                                <div>
                                  <div className="font-bold text-slate-900 text-xs">{displayName}</div>
                                  <div className="text-[10px] text-slate-400 font-mono font-normal">
                                    {matchedEmp?.email || log.empId || 'EMP-LOG'}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="p-3 text-slate-500 font-mono">{log.date}</td>
                            <td className="p-3 text-slate-700 font-mono">{log.clockIn}</td>
                            <td className="p-3 text-slate-700 font-mono">{log.clockOut}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                log.status === 'Present' 
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                  : log.status === 'On Leave'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}>
                                {log.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  const newIn = prompt(`Fix Clock-In time for ${displayName}:`, log.clockIn);
                                  const newOut = prompt(`Fix Clock-Out time for ${displayName}:`, log.clockOut);
                                  if (newIn && newOut) {
                                    setAttendanceLogs(prev => prev.map(a => a.id === log.id ? { ...a, clockIn: newIn, clockOut: newOut } : a));
                                    addSystemLog('System', `Admin updated clock times for ${displayName}`, 'info');
                                  }
                                }}
                                className="text-indigo-600 hover:text-indigo-800 text-xs font-bold underline cursor-pointer"
                              >
                                Fix Timestamps
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Sub-Tab 2: Leave Approvals */}
            {trackingActiveSubTab === 'leaves' && (
              <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Leave Approvals Dashboard</h4>
                  <p className="text-xs text-slate-500">Accept or reject time-off requests submitted by employees</p>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                      <tr>
                        <th className="p-3">Employee</th>
                        <th className="p-3">Leave Window</th>
                        <th className="p-3">Reason</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {leaveRequests.map(req => (
                        <tr key={req.id} className="hover:bg-slate-50/50">
                          <td className="p-3 font-bold text-slate-900">{req.employeeName}</td>
                          <td className="p-3 text-slate-600 font-mono">{req.startDate} to {req.endDate}</td>
                          <td className="p-3 text-slate-700 max-w-xs">{req.reason}</td>
                          <td className="p-3">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              req.status === 'Approved'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : req.status === 'Rejected'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200 animate-pulse'
                            }`}>
                              {req.status}
                            </span>
                          </td>
                          <td className="p-3 text-right space-x-2">
                            {req.status === 'Pending' ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setLeaveRequests(prev => prev.map(r => r.id === req.id ? { ...r, status: 'Approved' } : r));
                                    addSystemLog('System', `Admin approved leave for ${req.employeeName}`, 'info');
                                  }}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-2.5 py-1 rounded-lg transition cursor-pointer"
                                >
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setLeaveRequests(prev => prev.map(r => r.id === req.id ? { ...r, status: 'Rejected' } : r));
                                    addSystemLog('System', `Admin rejected leave for ${req.employeeName}`, 'warning');
                                  }}
                                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-2.5 py-1 rounded-lg transition cursor-pointer"
                                >
                                  Reject
                                </button>
                              </>
                            ) : (
                              <span className="text-slate-400 text-[11px] italic">Decision Logged</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Sub-Tab 3: Announcements */}
            {trackingActiveSubTab === 'announcements' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Broadcast Form */}
                <div className="lg:col-span-1 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Post Company Announcement</h4>
                    <p className="text-xs text-slate-500">Send workspace alerts to all employees</p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newAnnouncementTitle.trim() || !newAnnouncementBody.trim()) return;
                      setAnnouncements(prev => [
                        {
                          id: `ann-${Date.now()}`,
                          title: newAnnouncementTitle.trim(),
                          content: newAnnouncementBody.trim(),
                          date: new Date().toISOString().split('T')[0],
                          author: 'Admin Office'
                        },
                        ...prev
                      ]);
                      setNewAnnouncementTitle('');
                      setNewAnnouncementBody('');
                      addSystemLog('System', 'Admin posted new company-wide announcement', 'info');
                    }}
                    className="space-y-3 text-xs"
                  >
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Q3 Townhall Meeting & Leave Policy Updates"
                        value={newAnnouncementTitle}
                        onChange={(e) => setNewAnnouncementTitle(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Message Content</label>
                      <textarea
                        rows={4}
                        placeholder="Write announcement details..."
                        value={newAnnouncementBody}
                        onChange={(e) => setNewAnnouncementBody(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-indigo-500 resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl transition cursor-pointer shadow"
                    >
                      Broadcast Announcement
                    </button>
                  </form>
                </div>

                {/* Announcement Stream */}
                <div className="lg:col-span-2 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Active Broadcast Feed</h4>
                    <p className="text-xs text-slate-500">Live notifications visible to all team members</p>
                  </div>

                  <div className="space-y-3">
                    {announcements.map(ann => (
                      <div key={ann.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                        <div className="flex justify-between items-center">
                          <h5 className="font-bold text-slate-900 text-xs">{ann.title}</h5>
                          <span className="text-[10px] text-slate-400 font-mono">{ann.date} • {ann.author}</span>
                        </div>
                        <p className="text-xs text-slate-700">{ann.content}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

          </div>
        )}

        {/* TAB 4: SECURITY AUDIT LOGS */}
        {activeTab === 'logs' && (
          <div className="space-y-6" id="view-logs">
            
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="font-bold text-slate-900">Security Access & System Logs</h3>
                  <p className="text-xs text-slate-500">Admin gets the accessibility to manage the employee details, allocate the employees to a particular department and assign the projects to them.</p>
                </div>

                {/* Filters */}
                <div className="flex gap-2 flex-wrap">
                  <div>
                    <select
                      value={logFilterService}
                      onChange={(e) => setLogFilterService(e.target.value)}
                      className="text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                    >
                      <option value="all">All Services</option>
                      <option value="Slack">Slack</option>
                      <option value="ClickUp">ClickUp</option>
                      <option value="Hermes">Hermes Gateway</option>
                      <option value="Authentication">Authentication</option>
                      <option value="System">System</option>
                    </select>
                  </div>

                  <div>
                    <select
                      value={logFilterLevel}
                      onChange={(e) => setLogFilterLevel(e.target.value)}
                      className="text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                    >
                      <option value="all">All Severity Levels</option>
                      <option value="info">Info</option>
                      <option value="warning">Warning</option>
                      <option value="error">Error</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Logs Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <tr>
                      <th className="p-3">Timestamp</th>
                      <th className="p-3">Service</th>
                      <th className="p-3">Message</th>
                      <th className="p-3">Severity</th>
                      <th className="p-3">Operator</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredLogs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50/50 transition">
                        <td className="p-3 text-slate-500 font-mono">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </td>
                        <td className="p-3 font-semibold text-slate-800">{log.service}</td>
                        <td className="p-3 text-slate-600 font-mono max-w-md truncate">{log.message}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.level === 'info' 
                              ? 'bg-emerald-50 text-emerald-700' 
                              : log.level === 'warning' 
                                ? 'bg-amber-50 text-amber-700' 
                                : 'bg-rose-50 text-rose-700'
                          }`}>
                            {log.level.toUpperCase()}
                          </span>
                        </td>
                        <td className="p-3 text-slate-500 font-semibold">{log.user || 'System'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {filteredLogs.length === 0 && (
                  <div className="p-8 text-center text-slate-400 italic">
                    No logs found matching selected filters
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* TAB 6: MYSQL WORKBENCH DATABASE MANAGER */}
        {activeTab === 'database' && (
          <div className="space-y-6 text-left" id="view-database">
            
            {/* Header & Workbench Connection Card */}
            <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                      <Database className="w-5 h-5" />
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-lg">MySQL Workbench Database</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Relational schema structure, application tables, and live leave approval record manager.
                  </p>
                </div>
              </div>

              {/* Connection Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 font-mono text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-sans font-bold">Host / Server</span>
                  <span className="font-bold text-slate-800">127.0.0.1 / localhost</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-sans font-bold">Port</span>
                  <span className="font-bold text-indigo-600">3306</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-indigo-600 block uppercase font-sans">Database Name</span>
                  <span className="font-extrabold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">agentos_db</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-sans font-bold">Default User</span>
                  <span className="font-bold text-slate-800">root</span>
                </div>
              </div>
            </div>

            {/* MYSQL WORKBENCH APPLICATIONS & TABLES INSPECTOR */}
            <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-6">
              
              {/* Database & Table Navigation Tabs */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Server className="w-5 h-5 text-indigo-600" />
                    <h4 className="font-bold text-slate-900 text-base">MySQL Workbench Application Tables</h4>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 font-mono">
                    <span>Database: <strong className="text-indigo-600">agentos_db</strong></span>
                    <span>•</span>
                    <span>Active Table: <strong className="text-slate-800">{selectedDbTable}</strong></span>
                  </div>
                </div>

                {/* Table selector buttons */}
                <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1.5 rounded-2xl font-mono text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedDbTable('leave_requests')}
                    className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      selectedDbTable === 'leave_requests'
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>leave_requests ({leaveRequests.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedDbTable('employees')}
                    className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      selectedDbTable === 'employees'
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>employees ({employees.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedDbTable('projects_tasks')}
                    className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      selectedDbTable === 'projects_tasks'
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>projects_tasks ({tasks.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedDbTable('login_details')}
                    className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      selectedDbTable === 'login_details'
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>login_details ({employees.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedDbTable('daily_work_reports')}
                    className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      selectedDbTable === 'daily_work_reports'
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>daily_work_reports</span>
                  </button>
                </div>
              </div>

              {/* Table Schema Banner */}
              <div className="bg-slate-900 text-slate-100 p-4 rounded-2xl font-mono text-xs flex flex-wrap justify-between items-center gap-3 border border-slate-800">
                <div className="flex items-center gap-2">
                  <Table className="w-4 h-4 text-indigo-400" />
                  <span>Full Table Identifier: <strong className="text-emerald-400">agentos_db.{selectedDbTable}</strong></span>
                </div>
                <div className="text-[11px] text-slate-400 flex items-center gap-3">
                  <span>Engine: <strong>InnoDB</strong></span>
                  <span>Charset: <strong>utf8mb4</strong></span>
                  <span>Host: <strong>localhost:3306</strong></span>
                </div>
              </div>

              {/* VIEW 1: LEAVE APPROVALS TABLE (agentos_db.leave_requests) */}
              {selectedDbTable === 'leave_requests' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-indigo-50/50 p-3.5 rounded-2xl border border-indigo-100">
                    <div>
                      <h5 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <span>Leave Approvals & Requests</span>
                        <span className="text-[10px] bg-indigo-600 text-white px-2 py-0.5 rounded-full font-mono">
                          agentos_db.leave_requests
                        </span>
                      </h5>
                      <p className="text-xs text-slate-500">
                        Manage employee leave applications directly with live MySQL state updates.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-600">Pending Approvals:</span>
                      <span className="text-xs font-extrabold bg-amber-500 text-white px-2.5 py-0.5 rounded-full">
                        {leaveRequests.filter(l => l.status === 'Pending' || l.status === 'Pending Approval').length}
                      </span>
                    </div>
                  </div>

                  {/* Leave Approvals Live Data Grid */}
                  <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase font-mono">
                        <tr>
                          <th className="p-3">Request ID</th>
                          <th className="p-3">Employee Name</th>
                          <th className="p-3">Leave Type</th>
                          <th className="p-3">Duration</th>
                          <th className="p-3">Reason</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">MySQL Admin Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {leaveRequests.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="p-6 text-center text-slate-400 italic">
                              No leave requests found in database table agentos_db.leave_requests
                            </td>
                          </tr>
                        ) : (
                          leaveRequests.map(req => (
                            <tr key={req.id} className="hover:bg-slate-50/80 transition">
                              <td className="p-3 font-mono font-bold text-indigo-600">{req.id}</td>
                              <td className="p-3 font-bold text-slate-900">{req.employeeName}</td>
                              <td className="p-3">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                  {req.leaveType}
                                </span>
                              </td>
                              <td className="p-3 font-mono text-slate-600">
                                {req.startDate} to {req.endDate} ({req.days} days)
                              </td>
                              <td className="p-3 text-slate-700 max-w-[220px] truncate" title={req.reason}>
                                {req.reason}
                              </td>
                              <td className="p-3">
                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                                  req.status === 'Approved' || req.status.includes('Approved')
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                    : req.status === 'Rejected'
                                    ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                    : 'bg-amber-100 text-amber-800 border border-amber-200 animate-pulse'
                                }`}>
                                  {req.status}
                                </span>
                              </td>
                              <td className="p-3 text-right">
                                {(req.status === 'Pending' || req.status === 'Pending Approval') ? (
                                  <div className="flex justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setLeaveRequests(prev => prev.map(l => l.id === req.id ? { ...l, status: 'Approved' } : l));
                                        addSystemLog('System', `MySQL Workbench: Approved leave request ${req.id} for ${req.employeeName}`, 'info');
                                      }}
                                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1 rounded-lg transition cursor-pointer shadow-sm"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setLeaveRequests(prev => prev.map(l => l.id === req.id ? { ...l, status: 'Rejected' } : l));
                                        addSystemLog('System', `MySQL Workbench: Rejected leave request ${req.id} for ${req.employeeName}`, 'warning');
                                      }}
                                      className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] px-2.5 py-1 rounded-lg transition cursor-pointer shadow-sm"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-[10px] text-slate-400 font-mono italic">
                                    Processed
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* VIEW 2: EMPLOYEES TABLE (agentos_db.employees) */}
              {selectedDbTable === 'employees' && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-800">Database Table: <code className="text-indigo-600">agentos_db.employees</code></span>
                    <span className="text-slate-500 font-mono">Total Records: {employees.length}</span>
                  </div>
                  <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase font-mono">
                        <tr>
                          <th className="p-3">ID</th>
                          <th className="p-3">Name</th>
                          <th className="p-3">Email</th>
                          <th className="p-3">Role</th>
                          <th className="p-3">Department</th>
                          <th className="p-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {employees.map(e => (
                          <tr key={e.id} className="hover:bg-slate-50/80">
                            <td className="p-3 font-mono font-bold text-slate-700">{e.id}</td>
                            <td className="p-3 font-bold text-slate-900 flex items-center gap-2.5">
                              <DefaultUserAvatar className="w-6 h-6" variant="filled" />
                              <span>{e.name}</span>
                            </td>
                            <td className="p-3 font-mono text-slate-600">{e.email}</td>
                            <td className="p-3 font-bold text-indigo-600">{e.role}</td>
                            <td className="p-3 text-slate-600">{e.department}</td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                {e.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* VIEW 3: PROJECTS TASKS TABLE (agentos_db.projects_tasks) */}
              {selectedDbTable === 'projects_tasks' && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-800">Database Table: <code className="text-indigo-600">agentos_db.projects_tasks</code></span>
                    <span className="text-slate-500 font-mono">Total Tasks: {tasks.length}</span>
                  </div>
                  <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase font-mono">
                        <tr>
                          <th className="p-3">Task ID</th>
                          <th className="p-3">Title</th>
                          <th className="p-3">Assignee ID</th>
                          <th className="p-3">Priority</th>
                          <th className="p-3">Status</th>
                          <th className="p-3">Workspace</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {tasks.map(t => (
                          <tr key={t.id} className="hover:bg-slate-50/80">
                            <td className="p-3 font-mono font-bold text-slate-700">{t.id}</td>
                            <td className="p-3 font-bold text-slate-900">{t.title}</td>
                            <td className="p-3 font-mono text-slate-600">{t.assigneeId}</td>
                            <td className="p-3 font-bold text-amber-600 uppercase">{t.priority}</td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">
                                {t.status}
                              </span>
                            </td>
                            <td className="p-3 text-slate-500">{t.workspace}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* VIEW 4: LOGIN DETAILS TABLE (agentos_db.login_details) */}
              {selectedDbTable === 'login_details' && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-800">Database Table: <code className="text-indigo-600">agentos_db.login_details</code></span>
                    <span className="text-slate-500 font-mono">User Auth Accounts: {employees.length}</span>
                  </div>
                  <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase font-mono">
                        <tr>
                          <th className="p-3">User ID</th>
                          <th className="p-3">Full Name</th>
                          <th className="p-3">Email Address</th>
                          <th className="p-3">Password Hash</th>
                          <th className="p-3">System Role</th>
                          <th className="p-3">Auth Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {employees.map((e, idx) => (
                          <tr key={e.id} className="hover:bg-slate-50/80">
                            <td className="p-3 font-mono font-bold text-slate-700">{idx + 1}</td>
                            <td className="p-3 font-bold text-slate-900">{e.name}</td>
                            <td className="p-3 font-mono text-slate-600">{e.email}</td>
                            <td className="p-3 font-mono text-slate-400">••••••••••••</td>
                            <td className="p-3 font-bold text-indigo-600">{e.role}</td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                Approved
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* VIEW 5: DAILY WORK REPORTS TABLE (agentos_db.daily_work_reports) */}
              {selectedDbTable === 'daily_work_reports' && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-800">Database Table: <code className="text-indigo-600">agentos_db.daily_work_reports</code></span>
                    <span className="text-slate-500 font-mono">Synchronized Activity Log</span>
                  </div>
                  <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase font-mono">
                        <tr>
                          <th className="p-3">Report ID</th>
                          <th className="p-3">Employee</th>
                          <th className="p-3">Task Title</th>
                          <th className="p-3">Progress</th>
                          <th className="p-3">Blockers</th>
                          <th className="p-3">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {tasks.map((t, idx) => (
                          <tr key={t.id} className="hover:bg-slate-50/80">
                            <td className="p-3 font-mono font-bold text-slate-700">rpt-{idx + 101}</td>
                            <td className="p-3 font-bold text-slate-900">Pruthvik</td>
                            <td className="p-3 font-bold text-indigo-600">{t.title}</td>
                            <td className="p-3 font-mono text-emerald-600">{t.status === 'completed' ? '100%' : '65%'}</td>
                            <td className="p-3 text-slate-500 italic">None reported</td>
                            <td className="p-3 font-mono text-slate-600">2026-07-30</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>

          </div>
        )}

        {/* TAB 5: INTEGRATIONS SETTINGS */}
        {activeTab === 'configure' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="view-configure">
            
            {/* Left Side: Enterprise Scopes */}
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
              <div>
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-indigo-600" />
                  Credentials Configuration
                </h3>
                <p className="text-xs text-slate-500">Edit dynamic webhook tokens and Slack Socket Mode keys</p>
              </div>

              <div className="space-y-4">
                
                {/* Slack Block */}
                <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-800">Slack API Gateway Integration</div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 block mb-1">Slack Bot User OAuth Token</label>
                    <input 
                      type="password" 
                      value={slackBotToken}
                      onChange={(e) => setSlackBotToken(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded outline-indigo-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 block mb-1">Slack App-Level Token (Socket Mode)</label>
                    <input 
                      type="password" 
                      value={slackAppToken}
                      onChange={(e) => setSlackAppToken(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded outline-indigo-500 font-mono"
                    />
                  </div>
                </div>

                {/* ClickUp Block */}
                <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-xs font-bold text-slate-800">ClickUp API Integration</div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 block mb-1">ClickUp Personal Access Token</label>
                    <input 
                      type="password" 
                      value={clickupToken}
                      onChange={(e) => setClickupToken(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded outline-indigo-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 block mb-1">Target ClickUp Workspace</label>
                    <input 
                      type="text" 
                      value={clickupWorkspace}
                      onChange={(e) => setClickupWorkspace(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded outline-indigo-500"
                    />
                  </div>
                </div>

                {/* Router Key */}
                <div className="space-y-2 p-3 bg-indigo-50/20 rounded-xl border border-indigo-100">
                  <div className="text-xs font-bold text-indigo-900">OpenRouter & Hermes Routing</div>
                  <div>
                    <label className="text-[10px] font-semibold text-indigo-700 block mb-1">OpenRouter API Key (Router Mode)</label>
                    <input 
                      type="password" 
                      value={openRouterKey}
                      onChange={(e) => setOpenRouterKey(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded outline-indigo-500 font-mono"
                    />
                  </div>
                </div>

                {/* Save button */}
                <button
                  type="button"
                  onClick={() => {
                    addSystemLog('System', 'Saved modified credentials and synced router tables', 'info');
                    alert("Configuration parameters updated in local state store!");
                  }}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs p-2.5 rounded-xl transition shadow"
                  id="btn-save-configs"
                >
                  Save Integration Scopes
                </button>

              </div>
            </div>

            {/* Right Side: Security & Rules sandbox */}
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-indigo-600" />
                    Zero-Trust Rules Verification
                  </h3>
                  <p className="text-xs text-slate-500">Security rules asserts & Firestore blueprints</p>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs space-y-1">
                    <div className="font-bold flex items-center gap-1">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      Security Spec Invariants Verified
                    </div>
                    <p className="text-[11px] text-emerald-700">
                      All validation helpers (`isValidEmployee`, `isValidTask`, `isValidLog`, `isValidUser`) compiled successfully.
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1.5 font-mono">
                    <div className="font-bold text-slate-700">Verified Access Registry:</div>
                    <div className="space-y-1 text-[11px] text-slate-600">
                      <div>● Slack User ID <strong>U883X</strong> (Pruthvik) → <span className="text-emerald-600 font-bold">ALLOWED</span></div>
                      <div>● Slack User ID <strong>U902A</strong> (Alice) → <span className="text-emerald-600 font-bold">ALLOWED</span></div>
                      <div>● Slack User ID <strong>U112B</strong> (John) → <span className="text-emerald-600 font-bold">ALLOWED</span></div>
                      <div>● Slack User ID <strong>U324Q</strong> (Sophia) → <span className="text-rose-600 font-bold">BLOCKED (UNREGISTERED)</span></div>
                    </div>
                  </div>

                  <div className="p-3 bg-amber-50/50 text-amber-900 border border-amber-100 rounded-xl text-xs">
                    <div className="font-bold flex items-center gap-1 text-amber-800">
                      <AlertCircle className="w-4 h-4 text-amber-600" />
                      Dynamic Workspace Rules Sandbox
                    </div>
                    <p className="text-[11px] text-amber-700 mt-1">
                      Select member <strong>Sophia Liu</strong> in the Slack tab and attempt a payload query to verify the active blocked response state!
                    </p>
                  </div>
                </div>
              </div>

              {/* Blueprint Reference Button */}
              <div className="pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    alert("A complete Firestore database schema outline is stored inside `/firebase-blueprint.json` and security specifications in `/firestore.rules`.");
                  }}
                  className="w-full border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs p-2.5 rounded-xl transition"
                >
                  View Blueprint Specifications
                </button>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* ----------------- MODERN FOOTER ----------------- */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            © 2026 <strong>AgentOS Workflow Platform</strong>. Built via Google AI Studio.
          </div>
          <div className="font-mono text-[10px] text-slate-400">
            Node-Express Proxy Environment | Active Port: 3000
          </div>
        </div>
      </footer>

      {/* ----------------- SIDEBAR WORKSPACE MENU ----------------- */}
      {showMenu && (
        <>
          {/* Backdrop Overlay */}
          <div 
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 transition-opacity" 
            onClick={() => setShowMenu(false)} 
            id="menu-backdrop"
          />
          
          {/* Sliding Drawer Container */}
          <div 
            className="fixed top-0 left-0 h-full w-80 bg-slate-900 text-slate-100 shadow-2xl z-55 flex flex-col justify-between p-6 transition-all duration-300 border-r border-slate-800"
            id="menu-drawer"
          >
            <div className="space-y-6">
              {/* Header of Drawer */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-indigo-400 animate-pulse" />
                  <span className="font-extrabold text-lg tracking-tight text-white">Workspace Menu</span>
                </div>
                <button 
                  onClick={() => setShowMenu(false)}
                  className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
                  id="btn-close-menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Workspace Navigation Links */}
              <div className="space-y-2 pt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1 mb-2">Navigation Scope</span>
                
                {/* 1. Projects */}
                <button
                  type="button"
                  onClick={() => {
                    setShowMenu(false);
                    setEmployeeActiveSubTab('projects');
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-800/80 hover:bg-indigo-600/30 border border-slate-700/80 hover:border-indigo-500/40 text-slate-200 hover:text-indigo-200 font-bold text-xs transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Briefcase className="w-4 h-4 text-indigo-400" />
                    <span>Projects</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                </button>

                {/* 2. Leaves Approved */}
                <button
                  type="button"
                  onClick={() => {
                    setShowMenu(false);
                    setEmployeeActiveSubTab('tracking');
                    setTrackingActiveSubTab('leaves');
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-800/80 hover:bg-emerald-600/30 border border-slate-700/80 hover:border-emerald-500/40 text-slate-200 hover:text-emerald-200 font-bold text-xs transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-emerald-400" />
                    <span>Leaves Approved</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                </button>

                {/* 3. Schedule Meeting */}
                <button
                  type="button"
                  onClick={() => {
                    setShowMenu(false);
                    setShowScheduleMeetingModal(true);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-800/80 hover:bg-amber-600/30 border border-slate-700/80 hover:border-amber-500/40 text-slate-200 hover:text-amber-200 font-bold text-xs transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Video className="w-4 h-4 text-amber-400" />
                    <span>Schedule Meeting (Google Meet)</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                </button>

                {/* 4. Profile (Upload Resume) */}
                <button
                  type="button"
                  onClick={() => {
                    setShowMenu(false);
                    setShowProfileModal(true);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-800/80 hover:bg-purple-600/30 border border-slate-700/80 hover:border-purple-500/40 text-slate-200 hover:text-purple-200 font-bold text-xs transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-4 h-4 text-purple-400" />
                    <span>Profile (Upload Resume)</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                </button>
              </div>
            </div>

            {/* Footer of Drawer (User Profile and Logout) */}
            <div className="border-t border-slate-800 pt-4 space-y-3">
              <div className="flex items-center gap-3">
                <DefaultUserAvatar className="w-10 h-10" variant="filled" />
                <div className="text-left flex-grow overflow-hidden">
                  <div className="text-xs font-extrabold text-white leading-tight truncate flex items-center gap-1.5">
                    {currentUser?.displayName || loggedInEmployee.name || 'Developer'}
                    <span className="text-[8px] font-bold bg-purple-500/20 text-purple-300 px-1 rounded uppercase">
                      {userRole}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">{currentUser?.email || loggedInEmployee.email || 'developer@company.com'}</div>
                </div>
              </div>
              
              <button
                type="button"
                onClick={() => {
                  setShowMenu(false);
                  handleAuth();
                }}
                className="w-full py-2.5 px-4 bg-rose-500/10 hover:bg-rose-500/25 text-rose-300 hover:text-rose-200 border border-rose-500/20 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                id="btn-menu-logout"
              >
                <span>Logout</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* ----------------- SECURE USER PROFILE MODAL ----------------- */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-50 flex items-center justify-center p-4" id="profile-modal">
          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl max-w-md w-full p-6 text-left relative overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="bg-indigo-50 text-indigo-600 p-2 rounded-xl border border-indigo-100">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">User Profile & Resume</h3>
                  <p className="text-[10px] text-slate-500">Workforce Identity & Skill Matrix</p>
                </div>
              </div>
              <button 
                onClick={() => setShowProfileModal(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition cursor-pointer"
                id="btn-close-profile-modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="space-y-4">
              <div className="flex items-center gap-4 bg-slate-50/80 p-4 rounded-2xl border border-slate-100">
                <DefaultUserAvatar className="w-14 h-14" variant="filled" />
                <div>
                  <div className="text-base font-extrabold text-slate-900">{currentUser?.displayName || loggedInEmployee.name || 'Developer'}</div>
                  <div className="text-xs text-slate-500">{currentUser?.email || loggedInEmployee.email || 'developer@company.com'}</div>
                  <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-[9px] font-extrabold uppercase tracking-wider">
                    {userRole === 'admin' ? 'System Admin' : 'Workforce Associate'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-left">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Company</span>
                  <div className="text-xs font-bold text-slate-800 mt-0.5 truncate">{userCompany}</div>
                </div>
                
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-left">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Designated Role</span>
                  <div className="text-xs font-bold text-indigo-600 mt-0.5 truncate">{loggedInEmployee.role || 'Senior AI Engineer'}</div>
                </div>
              </div>

              {/* Resume Upload Section for Managers Task Allocation */}
              <div className="bg-indigo-50/60 border border-indigo-100 p-4 rounded-2xl space-y-3 text-left">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <span className="text-xs font-extrabold text-slate-900">Upload Resume</span>
                  </div>
                  <span className="text-[9px] font-bold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">For Manager Skill Allocation</span>
                </div>

                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Uploading your resume allows engineering managers to review your skillset and allocate matching project tasks to you directly.
                </p>

                {uploadedResumeName ? (
                  <div className="bg-white p-3 rounded-xl border border-indigo-200 flex items-center justify-between gap-2 shadow-sm">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                      <span className="text-xs font-semibold text-slate-800 truncate">{uploadedResumeName}</span>
                    </div>
                    <label className="text-[10px] bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 px-2 py-1 rounded-lg font-bold cursor-pointer transition shrink-0">
                      Replace
                      <input 
                        type="file" 
                        accept=".pdf,.docx,.doc" 
                        className="hidden" 
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setUploadedResumeName(e.target.files[0].name);
                            addSystemLog('Profile', `Uploaded resume: ${e.target.files[0].name}`, 'info');
                          }
                        }}
                      />
                    </label>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-indigo-200 hover:border-indigo-400 bg-white p-4 rounded-xl flex flex-col items-center justify-center cursor-pointer transition text-center">
                    <Upload className="w-6 h-6 text-indigo-500 mb-1" />
                    <span className="text-xs font-bold text-indigo-700">Click to upload PDF / DOCX resume</span>
                    <span className="text-[10px] text-slate-400 mt-0.5">Maximum file size: 10MB</span>
                    <input 
                      type="file" 
                      accept=".pdf,.docx,.doc" 
                      className="hidden" 
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setUploadedResumeName(e.target.files[0].name);
                          addSystemLog('Profile', `Uploaded resume: ${e.target.files[0].name}`, 'info');
                        }
                      }}
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Action footer */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowProfileModal(false)}
                className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
                id="btn-close-profile-ok"
              >
                Save Profile & Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- SCHEDULE MEETING MODAL (GOOGLE MEET REDIRECT) ----------------- */}
      {showScheduleMeetingModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-50 flex items-center justify-center p-4" id="schedule-meeting-modal">
          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl max-w-lg w-full p-6 text-left relative overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="bg-amber-50 text-amber-600 p-2 rounded-xl border border-amber-100">
                  <Video className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">Schedule Google Meet</h3>
                  <p className="text-[10px] text-slate-500">Create & join instant virtual workspace meetings</p>
                </div>
              </div>
              <button 
                onClick={() => setShowScheduleMeetingModal(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <div className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Meeting Topic</label>
                <input 
                  type="text"
                  value={meetingTopic}
                  onChange={(e) => setMeetingTopic(e.target.value)}
                  placeholder="e.g. Daily Stand-up Sync"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-indigo-500 text-slate-800 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date</label>
                  <input 
                    type="date"
                    value={meetingDate}
                    onChange={(e) => setMeetingDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-indigo-500 text-slate-800 font-semibold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Time</label>
                  <input 
                    type="text"
                    value={meetingTime}
                    onChange={(e) => setMeetingTime(e.target.value)}
                    placeholder="e.g. 11:00 AM"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-indigo-500 text-slate-800 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Participants</label>
                <input 
                  type="text"
                  value={meetingParticipants}
                  onChange={(e) => setMeetingParticipants(e.target.value)}
                  placeholder="e.g. Pruthvik, Alice, John"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-indigo-500 text-slate-800 font-semibold"
                />
              </div>

              {/* Direct Redirect Google Meet Action Button */}
              <button
                type="button"
                onClick={() => {
                  const newMeeting = {
                    id: `m-${Date.now()}`,
                    topic: meetingTopic || 'AgentOS Project Sync',
                    date: meetingDate,
                    time: meetingTime,
                    link: 'https://meet.google.com/new',
                    host: loggedInEmployee.name
                  };
                  setScheduledMeetings(prev => [newMeeting, ...prev]);
                  addSystemLog('Calendar', `Created meeting: ${newMeeting.topic}. Redirecting to Google Meet...`, 'info');
                  // Direct automatic redirect to Google Meet
                  window.open('https://meet.google.com/new', '_blank');
                }}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold py-3 px-4 rounded-xl transition shadow-md flex items-center justify-center gap-2 cursor-pointer text-xs"
              >
                <Video className="w-4 h-4" />
                <span>Create & Join Google Meet Instant Call</span>
              </button>

              {/* Scheduled Meetings List */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Upcoming Scheduled Meetings</span>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {scheduledMeetings.map(m => (
                    <div key={m.id} className="p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between gap-2">
                      <div>
                        <div className="font-extrabold text-slate-900 text-xs">{m.topic}</div>
                        <div className="text-[10px] text-slate-500">{m.date} at {m.time} • Host: {m.host}</div>
                      </div>
                      <a 
                        href={m.link} 
                        target="_blank" 
                        rel="noreferrer"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition shrink-0"
                      >
                        <Video className="w-3 h-3" />
                        <span>Join</span>
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
