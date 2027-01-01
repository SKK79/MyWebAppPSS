// Padmodaya Secondary School — Navigation Blueprint, Seed Data & Local Storage Store
window.STORAGE_KEY = "padmodaya_school_v2";

// Exact 15-section menu structure captured from school screenshots
window.NAV_SECTIONS = [
  { id: "home", label: "Home", icon: "home", type: "link" },
  {
    id: "my-work", label: "My Work", icon: "briefcase",
    items: [
      { id: "my-leave", label: "My Leave", icon: "calendar" },
      { id: "my-exam-duties", label: "My Exam Duties", icon: "clipboard-check" },
      { id: "my-library-books", label: "My Library Books", icon: "book-open" },
      { id: "my-canteen", label: "My Canteen", icon: "utensils" },
      { id: "my-store-things", label: "My Store Things", icon: "store" },
      { id: "my-orders", label: "My Orders", icon: "receipt" },
      { id: "my-pay", label: "My Pay", icon: "banknote" },
      { id: "my-profile", label: "My Profile", icon: "user" },
      { id: "my-help", label: "Help", icon: "info" }
    ]
  },
  {
    id: "students", label: "Students", icon: "graduation-cap",
    items: [
      { id: "students-directory", label: "Student Directory", icon: "users" },
      { id: "students-admissions", label: "Admissions", icon: "plus" },
      { id: "students-behaviour", label: "Behaviour", icon: "heart-handshake" },
      { id: "students-discipline", label: "Discipline", icon: "shield-plus" },
      { id: "students-logins", label: "Student Logins", icon: "user" },
      { id: "students-analytics", label: "Student Analytics", icon: "bar-chart" }
    ]
  },
  {
    id: "attendance", label: "Attendance", icon: "clipboard-check",
    items: [
      { id: "attendance-student", label: "Student Attendance", icon: "clipboard-check" },
      { id: "attendance-late", label: "Late Arrivals", icon: "clock" },
      { id: "attendance-staff", label: "Staff Attendance", icon: "users" }
    ]
  },
  {
    id: "teaching", label: "Teaching", icon: "book-open",
    items: [
      { id: "teaching-routine", label: "Class Routine", icon: "calendar" },
      { id: "teaching-cover", label: "Daily Cover", icon: "refresh" },
      { id: "teaching-homework", label: "Homework", icon: "clipboard-check" },
      { id: "teaching-subjects", label: "Subjects", icon: "book-open" },
      { id: "teaching-themes", label: "Themes & Units", icon: "tag" },
      { id: "teaching-diary", label: "Class Diary", icon: "receipt" },
      { id: "teaching-zoom", label: "Zoom Accounts", icon: "message-square" },
      { id: "teaching-timetable", label: "Timetable Setup", icon: "settings" }
    ]
  },
  {
    id: "exams", label: "Exams", icon: "calendar",
    items: [
      { id: "exams-dashboard", label: "Exam Dashboard", icon: "bar-chart" },
      { id: "exams-routine", label: "Exam Routine", icon: "calendar" },
      { id: "exams-seat-plan", label: "Seat Plan & Invigilators", icon: "users" },
      { id: "exams-admit-cards", label: "Admit Cards", icon: "printer" },
      { id: "exams-papers", label: "Papers & Marking", icon: "receipt" },
      { id: "exams-setup", label: "Exam Setup", icon: "settings" },
      { id: "exams-local-gov", label: "Local Government", icon: "landmark" }
    ]
  },
  {
    id: "marks", label: "Marks & Results", icon: "bar-chart",
    items: [
      { id: "marks-entry", label: "Mark Entry", icon: "clipboard-check" },
      { id: "marks-internal", label: "Internal Evaluation", icon: "percent" },
      { id: "marks-preprimary", label: "Pre-primary", icon: "heart-handshake" },
      { id: "marks-terminal-ledger", label: "Terminal Ledger", icon: "file-spreadsheet" },
      { id: "marks-result-ledger", label: "Result Ledger", icon: "file-spreadsheet" },
      { id: "marks-marksheets", label: "Marksheets", icon: "printer" },
      { id: "marks-analysis", label: "Result Analysis", icon: "bar-chart" },
      { id: "marks-approval", label: "Result Approval", icon: "check" },
      { id: "marks-families", label: "Results for Families", icon: "users" }
    ]
  },
  {
    id: "accounts", label: "Accounts", icon: "wallet",
    items: [
      { id: "accounts-fees", label: "Fees", icon: "banknote" },
      { id: "accounts-collect", label: "Collect Fee", icon: "receipt" },
      { id: "accounts-receipts", label: "Receipts", icon: "receipt" },
      { id: "accounts-accounting", label: "Accounting", icon: "landmark" },
      { id: "accounts-bills", label: "Bills to Enter", icon: "file-spreadsheet" },
      { id: "accounts-payroll", label: "Payroll", icon: "wallet" }
    ]
  },
  {
    id: "staff", label: "Staff", icon: "users",
    items: [
      { id: "staff-directory", label: "Staff Directory", icon: "users" },
      { id: "staff-jobs", label: "Jobs", icon: "briefcase" },
      { id: "staff-profile-changes", label: "Profile Changes", icon: "user" },
      { id: "staff-leave-requests", label: "Leave Requests", icon: "calendar" },
      { id: "staff-roles", label: "Roles & Access", icon: "shield-plus" },
      { id: "super-admin", label: "Super Admin", icon: "shield-plus" }
    ]
  },
  {
    id: "library", label: "Library", icon: "library",
    items: [
      { id: "library-desk", label: "Library Desk", icon: "qr-code" },
      { id: "library-books", label: "Books", icon: "book-open" },
      { id: "library-reports", label: "Library Reports", icon: "bar-chart" }
    ]
  },
  {
    id: "store", label: "School Store", icon: "store",
    items: [
      { id: "store-items", label: "School Store", icon: "store" },
      { id: "store-orders", label: "School Orders", icon: "receipt" }
    ]
  },
  {
    id: "canteen", label: "Canteen", icon: "utensils",
    items: [
      { id: "canteen-today", label: "Canteen Today", icon: "utensils" },
      { id: "canteen-tables", label: "Tables", icon: "calendar" },
      { id: "canteen-counter", label: "Counter", icon: "banknote" },
      { id: "canteen-kitchen", label: "Orders & Kitchen", icon: "clipboard-check" },
      { id: "canteen-menu", label: "Menu & Stock", icon: "tag" },
      { id: "canteen-meal-plans", label: "Meal Plans", icon: "calendar" },
      { id: "canteen-khata", label: "Khata", icon: "receipt" },
      { id: "canteen-money", label: "Canteen Money", icon: "wallet" },
      { id: "canteen-canteens", label: "Canteens", icon: "store" },
      { id: "canteen-midday", label: "Midday Meals", icon: "heart-handshake" }
    ]
  },
  {
    id: "health", label: "Health", icon: "shield-plus",
    items: [
      { id: "health-medicines", label: "Medicines & Pads", icon: "shield-plus" },
      { id: "health-overview", label: "Health Overview", icon: "bar-chart" },
      { id: "health-report", label: "Monthly Health Report", icon: "file-spreadsheet" }
    ]
  },
  {
    id: "communication", label: "Communication", icon: "message-square",
    items: [
      { id: "comm-notices", label: "Notice Board", icon: "megaphone" },
      { id: "comm-website", label: "School Website", icon: "landmark" },
      { id: "comm-parents", label: "Messages to Parents", icon: "message-square" },
      { id: "comm-chat", label: "Chat", icon: "message-square" },
      { id: "comm-calendar", label: "School Calendar", icon: "calendar" },
      { id: "comm-meetings", label: "Meetings", icon: "users" },
      { id: "comm-visitors", label: "Visitors", icon: "user" }
    ]
  },
  {
    id: "setup", label: "School Setup", icon: "settings",
    items: [
      { id: "setup-info", label: "School Information", icon: "graduation-cap" },
      { id: "setup-years", label: "Academic Years", icon: "calendar" },
      { id: "setup-plans", label: "Plan and Add-ons", icon: "tag" },
      { id: "setup-classes", label: "Classes & Faculties", icon: "book-open" },
      { id: "setup-excel", label: "Load from Excel", icon: "file-spreadsheet" },
      { id: "setup-history", label: "Change History", icon: "clock" },
      { id: "setup-emis", label: "EMIS", icon: "refresh" }
    ]
  }
];

// Flat route lookup
window.ROUTE_META = { home: { title: "Home", group: "Padmodaya · 2083 B.S." } };
window.NAV_SECTIONS.forEach(sec => {
  if (sec.items) {
    sec.items.forEach(item => {
      window.ROUTE_META[item.id] = { title: item.label, group: sec.label };
    });
  }
});

// Helper: Escape HTML to keep user-entered data safe
window.esc = function (str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

// Helper: Nepali Rupee formatting (e.g. 145000 -> Rs. 1,45,000)
window.formatNPR = function (num) {
  const n = Math.round(Number(num) || 0);
  const s = Math.abs(n).toString();
  let formatted = s;
  if (s.length > 3) {
    const last3 = s.slice(-3);
    const rest = s.slice(0, -3);
    formatted = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last3;
  }
  return (n < 0 ? "-Rs. " : "Rs. ") + formatted;
};

// Nepal NEB/SEE grading scale helper
window.calcGrade = function (pct) {
  if (pct >= 90) return { grade: "A+", gpa: 4.0 };
  if (pct >= 80) return { grade: "A", gpa: 3.6 };
  if (pct >= 70) return { grade: "B+", gpa: 3.2 };
  if (pct >= 60) return { grade: "B", gpa: 2.8 };
  if (pct >= 50) return { grade: "C+", gpa: 2.4 };
  if (pct >= 40) return { grade: "C", gpa: 2.0 };
  if (pct >= 35) return { grade: "D", gpa: 1.6 };
  return { grade: "NG", gpa: 0.0 };
};

window.SUBJECTS = ["English", "Nepali", "Math", "Science", "Social"];

// Overall result: any subject below 35 means NG; missing marks mean "Pending"
window.overallResult = function (m = {}) {
  const got = SUBJECTS.filter(s => m[s] !== undefined);
  const total = got.reduce((t, s) => t + Number(m[s]), 0);
  if (got.length < SUBJECTS.length) return { total, pct: null, grade: "Pending", gpa: "—" };
  const pct = total / SUBJECTS.length;
  if (got.some(s => Number(m[s]) < 35)) return { total, pct, grade: "NG", gpa: "—" };
  const gpa = got.reduce((t, s) => t + calcGrade(Number(m[s])).gpa, 0) / SUBJECTS.length;
  return { total, pct, grade: calcGrade(pct).grade, gpa: gpa.toFixed(2) };
};

window.DEFAULT_DATA = {
  school: {
    name: "Padmodaya Secondary School",
    address: "Ramshah Path, Kathmandu, Bagmati Province",
    phone: "01-4221234",
    email: "info@padmodaya.edu.np",
    academicYear: "2083 B.S. (2026/27 A.D.)",
    emisCode: "270290045",
    ward: "Kathmandu Metropolitan City - Ward 28",
    setupCompletePct: 78,
    setupDismissed: false
  },
  activeProfileId: "principal",
  profiles: [
    { id: "principal", name: "Sunil Kumar Kharel", initials: "SK", role: "Principal · Super Admin", email: "sunilkumarkharel@padmodayaschool.edu.np" },
    { id: "teacher", name: "Kamala Sharma", initials: "KS", role: "Class Teacher · Grade 10 A", email: "kamala.sharma@padmodaya.edu.np" },
    { id: "accountant", name: "Rajesh Joshi", initials: "RJ", role: "Accounts Officer", email: "accounts@padmodaya.edu.np" }
  ],
  classes: [
    { name: "Nursery", count: 32, sections: ["A"] },
    { name: "LKG", count: 38, sections: ["A"] },
    { name: "UKG", count: 44, sections: ["A"] },
    { name: "Grade 1", count: 52, sections: ["A", "B"] },
    { name: "Grade 2", count: 56, sections: ["A", "B"] },
    { name: "Grade 3", count: 61, sections: ["A", "B"] },
    { name: "Grade 4", count: 68, sections: ["A", "B"] },
    { name: "Grade 5", count: 74, sections: ["A", "B"] },
    { name: "Grade 6", count: 96, sections: ["A", "B"] },
    { name: "Grade 7", count: 108, sections: ["A", "B"] },
    { name: "Grade 8", count: 132, sections: ["A", "B", "C"] },
    { name: "Grade 9", count: 158, sections: ["A", "B", "C"] },
    { name: "Grade 10", count: 184, sections: ["A", "B", "C"] },
    { name: "Grade 11 Sci", count: 128, sections: ["A", "B"] },
    { name: "Grade 11 Mgmt", count: 112, sections: ["A", "B"] },
    { name: "Grade 12 Sci", count: 118, sections: ["A", "B"] },
    { name: "Grade 12 Mgmt", count: 96, sections: ["A", "B"] }
  ],
  students: [
    { id: "PSS-1001", name: "Aarav Shrestha", grade: "Grade 10", section: "A", roll: 1, gender: "Male", guardian: "Hari Shrestha", phone: "9841223344", due: 0, status: "Active", scholarship: "None" },
    { id: "PSS-1002", name: "Prisha Maharjan", grade: "Grade 10", section: "A", roll: 2, gender: "Female", guardian: "Ramesh Maharjan", phone: "9851001122", due: 4500, status: "Active", scholarship: "Merit 25%" },
    { id: "PSS-1003", name: "Rohan Tamang", grade: "Grade 10", section: "A", roll: 3, gender: "Male", guardian: "Bikash Tamang", phone: "9849112233", due: 0, status: "Active", scholarship: "None" },
    { id: "PSS-1004", name: "Sneha Gurung", grade: "Grade 10", section: "A", roll: 4, gender: "Female", guardian: "Maya Gurung", phone: "9813445566", due: 2800, status: "Active", scholarship: "None" },
    { id: "PSS-1005", name: "Bibek Adhikari", grade: "Grade 10", section: "A", roll: 5, gender: "Male", guardian: "Shankar Adhikari", phone: "9841778899", due: 0, status: "Active", scholarship: "Staff Child" },
    { id: "PSS-1006", name: "Anisha Karki", grade: "Grade 10", section: "A", roll: 6, gender: "Female", guardian: "Deepak Karki", phone: "9803123456", due: 6200, status: "Active", scholarship: "None" },
    { id: "PSS-1007", name: "Suyog Thapa", grade: "Grade 10", section: "A", roll: 7, gender: "Male", guardian: "Nabin Thapa", phone: "9841556677", due: 0, status: "Active", scholarship: "None" },
    { id: "PSS-1008", name: "Kripa Poudel", grade: "Grade 10", section: "A", roll: 8, gender: "Female", guardian: "Sita Poudel", phone: "9851234567", due: 1500, status: "Active", scholarship: "Sibling 10%" },
    { id: "PSS-0901", name: "Nischal Rai", grade: "Grade 9", section: "A", roll: 1, gender: "Male", guardian: "Dinesh Rai", phone: "9842334455", due: 3500, status: "Active", scholarship: "None" },
    { id: "PSS-0902", name: "Diya Bajracharya", grade: "Grade 9", section: "A", roll: 2, gender: "Female", guardian: "Subash Bajracharya", phone: "9841990011", due: 0, status: "Active", scholarship: "None" },
    { id: "PSS-0801", name: "Aayush Khadka", grade: "Grade 8", section: "B", roll: 4, gender: "Male", guardian: "Pradip Khadka", phone: "9818223311", due: 5000, status: "Active", scholarship: "None" },
    { id: "PSS-0802", name: "Kritika Basnet", grade: "Grade 8", section: "B", roll: 5, gender: "Female", guardian: "Gita Basnet", phone: "9849009988", due: 0, status: "Active", scholarship: "Merit 50%" },
    { id: "PSS-0701", name: "Samir Magar", grade: "Grade 7", section: "A", roll: 9, gender: "Male", guardian: "Kiran Magar", phone: "9860112244", due: 2400, status: "Active", scholarship: "None" },
    { id: "PSS-1101", name: "Manisha Shakya", grade: "Grade 11 Sci", section: "A", roll: 1, gender: "Female", guardian: "Rajan Shakya", phone: "9851144778", due: 9500, status: "Active", scholarship: "None" },
    { id: "PSS-1201", name: "Pratik Regmi", grade: "Grade 12 Sci", section: "A", roll: 3, gender: "Male", guardian: "Bishnu Regmi", phone: "9841335577", due: 0, status: "Active", scholarship: "Merit 25%" }
  ],
  attendance: {
    "2083-09-16": {
      "PSS-1001": "Present",
      "PSS-1002": "Present",
      "PSS-1003": "Late",
      "PSS-1004": "Present",
      "PSS-1005": "Absent",
      "PSS-1006": "Present",
      "PSS-1007": "Present",
      "PSS-1008": "Leave",
      "PSS-0901": "Present",
      "PSS-0902": "Present",
      "PSS-0801": "Present",
      "PSS-0802": "Present",
      "PSS-0701": "Late",
      "PSS-1101": "Present",
      "PSS-1201": "Present"
    }
  },
  staff: [
    { id: "ST-01", name: "Sunil Kumar Kharel", role: "Principal", dept: "Administration", phone: "9851099001", status: "Present" },
    { id: "ST-02", name: "Kamala Sharma", role: "Senior Science Teacher", dept: "Science", phone: "9841221100", status: "Present" },
    { id: "ST-03", name: "Rajesh Joshi", role: "Accounts Officer", dept: "Accounts", phone: "9841882233", status: "Present" },
    { id: "ST-04", name: "Bina Tuladhar", role: "Mathematics Teacher", dept: "Mathematics", phone: "9851034567", status: "Present" },
    { id: "ST-05", name: "Prakash Lama", role: "English Teacher", dept: "Languages", phone: "9849776655", status: "Leave" },
    { id: "ST-06", name: "Sabina Bhandari", role: "Librarian", dept: "Library", phone: "9860443322", status: "Present" },
    { id: "ST-07", name: "Dipendra Yadav", role: "Computer Science", dept: "ICT", phone: "9841559922", status: "Late" },
    { id: "ST-08", name: "Mina Neupane", role: "School Nurse", dept: "Health", phone: "9813778844", status: "Present" }
  ],
  admissions: [
    { id: "ADM-101", name: "TEST APPLICATION", targetGrade: "Grade 10", guardian: "—", phone: "—", status: "Pending Review", date: "Poush 16" },
    { id: "ADM-102", name: "RAM SHARMA", targetGrade: "Grade 11 Mgmt", guardian: "—", phone: "—", status: "Pending Review", date: "Poush 16" },
    { id: "ADM-103", name: "RAM SHARMA", targetGrade: "Grade 11 Mgmt", guardian: "—", phone: "—", status: "Pending Review", date: "Poush 16" },
    { id: "ADM-104", name: "RAM SHARMA", targetGrade: "Grade 11 Mgmt", guardian: "—", phone: "—", status: "Pending Review", date: "Poush 16" }
  ],
  notices: [
    { id: "N-01", title: "Notice", author: "Er. Kamal Shrestha", audience: "All Students & Parents", date: "December 28, 2026", body: "Notice" },
    { id: "N-02", title: "अति आवश्यक सूचना - मत्स्येन्द्रनाथको भोटो देखाउने", author: "Er. Kamal Shrestha", audience: "All Students & Parents", date: "May 30, 2025", body: "अति आवश्यक सूचना - मत्स्येन्द्रनाथको भोटो देखाउने" },
    { id: "N-03", title: "दिवा सत्रको कक्षाहरु 11:15 बजेबाट हुने", author: "Er. Kamal Shrestha", audience: "All Students & Parents", date: "May 8, 2025", body: "दिवा सत्रको कक्षाहरु 11:15 बजेबाट हुने" },
    { id: "N-04", title: "Class 11 Third Terminal Exam Routine", author: "Er. Kamal Shrestha", audience: "All Students & Parents", date: "February 27, 2025", body: "Class 11 Third Terminal Exam Routine" }
  ],
  routineToday: [
    { group: "Morning Shift (Science & Labs)", rows: [
      { time: "07:15 – 08:00", grade: "Grade 12 Sci", subject: "Physics Lab", room: "Lab 1" },
      { time: "08:00 – 08:45", grade: "Grade 11 Sci", subject: "Chemistry", room: "Room 304" }
    ]},
    { group: "Day Shift (Secondary)", rows: [
      { time: "10:15 – 11:00", grade: "Grade 10 A", subject: "Science & Technology", room: "Room 201" },
      { time: "11:00 – 11:45", grade: "Grade 9 A", subject: "Comp. Mathematics", room: "Room 204" },
      { time: "12:30 – 01:15", grade: "Grade 8 B", subject: "English", room: "Room 108" }
    ]}
  ],
  subjectProgress: [
    { grade: "10", subject: "Science & Technology", progress: 84, teacher: "Kamala Sharma" },
    { grade: "9", subject: "Science & Technology", progress: 78, teacher: "Kamala Sharma" },
    { grade: "8", subject: "Science & Technology", progress: 82, teacher: "Dipendra Yadav" },
    { grade: "10", subject: "Comp. Mathematics", progress: 88, teacher: "Bina Tuladhar" },
    { grade: "9", subject: "English", progress: 74, teacher: "Prakash Lama" },
    { grade: "7", subject: "Science & Technology", progress: 69, teacher: "Kamala Sharma" },
    { grade: "6", subject: "Social Studies", progress: 76, teacher: "Sabina Bhandari" },
    { grade: "11 Sci", subject: "Physics", progress: 71, teacher: "Sunil Kumar Kharel" },
    { grade: "12 Sci", subject: "Computer Science", progress: 91, teacher: "Dipendra Yadav" }
  ],
  examRoutine: [
    { date: "Magh 4, 2083", grade: "Grade 10", subject: "Comp. English", time: "10:00 AM – 1:00 PM", room: "Hall A" },
    { date: "Magh 5, 2083", grade: "Grade 10", subject: "Comp. Mathematics", time: "10:00 AM – 1:00 PM", room: "Hall A" },
    { date: "Magh 6, 2083", grade: "Grade 10", subject: "Science & Technology", time: "10:00 AM – 1:00 PM", room: "Hall A" },
    { date: "Magh 4, 2083", grade: "Grade 9", subject: "Comp. Nepali", time: "10:00 AM – 1:00 PM", room: "Hall B" },
    { date: "Magh 5, 2083", grade: "Grade 12 Sci", subject: "Physics", time: "07:00 AM – 10:00 AM", room: "Block C" }
  ],
  marks: {
    "PSS-1001": { English: 86, Nepali: 79, Math: 94, Science: 91, Social: 82 },
    "PSS-1002": { English: 90, Nepali: 84, Math: 82, Science: 88, Social: 86 },
    "PSS-1003": { English: 68, Nepali: 72, Math: 64, Science: 70, Social: 66 },
    "PSS-1004": { English: 78, Nepali: 75, Math: 72, Science: 74, Social: 80 },
    "PSS-1005": { English: 82, Nepali: 77, Math: 89, Science: 85, Social: 76 },
    "PSS-1006": { English: 74, Nepali: 81, Math: 69, Science: 73, Social: 79 },
    "PSS-1007": { English: 88, Nepali: 82, Math: 91, Science: 87, Social: 85 },
    "PSS-1008": { English: 80, Nepali: 86, Math: 76, Science: 78, Social: 83 }
  },
  receipts: [
    { no: "RCP-2083-0412", studentId: "PSS-1001", studentName: "Aarav Shrestha", grade: "Grade 10 A", amount: 4500, mode: "Fonepay QR", date: "Poush 15, 2083", note: "Poush monthly tuition & lab" },
    { no: "RCP-2083-0411", studentId: "PSS-1003", studentName: "Rohan Tamang", grade: "Grade 10 A", amount: 3800, mode: "Cash", date: "Poush 14, 2083", note: "Poush tuition fee" },
    { no: "RCP-2083-0410", studentId: "PSS-0902", studentName: "Diya Bajracharya", grade: "Grade 9 A", amount: 3500, mode: "eSewa", date: "Poush 14, 2083", note: "Poush monthly fee" },
    { no: "RCP-2083-0409", studentId: "PSS-1201", studentName: "Pratik Regmi", grade: "Grade 12 Sci", amount: 7200, mode: "Bank Transfer", date: "Poush 12, 2083", note: "Monthly fee & practical" }
  ],
  homework: [
    { id: "HW-1", grade: "Grade 10 A", subject: "Science & Technology", title: "Numerical problems — Electricity & Magnetism", due: "Poush 18, 2083", submitted: 34, total: 42 },
    { id: "HW-2", grade: "Grade 9 A", subject: "Comp. Mathematics", title: "Geometry Exercise 7.2 (Q1–Q10)", due: "Poush 17, 2083", submitted: 29, total: 38 },
    { id: "HW-3", grade: "Grade 8 B", subject: "English", title: "Essay: My Kathmandu Valley Heritage Visit", due: "Poush 19, 2083", submitted: 21, total: 36 }
  ],
  books: [
    { id: "BK-201", title: "Compulsory Science — Grade 10", author: "CDC Nepal", copies: 48, available: 31, shelf: "S-12" },
    { id: "BK-202", title: "Muna Madan", author: "Laxmi Prasad Devkota", copies: 25, available: 18, shelf: "N-04" },
    { id: "BK-203", title: "Seto Dharti", author: "Amar Neupane", copies: 16, available: 9, shelf: "N-07" },
    { id: "BK-204", title: "Fundamental Physics — Grade 11", author: "M.K. Publishers", copies: 32, available: 20, shelf: "P-02" },
    { id: "BK-205", title: "Oxford Advanced Learner's Dictionary", author: "Oxford Press", copies: 12, available: 11, shelf: "R-01" }
  ],
  canteenMenu: [
    { id: "CN-1", item: "Veg Momo (Plate)", price: 90, stock: "Available", todaySold: 64 },
    { id: "CN-2", item: "Veg Chowmein", price: 80, stock: "Available", todaySold: 52 },
    { id: "CN-3", item: "Chana Tarkari & Roti", price: 65, stock: "Available", todaySold: 88 },
    { id: "CN-4", item: "Milk Tea / Black Tea", price: 25, stock: "Available", todaySold: 110 },
    { id: "CN-5", item: "Samosa (2 pcs)", price: 45, stock: "Low stock", todaySold: 75 }
  ],
  healthStock: [
    { id: "HL-1", item: "Sanitary Pads (Pack of 10)", qty: 68, reorder: 25, status: "Good" },
    { id: "HL-2", item: "Paracetamol 500mg", qty: 140, reorder: 40, status: "Good" },
    { id: "HL-3", item: "ORS Hydration Packets", qty: 18, reorder: 30, status: "Low" },
    { id: "HL-4", item: "Antiseptic Solution & Bandages", qty: 24, reorder: 10, status: "Good" }
  ],
  storeItems: [
    { id: "ST-1", item: "School Tie (Emerald & Gold)", price: 250, stock: 85 },
    { id: "ST-2", item: "School Diary 2083", price: 180, stock: 120 },
    { id: "ST-3", item: "PE House T-Shirt", price: 650, stock: 42 },
    { id: "ST-4", item: "Lab Coat (Grade 11–12)", price: 950, stock: 18 }
  ],
  chat: [
    { sender: "Kamala Sharma", text: "Grade 10 A attendance is completed for today!", out: false },
    { sender: "Rajesh Joshi", text: "Fonepay QR collection updated: 4 new receipts verified this morning.", out: false },
    { sender: "Sunil Kumar Kharel", text: "Great! Please remind Grade 10 parents about Saturday's SEE meeting.", out: true }
  ],
  myLeave: [
    { id: "ML-1", type: "Annual Leave (Casual Leave)", date: "30 Ashadh 2083", days: 1, reason: "Health Check Up", status: "Approved" },
    { id: "ML-2", type: "Annual Leave (Casual Leave)", date: "17 Baishakh 2083", days: 1, reason: "headache", status: "Approved" },
    { id: "ML-3", type: "Annual Leave (Casual Leave)", date: "26 Magh 2082", days: 1, reason: "viral infection ????", status: "Approved" },
    { id: "ML-4", type: "Annual Leave (Casual Leave)", date: "25 Magh 2082", days: 1, reason: "viral infection", status: "Approved" },
    { id: "ML-5", type: "Annual Leave (Casual Leave)", date: "15 Mangsir 2082", days: 1, reason: "cold and flu", status: "Approved" },
    { id: "ML-6", type: "Annual Leave (Casual Leave)", date: "10 Kartik 2082", days: 1, reason: "Sample entry (replace)", status: "Approved" },
    { id: "ML-7", type: "Annual Leave (Casual Leave)", date: "5 Ashwin 2082", days: 1, reason: "Sample entry (replace)", status: "Approved" },
    { id: "ML-8", type: "Annual Leave (Casual Leave)", date: "20 Bhadra 2082", days: 1, reason: "Sample entry (replace)", status: "Approved" },
    { id: "ML-9", type: "Annual Leave (Casual Leave)", date: "12 Shrawan 2082", days: 1, reason: "Sample entry (replace)", status: "Approved" },
    { id: "ML-10", type: "Annual Leave (Casual Leave)", date: "8 Ashadh 2082", days: 1, reason: "Sample entry (replace)", status: "Approved" },
    { id: "ML-11", type: "Annual Leave (Casual Leave)", date: "3 Jestha 2082", days: 1, reason: "Sample entry (replace)", status: "Approved" }
  ],
  leaveRequests: [
    { id: "LV-1", staff: "Prakash Lama", type: "Sick Leave", dates: "Poush 16 – 17", days: 2, status: "Approved" },
    { id: "LV-2", staff: "Dipendra Yadav", type: "Casual Leave", dates: "Poush 20", days: 1, status: "Pending" }
  ]
};

// Made-up LKG students for the directory (not real people)
["Asha", "Bimal", "Chandani", "Dipak", "Elina", "Firoj", "Gita", "Hemant", "Isha", "Jiban", "Kopila", "Laxman"].forEach((n, i) => {
  window.DEFAULT_DATA.students.push({ id: `PSS-${2101 + i}`, name: `${n} Sample`, grade: "LKG", section: "A", roll: i === 10 ? 10 : i === 11 ? 0 : i + 1,
    gender: i % 3 === 0 ? "—" : i % 2 ? "Male" : "Female", guardian: `Guardian of ${n}`, phone: i % 5 === 2 ? "" : `98000000${10 + i}`, due: 0, status: "Active", scholarship: "None" });
});

window.DEFAULT_DATA.admissions.push(...["A", "B"].map((x, i) => ({ id: `ADM-20${i}`, name: `Sample Applicant ${x}`, targetGrade: "Grade 11 Mgmt", guardian: "Sample Guardian", phone: `980000002${i}`, status: "Declined", date: "Ashadh 27, 2079" })));

window.loadState = function () {
  try {
    const raw = localStorage.getItem(window.STORAGE_KEY);
    if (!raw) return structuredClone(window.DEFAULT_DATA);
    const parsed = JSON.parse(raw);
    return Object.assign(structuredClone(window.DEFAULT_DATA), parsed);
  } catch {
    return structuredClone(window.DEFAULT_DATA);
  }
};

window.saveState = function (state) {
  try {
    localStorage.setItem(window.STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Could not save to localStorage", err);
  }
};

window.STATE = window.loadState();

// Home page sample figures (from the school's home screen)
window.HOME = {
  teachers: 61,
  routine: [
    ["VIII-A", "Second Period", "11:15 AM", "12:05 PM"],
    ["VI - A", "Third Period", "12:10 PM", "1:00 PM"],
    ["VI - B", "Fourth Period", "1:00 PM", "1:50 PM"],
    ["VIII-B", "Sixth Period", "3:00 PM", "3:45 PM"]
  ],
  classes: [
    ...["Education", "Humanities", "Law"].flatMap(f => [[f + " (+2) 11", 0], [f + " (+2) 12", 0]]),
    ["Management (+2) 11", 0], ["Management (+2) 12", 1],
    ...[29, 35, 32, 44, 52, 69, 97, 105, 151, 70].map((n, i) => ["School K-10 " + (i + 1), n]),
    ["School K-10 LKG", 36], ["School K-10 UKG", 25], ["Science (+2) 11", 0], ["Science (+2) 12", 0]
  ],
  exams: [
    ["10", "Science & Technology", "PS", "Friday 11:00 AM"],
    ["9", "Science & Technology", "PS, SS", "Friday 11:00 AM"]
  ]
};
