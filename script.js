// ===== GLOBAL VARIABLES =====
let teachers = JSON.parse(localStorage.getItem('teachers')) || [];
let attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords')) || [];
let currentReportData = null;
let users = JSON.parse(localStorage.getItem('users')) || [];
let currentUser = null;
let isLate = false;
let attendanceHistory = JSON.parse(localStorage.getItem('attendanceHistory')) || {};
let userLocation = null;
let locationVerified = false;
let resetCodes = JSON.parse(localStorage.getItem('resetCodes')) || {};
let resetTimerInterval = null;
let notifications = JSON.parse(localStorage.getItem('notifications')) || [];

// ===== FUNGSI NOTIFIKASI CANTIK (TOAST) =====
function showToast(message, type = 'info') {
    const oldMsg = document.querySelector('.toast-notification');
    if(oldMsg) oldMsg.remove();

    const div = document.createElement('div');
    div.className = `toast-notification ${type}`;
    div.innerText = message;

    document.body.appendChild(div);

    setTimeout(() => { 
        div.style.opacity = '0';
        div.style.transform = 'translateX(100%)';
    }, 3000);

    setTimeout(() => { 
        if(div && div.parentNode) div.remove(); 
    }, 3500);
}

// KOORDINAT SEBENAR SEKOLAH-SEKOLAH DI MUAR, JOHOR
const schoolCoordinates = {
    "Sekolah Agama Sungai Abong": { 
        lat: 2.05940, 
        lng: 102.59645,
        address: "Jalan Salleh, Kampung Sungai Abong, 84000 Muar, Johor"
    },
    "Sekolah Rendah Arab Bersepadu": { 
        lat: 2.06151, 
        lng: 102.59607,
        address: "Jalan Abdul Rahman, Bandar Maharani, 84000 Muar, Johor" 
    },
    "Sekolah Agama Parit Keroma": { 
        lat: 2.02456, 
        lng: 102.59092,
        address: "Parit Keroma, 84000 Muar, Johor"
    },
    "Pejabat Pendidikan Islam Daerah Muar": { 
        lat: 2.05859, 
        lng: 102.59471,
        address: "Jalan Rozy 2, 84000 Muar, Johor"
    }
};

// ===== LANDING PAGE FUNCTIONS =====
function showAdminLogin() {
    document.getElementById('landingPage').classList.add('hidden');
    document.getElementById('adminLoginPage').classList.remove('hidden');
}

function showGuruLogin() {
    document.getElementById('landingPage').classList.add('hidden');
    document.getElementById('guruDashboard').classList.remove('hidden');
    showLogin();
}

function backToLanding() {
    document.getElementById('adminLoginPage').classList.add('hidden');
    document.getElementById('adminDashboard').classList.add('hidden');
    document.getElementById('guruDashboard').classList.add('hidden');
    document.getElementById('landingPage').classList.remove('hidden');
}

// ===== ADMIN FUNCTIONS =====
function adminLogin() {
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    
    if (username === 'admin' && password === 'admin123') {
        document.getElementById('adminLoginPage').classList.add('hidden');
        document.getElementById('adminDashboard').classList.remove('hidden');
        initAdmin();
    } else {
        document.getElementById('adminLoginMsg').textContent = 'Username atau kata laluan salah!';
        document.getElementById('adminLoginMsg').className = 'message error';
    }
}

function adminLogout() {
    if (confirm('Adakah anda pasti ingin log keluar dari sistem pentadbir?')) {
        document.getElementById('adminDashboard').classList.add('hidden');
        document.getElementById('landingPage').classList.remove('hidden');
    }
}

// ===== ADMIN SYSTEM CODE =====
function initAdmin() {
    if (teachers.length === 0) {
        teachers = [
            {
                id: "GUR001",
                name: "Ahmad bin Ismail",
                email: "ahmad@sekolah.edu.my",
                phone: "012-345 6789",
                school: "Sekolah Agama Sungai Abong",
                position: "Guru Kanan",
                joinDate: "2023-01-15",
                status: "AKTIF"
            },
            {
                id: "GUR002",
                name: "Siti Nor Aishah",
                email: "siti@sekolah.edu.my",
                phone: "013-456 7890",
                school: "Sekolah Rendah Arab Bersepadu",
                position: "Guru",
                joinDate: "2023-02-20",
                status: "AKTIF"
            },
            {
                id: "GUR003",
                name: "Mohd Ali Hassan",
                email: "ali@sekolah.edu.my",
                phone: "014-567 8901",
                school: "Sekolah Agama Parit Keroma",
                position: "Ketua Panitia",
                joinDate: "2023-03-10",
                status: "AKTIF"
            }
        ];
        localStorage.setItem('teachers', JSON.stringify(teachers));
    }

    if (attendanceRecords.length === 0) {
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        
        attendanceRecords = [
            {
                teacherId: "GUR001",
                date: today,
                clockIn: "07:15",
                clockOut: "16:30",
                status: "HADIR",
                notes: "Hadir tepat waktu"
            },
            {
                teacherId: "GUR002",
                date: today,
                clockIn: "08:05",
                clockOut: "16:45",
                status: "LEWAT",
                notes: "Kesesakan lalu lintas"
            },
            {
                teacherId: "GUR003",
                date: yesterday,
                clockIn: "07:25",
                clockOut: "16:20",
                status: "HADIR",
                notes: "Hadir"
            }
        ];
        localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
    }

    if (notifications.length === 0) {
        notifications = [
            { id: 1, time: "08:05 AM", teacher: "Siti Nor Aishah", type: "⚠️ Lewat", message: "Guru lewat 20 minit - sebab: kesesakan lalu lintas", read: false },
            { id: 2, time: "07:45 AM", teacher: "Mohd Ali Hassan", type: "❌ Tidak Hadir", message: "Permohonan cuti sakit dengan lampiran", read: false }
        ];
        localStorage.setItem('notifications', JSON.stringify(notifications));
    }

    updateDateTime();
    setInterval(updateDateTime, 60000);

    const today = new Date().toISOString().split('T')[0];
    document.getElementById('filterDate').value = today;
    document.getElementById('filterDateFrom').value = today;
    document.getElementById('filterDateTo').value = today;

    loadDashboardData();
    loadTeachersTable();
    loadNotifications();
}

// ===== DATE & TIME =====
function updateDateTime() {
    const now = new Date();
    document.getElementById('currentDate').textContent = 
        now.toLocaleDateString('ms-MY', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    
    document.getElementById('currentTime').textContent = 
        now.toLocaleTimeString('ms-MY', { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
}

// ===== NAVIGATION =====
function showSection(sectionId) {
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    document.getElementById(sectionId + '-section').classList.add('active');
    
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        link.classList.remove('active');
    });
    event.target.classList.add('active');

    teachers = JSON.parse(localStorage.getItem('teachers')) || [];
    attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords')) || [];
    notifications = JSON.parse(localStorage.getItem('notifications')) || [];
    
    if (sectionId === 'dashboard') loadDashboardData();
    if (sectionId === 'teachers') loadTeachersTable();
    if (sectionId === 'attendance') loadAttendanceRecords();
    if (sectionId === 'reports') {
        currentReportData = null;
        document.getElementById('reportTitle').textContent = 'Pilih Jenis Laporan';
        document.getElementById('reportContent').innerHTML = '<p class="text-center">Pilih jenis laporan dari atas untuk dipaparkan</p>';
        document.getElementById('exportReportBtn').style.display = 'none';
    }
    if (sectionId === 'settings') loadSettings();
    if (sectionId === 'notifications') loadAllNotifications();
}

function loadSettings() {
    const savedSchoolTime = localStorage.getItem('schoolTime') || '07:30';
    const savedLateThreshold = localStorage.getItem('lateThreshold') || '15';
    const savedNotificationEmail = localStorage.getItem('notificationEmail') || 'admin@sekolah.edu';
    
    document.getElementById('schoolTime').value = savedSchoolTime;
    document.getElementById('lateThreshold').value = savedLateThreshold;
    document.getElementById('notificationEmail').value = savedNotificationEmail;
}

function saveSettings() {
    const schoolTime = document.getElementById('schoolTime').value;
    const lateThreshold = document.getElementById('lateThreshold').value;
    const notificationEmail = document.getElementById('notificationEmail').value;
    
    localStorage.setItem('schoolTime', schoolTime);
    localStorage.setItem('lateThreshold', lateThreshold);
    localStorage.setItem('notificationEmail', notificationEmail);
    
    showToast('Tetapan berjaya disimpan!', 'success');
}

// ===== DASHBOARD FUNCTIONS =====
function loadDashboardData() {
    const selectedDate = document.getElementById('filterDate').value;
    const selectedSchool = document.getElementById('filterSchool').value;
    
    let filteredTeachers = teachers;
    if (selectedSchool) {
        filteredTeachers = teachers.filter(t => t.school === selectedSchool);
    }
    
    let presentCount = 0;
    let lateCount = 0;
    let absentCount = 0;
    let todayAttendance = [];
    
    filteredTeachers.forEach(teacher => {
        const todayRecord = attendanceRecords.find(record => 
            record.teacherId === teacher.id && record.date === selectedDate
        );
        
        if (todayRecord) {
            if (todayRecord.status === 'HADIR') presentCount++;
            else if (todayRecord.status === 'LEWAT') {
                presentCount++;
                lateCount++;
            }
            
            todayAttendance.push({
                id: teacher.id,
                name: teacher.name,
                school: teacher.school,
                time: todayRecord.clockIn,
                status: todayRecord.status,
                notes: todayRecord.notes
            });
        } else {
            absentCount++;
            todayAttendance.push({
                id: teacher.id,
                name: teacher.name,
                school: teacher.school,
                time: "-",
                status: "TIDAK HADIR",
                notes: "Tiada rekod"
            });
        }
    });
    
    document.getElementById('totalTeachers').textContent = filteredTeachers.length;
    document.getElementById('presentToday').textContent = presentCount;
    document.getElementById('lateToday').textContent = lateCount;
    document.getElementById('absentToday').textContent = absentCount;
    
    const total = filteredTeachers.length;
    const presentPercentage = total > 0 ? Math.round((presentCount / total) * 100) : 0;
    const latePercentage = presentCount > 0 ? Math.round((lateCount / presentCount) * 100) : 0;
    const absentPercentage = total > 0 ? Math.round((absentCount / total) * 100) : 0;
    
    document.getElementById('presentPercentage').textContent = presentPercentage + "%";
    document.getElementById('latePercentage').textContent = latePercentage + "%";
    document.getElementById('absentPercentage').textContent = absentPercentage + "%";
    
    updateAttendanceTable(todayAttendance);
    updateLastUpdateTime();
    loadNotifications();
}

function updateAttendanceTable(data) {
    const tbody = document.getElementById('attendanceTable');
    tbody.innerHTML = '';
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">Tiada data untuk tarikh ini</td>
            </tr>
        `;
        return;
    }
    
    data.forEach(item => {
        const statusClass = `status-${item.status.toLowerCase().replace(' ', '-')}`;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${item.name}</strong></td>
            <td>${item.school}</td>
            <td>${item.time}</td>
            <td><span class="status-badge ${statusClass}">${item.status}</span></td>
            <td><small>${item.notes}</small></td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="viewTeacherDetails('${item.id}')">
                        <i>👁️</i> Lihat
                    </button>
                    ${item.status === 'LEWAT' ? '<button class="btn btn-sm btn-warning" onclick="sendReminder(\'' + item.id + '\')">Peringatan</button>' : ''}
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function loadNotifications() {
    const tableBody = document.getElementById('notificationsTable');
    const allTableBody = document.getElementById('allNotificationsTable');
    const unreadCount = notifications.filter(n => !n.read).length;
    
    document.getElementById('notificationCount').textContent = `${unreadCount} notifikasi belum dibaca`;
    
    // Dashboard notifications
    tableBody.innerHTML = '';
    notifications.forEach(notification => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${notification.time}</td>
            <td>${notification.teacher}</td>
            <td>${notification.type}</td>
            <td>${notification.message}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="viewNotificationDetails(${notification.id})">Urus</button>
                ${!notification.read ? '<button class="btn btn-sm btn-success" onclick="markAsRead(' + notification.id + ')">Tandai Baca</button>' : ''}
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function loadAllNotifications() {
    const allTableBody = document.getElementById('allNotificationsTable');
    allTableBody.innerHTML = '';
    
    notifications.forEach(notification => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${notification.read ? '✅' : '📧'}</td>
            <td>${notification.time}</td>
            <td>${notification.teacher}</td>
            <td>${notification.type}</td>
            <td>${notification.message}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="viewNotificationDetails(${notification.id})">Lihat</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteNotification(${notification.id})">Padam</button>
                </div>
            </td>
        `;
        allTableBody.appendChild(row);
    });
}

function updateLastUpdateTime() {
    const now = new Date();
    document.getElementById('lastUpdate').textContent = 
        `Kemaskini Terakhir: ${now.toLocaleTimeString('ms-MY')}`;
}

function refreshDashboard() {
    teachers = JSON.parse(localStorage.getItem('teachers')) || [];
    attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords')) || [];
    notifications = JSON.parse(localStorage.getItem('notifications')) || [];
    
    loadDashboardData();
    showToast('Dashboard dikemas kini!', 'success');
}

function sendReminder(teacherId) {
    const teacher = teachers.find(t => t.id === teacherId);
    if (teacher) {
        const newNotification = {
            id: notifications.length > 0 ? Math.max(...notifications.map(n => n.id)) + 1 : 1,
            time: new Date().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' }),
            teacher: teacher.name,
            type: "⏰ Peringatan",
            message: "Peringatan lewat dihantar kepada guru",
            read: false
        };
        
        notifications.push(newNotification);
        localStorage.setItem('notifications', JSON.stringify(notifications));
        
        loadNotifications();
        loadAllNotifications();
        showToast(`Peringatan dihantar kepada ${teacher.name}`, 'success');
    }
}

function viewNotificationDetails(notificationId) {
    const notification = notifications.find(n => n.id === notificationId);
    if (notification) {
        document.getElementById('notificationModalContent').innerHTML = `
            <div class="form-group">
                <label>Masa:</label>
                <p><strong>${notification.time}</strong></p>
            </div>
            <div class="form-group">
                <label>Guru:</label>
                <p>${notification.teacher}</p>
            </div>
            <div class="form-group">
                <label>Jenis:</label>
                <p>${notification.type}</p>
            </div>
            <div class="form-group">
                <label>Mesej:</label>
                <p>${notification.message}</p>
            </div>
            <div class="form-group">
                <label>Tindakan:</label>
                <div class="form-buttons">
                    <button class="btn btn-success" onclick="resolveNotification(${notificationId})">Selesaikan</button>
                    <button class="btn btn-primary" onclick="contactTeacher('${notification.teacher}')">Hubungi Guru</button>
                    ${!notification.read ? '<button class="btn btn-warning" onclick="markAsRead(' + notificationId + ')">Tandai Sudah Dibaca</button>' : ''}
                </div>
            </div>
        `;
        document.getElementById('notificationDetailsModal').classList.remove('hidden');
    }
}

function closeNotificationModal() {
    document.getElementById('notificationDetailsModal').classList.add('hidden');
}

function markAsRead(notificationId) {
    const notification = notifications.find(n => n.id === notificationId);
    if (notification) {
        notification.read = true;
        localStorage.setItem('notifications', JSON.stringify(notifications));
        loadNotifications();
        loadAllNotifications();
        showToast('Notifikasi ditandai sebagai sudah dibaca', 'success');
        closeNotificationModal();
    }
}

function markAllNotificationsAsRead() {
    notifications.forEach(notification => {
        notification.read = true;
    });
    localStorage.setItem('notifications', JSON.stringify(notifications));
    loadNotifications();
    loadAllNotifications();
    showToast('Semua notifikasi ditandai sebagai sudah dibaca', 'success');
}

function deleteNotification(notificationId) {
    if (confirm('Adakah anda pasti ingin memadam notifikasi ini?')) {
        const index = notifications.findIndex(n => n.id === notificationId);
        if (index !== -1) {
            notifications.splice(index, 1);
            localStorage.setItem('notifications', JSON.stringify(notifications));
            loadNotifications();
            loadAllNotifications();
            showToast('Notifikasi berjaya dipadam', 'success');
        }
    }
}

function resolveNotification(notificationId) {
    if (confirm('Adakah anda pasti ingin menandai notifikasi ini sebagai selesai?')) {
        const index = notifications.findIndex(n => n.id === notificationId);
        if (index !== -1) {
            notifications.splice(index, 1);
            localStorage.setItem('notifications', JSON.stringify(notifications));
            loadNotifications();
            loadAllNotifications();
            showToast('Notifikasi ditandai sebagai selesai', 'success');
            closeNotificationModal();
        }
    }
}

function contactTeacher(teacherName) {
    alert(`Fungsi menghubungi ${teacherName} akan diaktifkan (email/SMS)`);
}

// ===== TEACHER MANAGEMENT =====
function loadTeachersTable() {
    const tbody = document.getElementById('teachersTable');
    tbody.innerHTML = '';

    teachers.forEach((teacher, index) => {
        const currentMonth = new Date().getMonth() + 1;
        const currentYear = new Date().getFullYear();
        
        const teacherAttendance = attendanceRecords.filter(record => 
            record.teacherId === teacher.id
        );
        
        const monthAttendance = teacherAttendance.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getMonth() + 1 === currentMonth && 
                   recordDate.getFullYear() === currentYear;
        });
        
        const presentCount = monthAttendance.filter(a => 
            a.status === 'HADIR' || a.status === 'LEWAT'
        ).length;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>
                <strong>${teacher.name}</strong><br>
                <small>${teacher.email || 'Email belum diisi'}</small>
            </td>
            <td>${teacher.id}</td>
            <td>${teacher.school}</td>
            <td>${teacher.position || 'Guru'}</td>
            <td><span class="status-badge status-hadir">${teacher.status || 'AKTIF'}</span></td>
            <td>
                <div>${presentCount}/22 hari</div>
                <small>${Math.round((presentCount / 22) * 100)}%</small>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="viewTeacherDetails('${teacher.id}')">
                        <i>👁️</i> Lihat
                    </button>
                    <button class="btn btn-sm btn-warning" onclick="editTeacher('${teacher.id}')">
                        <i>✏️</i> Edit
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteTeacher('${teacher.id}')">
                        <i>🗑️</i> Padam
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function searchTeachers() {
    const searchTerm = document.getElementById('searchTeacher').value.toLowerCase();
    const rows = document.querySelectorAll('#teachersTable tr');
    
    rows.forEach(row => {
        const name = row.querySelector('td:nth-child(2) strong').textContent.toLowerCase();
        const email = row.querySelector('td:nth-child(2) small').textContent.toLowerCase();
        
        if (name.includes(searchTerm) || email.includes(searchTerm)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

function filterTeachersBySchool() {
    const school = document.getElementById('filterSchoolTeachers').value;
    const rows = document.querySelectorAll('#teachersTable tr');
    
    rows.forEach(row => {
        const schoolCell = row.querySelector('td:nth-child(4)').textContent;
        
        if (!school || schoolCell === school) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

function addNewTeacher() {
    document.getElementById('addTeacherModal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('addTeacherModal').classList.add('hidden');
}

function saveNewTeacher() {
    const name = document.getElementById('newTeacherName').value;
    const id = document.getElementById('newTeacherId').value;
    const school = document.getElementById('newTeacherSchool').value;
    const position = document.getElementById('newTeacherPosition').value;
    const email = document.getElementById('newTeacherEmail').value;
    const phone = document.getElementById('newTeacherPhone').value;
    
    if (!name || !id || !school || !email) {
        showToast('Sila isi semua maklumat yang diperlukan', 'error');
        return;
    }
    
    if (teachers.find(t => t.id === id)) {
        showToast('ID Guru sudah wujud', 'error');
        return;
    }
    
    const newTeacher = {
        id: id,
        name: name,
        email: email,
        phone: phone,
        school: school,
        position: position,
        joinDate: new Date().toISOString().split('T')[0],
        status: "AKTIF"
    };
    
    teachers.push(newTeacher);
    localStorage.setItem('teachers', JSON.stringify(teachers));
    
    const newGuruUser = {
        name: name,
        username: id.toLowerCase(),
        email: email,
        school: school,
        pass: "password123",
        pic: "https://cdn-icons-png.flaticon.com/512/149/149071.png"
    };
    
    users.push(newGuruUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    document.getElementById('newTeacherName').value = '';
    document.getElementById('newTeacherId').value = '';
    document.getElementById('newTeacherEmail').value = '';
    document.getElementById('newTeacherPhone').value = '';
    
    closeModal();
    loadTeachersTable();
    loadDashboardData();
    
    showToast(`Guru ${name} berjaya ditambah!`, 'success');
}

function viewTeacherDetails(teacherId) {
    const teacher = teachers.find(t => t.id === teacherId);
    if (!teacher) return;
    
    const teacherRecords = attendanceRecords.filter(r => r.teacherId === teacherId);
    const presentCount = teacherRecords.filter(r => 
        r.status === 'HADIR' || r.status === 'LEWAT'
    ).length;
    
    const recentRecords = teacherRecords.slice(-5).reverse();
    
    let recordsHTML = '';
    recentRecords.forEach(record => {
        const statusClass = `status-${record.status.toLowerCase().replace(' ', '-')}`;
        const dateObj = new Date(record.date);
        const formattedDate = dateObj.toLocaleDateString('ms-MY', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
        
        recordsHTML += `
            <tr>
                <td>${formattedDate}</td>
                <td><span class="status-badge ${statusClass}">${record.status}</span></td>
                <td>${record.clockIn}</td>
                <td><small>${record.notes || '-'}</small></td>
            </tr>
        `;
    });
    
    document.getElementById('teacherModalContent').innerHTML = `
        <div class="form-group">
            <label>Nama:</label>
            <p><strong>${teacher.name}</strong></p>
        </div>
        <div class="form-group">
            <label>ID:</label>
            <p>${teacher.id}</p>
        </div>
        <div class="form-group">
            <label>Emel:</label>
            <p>${teacher.email}</p>
        </div>
        <div class="form-group">
            <label>Sekolah:</label>
            <p>${teacher.school}</p>
        </div>
        <div class="form-group">
            <label>Telefon:</label>
            <p>${teacher.phone}</p>
        </div>
        <div class="form-group">
            <label>Jawatan:</label>
            <p>${teacher.position}</p>
        </div>
        <div class="form-group">
            <label>Status:</label>
            <p><span class="status-badge status-hadir">${teacher.status}</span></p>
        </div>
        <div class="form-group">
            <label>Tarikh Mula:</label>
            <p>${teacher.joinDate}</p>
        </div>
        <div class="form-group">
            <label>Jumlah Kehadiran:</label>
            <p>${presentCount} hari</p>
        </div>
        
        <h4 style="margin-top: 20px; color: var(--primary-color);">Rekod Kehadiran Terkini</h4>
        <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
            <thead>
                <tr>
                    <th style="padding: 8px; background: var(--light-color); text-align: left;">Tarikh</th>
                    <th style="padding: 8px; background: var(--light-color); text-align: left;">Status</th>
                    <th style="padding: 8px; background: var(--light-color); text-align: left;">Masa</th>
                    <th style="padding: 8px; background: var(--light-color); text-align: left;">Catatan</th>
                </tr>
            </thead>
            <tbody>
                ${recordsHTML}
            </tbody>
        </table>
        
        <div class="form-buttons" style="margin-top: 20px;">
            <button class="btn btn-warning" onclick="editTeacher('${teacher.id}')">Edit Maklumat</button>
            <button class="btn btn-primary" onclick="viewAttendanceHistory('${teacher.id}')">Lihat Sejarah Lengkap</button>
        </div>
    `;
    
    document.getElementById('teacherDetailsModal').classList.remove('hidden');
}

function closeTeacherDetailsModal() {
    document.getElementById('teacherDetailsModal').classList.add('hidden');
}

function editTeacher(teacherId) {
    const teacher = teachers.find(t => t.id === teacherId);
    if (teacher) {
        document.getElementById('teacherModalContent').innerHTML = `
            <div class="form-group">
                <label for="editTeacherName">Nama Guru</label>
                <input type="text" id="editTeacherName" value="${teacher.name}" class="guru-input">
            </div>
            <div class="form-group">
                <label for="editTeacherEmail">Emel</label>
                <input type="email" id="editTeacherEmail" value="${teacher.email}" class="guru-input">
            </div>
            <div class="form-group">
                <label for="editTeacherPhone">Telefon</label>
                <input type="tel" id="editTeacherPhone" value="${teacher.phone}" class="guru-input">
            </div>
            <div class="form-group">
                <label for="editTeacherSchool">Sekolah</label>
                <select id="editTeacherSchool" class="guru-select">
                    <option value="Sekolah Agama Sungai Abong" ${teacher.school === 'Sekolah Agama Sungai Abong' ? 'selected' : ''}>Sekolah Agama Sungai Abong</option>
                    <option value="Sekolah Rendah Arab Bersepadu" ${teacher.school === 'Sekolah Rendah Arab Bersepadu' ? 'selected' : ''}>Sekolah Rendah Arab Bersepadu</option>
                    <option value="Sekolah Agama Parit Keroma" ${teacher.school === 'Sekolah Agama Parit Keroma' ? 'selected' : ''}>Sekolah Agama Parit Keroma</option>
                    <option value="Pejabat Pendidikan Islam Daerah Muar" ${teacher.school === 'Pejabat Pendidikan Islam Daerah Muar' ? 'selected' : ''}>Pejabat Pendidikan Islam Daerah Muar</option>
                </select>
            </div>
            <div class="form-group">
                <label for="editTeacherPosition">Jawatan</label>
                <select id="editTeacherPosition" class="guru-select">
                    <option value="Guru" ${teacher.position === 'Guru' ? 'selected' : ''}>Guru</option>
                    <option value="Guru Kanan" ${teacher.position === 'Guru Kanan' ? 'selected' : ''}>Guru Kanan</option>
                    <option value="Ketua Panitia" ${teacher.position === 'Ketua Panitia' ? 'selected' : ''}>Ketua Panitia</option>
                    <option value="Penolong Kanan" ${teacher.position === 'Penolong Kanan' ? 'selected' : ''}>Penolong Kanan</option>
                    <option value="Guru Besar" ${teacher.position === 'Guru Besar' ? 'selected' : ''}>Guru Besar</option>
                </select>
            </div>
            <div class="form-group">
                <label for="editTeacherStatus">Status</label>
                <select id="editTeacherStatus" class="guru-select">
                    <option value="AKTIF" ${teacher.status === 'AKTIF' ? 'selected' : ''}>Aktif</option>
                    <option value="TIDAK AKTIF" ${teacher.status === 'TIDAK AKTIF' ? 'selected' : ''}>Tidak Aktif</option>
                </select>
            </div>
            <div class="form-buttons">
                <button class="btn btn-secondary" onclick="closeTeacherDetailsModal()">Batal</button>
                <button class="btn btn-success" onclick="saveTeacherChanges('${teacherId}')">Simpan Perubahan</button>
            </div>
        `;
        
        document.getElementById('teacherDetailsModal').classList.remove('hidden');
    }
}

function saveTeacherChanges(teacherId) {
    const teacher = teachers.find(t => t.id === teacherId);
    if (teacher) {
        teacher.name = document.getElementById('editTeacherName').value;
        teacher.email = document.getElementById('editTeacherEmail').value;
        teacher.phone = document.getElementById('editTeacherPhone').value;
        teacher.school = document.getElementById('editTeacherSchool').value;
        teacher.position = document.getElementById('editTeacherPosition').value;
        teacher.status = document.getElementById('editTeacherStatus').value;
        
        localStorage.setItem('teachers', JSON.stringify(teachers));
        
        loadTeachersTable();
        closeTeacherDetailsModal();
        showToast('Maklumat guru berjaya dikemas kini', 'success');
    }
}

function deleteTeacher(teacherId) {
    const teacher = teachers.find(t => t.id === teacherId);
    if (!teacher) return;
    
    if (!confirm(`Adakah anda pasti ingin memadam guru ${teacher.name}?`)) {
        return;
    }
    
    teachers = teachers.filter(t => t.id !== teacherId);
    localStorage.setItem('teachers', JSON.stringify(teachers));
    
    attendanceRecords = attendanceRecords.filter(r => r.teacherId !== teacherId);
    localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
    
    users = users.filter(u => u.username !== teacherId.toLowerCase());
    localStorage.setItem('users', JSON.stringify(users));
    
    loadTeachersTable();
    loadDashboardData();
    
    showToast(`Guru ${teacher.name} berjaya dipadam`, 'success');
}

function viewAttendanceHistory(teacherId) {
    const teacher = teachers.find(t => t.id === teacherId);
    if (!teacher) return;
    
    const teacherRecords = attendanceRecords.filter(r => r.teacherId === teacherId)
        .sort((a, b) => b.date.localeCompare(a.date));
    
    let recordsHTML = '';
    teacherRecords.forEach(record => {
        const statusClass = `status-${record.status.toLowerCase().replace(' ', '-')}`;
        const dateObj = new Date(record.date);
        const formattedDate = dateObj.toLocaleDateString('ms-MY', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            weekday: 'short'
        });
        
        recordsHTML += `
            <tr>
                <td>${formattedDate}</td>
                <td><span class="status-badge ${statusClass}">${record.status}</span></td>
                <td>${record.clockIn}</td>
                <td>${record.clockOut || '-'}</td>
                <td><small>${record.notes || '-'}</small></td>
            </tr>
        `;
    });
    
    document.getElementById('teacherModalContent').innerHTML = `
        <h3>Sejarah Kehadiran - ${teacher.name}</h3>
        <div style="max-height: 400px; overflow-y: auto; margin-top: 15px;">
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr>
                        <th style="padding: 10px; background: var(--light-color); text-align: left;">Tarikh</th>
                        <th style="padding: 10px; background: var(--light-color); text-align: left;">Status</th>
                        <th style="padding: 10px; background: var(--light-color); text-align: left;">Masa Masuk</th>
                        <th style="padding: 10px; background: var(--light-color); text-align: left;">Masa Keluar</th>
                        <th style="padding: 10px; background: var(--light-color); text-align: left;">Catatan</th>
                    </tr>
                </thead>
                <tbody>
                    ${recordsHTML}
                </tbody>
            </table>
        </div>
        <div class="form-buttons" style="margin-top: 20px;">
            <button class="btn btn-primary" onclick="closeTeacherDetailsModal()">Tutup</button>
        </div>
    `;
    
    document.getElementById('teacherDetailsModal').classList.remove('hidden');
}

// ===== ATTENDANCE RECORDS =====
function loadAttendanceRecords() {
    const fromDate = document.getElementById('filterDateFrom').value;
    const toDate = document.getElementById('filterDateTo').value;
    const school = document.getElementById('filterAttendanceSchool').value;
    const status = document.getElementById('filterStatus').value;
    
    let filteredRecords = attendanceRecords;
    
    if (fromDate && toDate) {
        filteredRecords = filteredRecords.filter(record => 
            record.date >= fromDate && record.date <= toDate
        );
    }
    
    if (school) {
        const schoolTeachers = teachers.filter(t => t.school === school);
        const teacherIds = schoolTeachers.map(t => t.id);
        filteredRecords = filteredRecords.filter(record => 
            teacherIds.includes(record.teacherId)
        );
    }
    
    if (status) {
        filteredRecords = filteredRecords.filter(record => record.status === status);
    }
    
    filteredRecords.sort((a, b) => b.date.localeCompare(a.date));
    
    updateAttendanceRecordsTable(filteredRecords);
}

function updateAttendanceRecordsTable(records) {
    const tbody = document.getElementById('attendanceRecordsTable');
    tbody.innerHTML = '';
    
    if (records.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">Tiada rekod ditemui</td>
            </tr>
        `;
        return;
    }
    
    records.forEach(record => {
        const teacher = teachers.find(t => t.id === record.teacherId);
        if (!teacher) return;
        
        const statusClass = `status-${record.status.toLowerCase().replace(' ', '-')}`;
        const dateObj = new Date(record.date);
        const formattedDate = dateObj.toLocaleDateString('ms-MY', {
            weekday: 'short',
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formattedDate}</td>
            <td><strong>${teacher.name}</strong></td>
            <td>${teacher.school}</td>
            <td>${record.clockIn}</td>
            <td>${record.clockOut || '-'}</td>
            <td><span class="status-badge ${statusClass}">${record.status}</span></td>
            <td><small>${record.notes || '-'}</small></td>
        `;
        tbody.appendChild(row);
    });
}

function printAttendance() {
    window.print();
}

// ===== REPORTS =====
function generateDailyReport() {
    const today = new Date().toISOString().split('T')[0];
    const todayRecords = attendanceRecords.filter(r => r.date === today);
    
    let reportHTML = `
        <h3>📅 Laporan Kehadiran Harian</h3>
        <p><strong>Tarikh:</strong> ${new Date().toLocaleDateString('ms-MY')}</p>
        <p><strong>Jumlah Guru:</strong> ${teachers.length} orang</p>
        <hr>
        
        <table>
            <thead>
                <tr>
                    <th>Nama Guru</th>
                    <th>Sekolah</th>
                    <th>Masa Masuk</th>
                    <th>Masa Keluar</th>
                    <th>Status</th>
                    <th>Catatan</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    teachers.forEach(teacher => {
        const record = todayRecords.find(r => r.teacherId === teacher.id);
        const statusClass = record ? `status-${record.status.toLowerCase().replace(' ', '-')}` : 'status-tidak-hadir';
        const statusText = record ? record.status : 'TIDAK HADIR';
        const timeIn = record ? record.clockIn : '-';
        const timeOut = record ? (record.clockOut || '-') : '-';
        const notes = record ? record.notes : 'Tiada rekod';
        
        reportHTML += `
            <tr>
                <td>${teacher.name}</td>
                <td>${teacher.school}</td>
                <td>${timeIn}</td>
                <td>${timeOut}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td><small>${notes}</small></td>
            </tr>
        `;
    });
    
    reportHTML += `
            </tbody>
        </table>
    `;
    
    reportHTML += getAttendanceChartHTML();

    document.getElementById('reportTitle').textContent = 'Laporan Kehadiran Harian';
    document.getElementById('reportContent').innerHTML = reportHTML;
    document.getElementById('exportReportBtn').style.display = 'block';
    
    currentReportData = {
        title: 'Laporan Kehadiran Harian',
        data: teachers.map(teacher => {
            const record = todayRecords.find(r => r.teacherId === teacher.id);
            return {
                'Nama Guru': teacher.name,
                'Sekolah': teacher.school,
                'Masa Masuk': record ? record.clockIn : '-',
                'Masa Keluar': record ? (record.clockOut || '-') : '-',
                'Status': record ? record.status : 'TIDAK HADIR',
                'Catatan': record ? record.notes : 'Tiada rekod'
            };
        })
    };
}

function generateMonthlyReport() {
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    const monthNames = [
        'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
        'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'
    ];
    
    let reportHTML = `
        <h3>📆 Laporan Kehadiran Bulanan</h3>
        <p><strong>Bulan:</strong> ${monthNames[currentMonth - 1]} ${currentYear}</p>
        <hr>
        
        <table>
            <thead>
                <tr>
                    <th>Nama Guru</th>
                    <th>Sekolah</th>
                    <th>Jumlah Hadir</th>
                    <th>Jumlah Lewat</th>
                    <th>Jumlah Cuti</th>
                    <th>Peratus Kehadiran</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    const reportData = [];
    
    teachers.forEach(teacher => {
        const monthRecords = attendanceRecords.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getMonth() + 1 === currentMonth && 
                   recordDate.getFullYear() === currentYear &&
                   record.teacherId === teacher.id;
        });
        
        const presentCount = monthRecords.filter(r => r.status === 'HADIR').length;
        const lateCount = monthRecords.filter(r => r.status === 'LEWAT').length;
        const absentCount = 22 - (presentCount + lateCount);
        const attendanceRate = Math.round((presentCount / 22) * 100);
        
        reportHTML += `
            <tr>
                <td>${teacher.name}</td>
                <td>${teacher.school}</td>
                <td>${presentCount}</td>
                <td>${lateCount}</td>
                <td>${absentCount > 0 ? absentCount : 0}</td>
                <td><strong>${attendanceRate}%</strong></td>
            </tr>
        `;
        
        reportData.push({
            'Nama Guru': teacher.name,
            'Sekolah': teacher.school,
            'Hadir': presentCount,
            'Lewat': lateCount,
            'Cuti': absentCount > 0 ? absentCount : 0,
            'Peratus Kehadiran': `${attendanceRate}%`
        });
    });
    
    reportHTML += `
            </tbody>
        </table>
    `;
    
    document.getElementById('reportTitle').textContent = `Laporan Bulanan ${monthNames[currentMonth - 1]} ${currentYear}`;
    document.getElementById('reportContent').innerHTML = reportHTML;
    document.getElementById('exportReportBtn').style.display = 'block';
    
    currentReportData = {
        title: `Laporan Kehadiran Bulanan ${monthNames[currentMonth - 1]} ${currentYear}`,
        data: reportData
    };
}

function generateSchoolReport() {
    const schools = {};
    
    teachers.forEach(teacher => {
        if (!schools[teacher.school]) {
            schools[teacher.school] = {
                teachers: [],
                totalPresent: 0,
                totalLate: 0,
                totalRecords: 0
            };
        }
        schools[teacher.school].teachers.push(teacher);
    });
    
    Object.keys(schools).forEach(school => {
        const schoolTeachers = schools[school].teachers;
        
        schoolTeachers.forEach(teacher => {
            const teacherRecords = attendanceRecords.filter(r => r.teacherId === teacher.id);
            schools[school].totalRecords += teacherRecords.length;
            schools[school].totalPresent += teacherRecords.filter(r => r.status === 'HADIR').length;
            schools[school].totalLate += teacherRecords.filter(r => r.status === 'LEWAT').length;
        });
    });
    
    let reportHTML = `
        <h3>🏫 Laporan Mengikut Sekolah</h3>
        <p><strong>Tarikh:</strong> ${new Date().toLocaleDateString('ms-MY')}</p>
        <hr>
        
        <div class="stats-grid">
    `;
    
    const reportData = [];
    
    Object.entries(schools).forEach(([school, data]) => {
        const attendanceRate = data.totalRecords > 0 ? 
            Math.round((data.totalPresent / data.totalRecords) * 100) : 0;
        const lateRate = data.totalPresent > 0 ? 
            Math.round((data.totalLate / data.totalPresent) * 100) : 0;
        
        reportHTML += `
            <div class="stat-card">
                <div class="stat-icon">🏫</div>
                <div class="stat-info">
                    <h3>${school}</h3>
                    <div class="stat-number">${attendanceRate}%</div>
                    <div class="stat-percentage">Kehadiran</div>
                    <p>Guru: ${data.teachers.length} orang</p>
                    <p>Lewat: ${lateRate}%</p>
                </div>
            </div>
        `;
        
        reportData.push({
            'Sekolah': school,
            'Bilangan Guru': data.teachers.length,
            'Jumlah Rekod': data.totalRecords,
            'Jumlah Hadir': data.totalPresent,
            'Jumlah Lewat': data.totalLate,
            'Peratus Kehadiran': `${attendanceRate}%`,
            'Peratus Lewat': `${lateRate}%`
        });
    });
    
    reportHTML += `
        </div>
    `;
    
    document.getElementById('reportTitle').textContent = 'Laporan Mengikut Sekolah';
    document.getElementById('reportContent').innerHTML = reportHTML;
    document.getElementById('exportReportBtn').style.display = 'block';
    
    currentReportData = {
        title: 'Laporan Mengikut Sekolah',
        data: reportData
    };
}

function generateTeacherReport() {
    let reportHTML = `
        <h3>👤 Laporan Individu Guru</h3>
        <p>Pilih guru untuk lihat laporan terperinci</p>
        <hr>
        
        <div class="filter-box">
            <div class="filter-group">
                <div class="filter-item">
                    <label>Pilih Guru</label>
                    <select id="selectTeacher" onchange="showIndividualReport()">
                        <option value="">-- Pilih Guru --</option>
                        ${teachers.map(t => `<option value="${t.id}">${t.name} - ${t.school}</option>`).join('')}
                    </select>
                </div>
            </div>
        </div>
        
        <div id="individualReportContent">
            <p class="text-center">Pilih guru dari senarai di atas</p>
        </div>
    `;
    
    document.getElementById('reportTitle').textContent = 'Laporan Individu Guru';
    document.getElementById('reportContent').innerHTML = reportHTML;
    document.getElementById('exportReportBtn').style.display = 'none';
}

function showIndividualReport() {
    const teacherId = document.getElementById('selectTeacher').value;
    if (!teacherId) return;
    
    const teacher = teachers.find(t => t.id === teacherId);
    if (!teacher) return;
    
    const teacherRecords = attendanceRecords.filter(r => r.teacherId === teacherId);
    const presentCount = teacherRecords.filter(r => r.status === 'HADIR').length;
    const lateCount = teacherRecords.filter(r => r.status === 'LEWAT').length;
    const totalRecords = teacherRecords.length;
    const attendanceRate = totalRecords > 0 ? Math.round((presentCount / totalRecords) * 100) : 0;
    
    let reportHTML = `
        <h4>📊 Laporan Prestasi: ${teacher.name}</h4>
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon">📅</div>
                <div class="stat-info">
                    <h3>Jumlah Rekod</h3>
                    <div class="stat-number">${totalRecords}</div>
                    <p>Hari</p>
                </div>
            </div>
            
            <div class="stat-card stat-hadir">
                <div class="stat-icon">✅</div>
                <div class="stat-info">
                    <h3>Hadir</h3>
                    <div class="stat-number">${presentCount}</div>
                    <div class="stat-percentage">${attendanceRate}%</div>
                </div>
            </div>
            
            <div class="stat-card stat-lewat">
                <div class="stat-icon">⏰</div>
                <div class="stat-info">
                    <h3>Lewat</h3>
                    <div class="stat-number">${lateCount}</div>
                    <div class="stat-percentage">${presentCount > 0 ? Math.round((lateCount / presentCount) * 100) : 0}%</div>
                </div>
            </div>
        </div>
        
        <h5>📋 Sejarah Kehadiran Terkini</h5>
        <table>
            <thead>
                <tr>
                    <th>Tarikh</th>
                    <th>Masa Masuk</th>
                    <th>Status</th>
                    <th>Catatan</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    const recentRecords = teacherRecords.slice(-10).reverse();
    
    recentRecords.forEach(record => {
        const statusClass = `status-${record.status.toLowerCase().replace(' ', '-')}`;
        const dateObj = new Date(record.date);
        const formattedDate = dateObj.toLocaleDateString('ms-MY', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
        
        reportHTML += `
            <tr>
                <td>${formattedDate}</td>
                <td>${record.clockIn}</td>
                <td><span class="status-badge ${statusClass}">${record.status}</span></td>
                <td><small>${record.notes || '-'}</small></td>
            </tr>
        `;
    });
    
    reportHTML += `
            </tbody>
        </table>
    `;
    
    document.getElementById('individualReportContent').innerHTML = reportHTML;
    
    const exportData = teacherRecords.map(record => ({
        'Tarikh': record.date,
        'Masa Masuk': record.clockIn,
        'Masa Keluar': record.clockOut || '-',
        'Status': record.status,
        'Catatan': record.notes || '-'
    }));
    
    currentReportData = {
        title: `Laporan Individu - ${teacher.name}`,
        data: exportData
    };
    document.getElementById('exportReportBtn').style.display = 'block';
}

function getAttendanceChartHTML() {
    const today = new Date().toISOString().split('T')[0];
    const todayRecords = attendanceRecords.filter(r => r.date === today);
    
    const presentCount = todayRecords.filter(r => r.status === 'HADIR').length;
    const lateCount = todayRecords.filter(r => r.status === 'LEWAT').length;
    const absentCount = teachers.length - (presentCount + lateCount);
    
    return `
        <div class="chart-container">
            <h4 style="color: var(--primary-color); margin-bottom: 15px;">📊 Statistik Kehadiran Hari Ini</h4>
            <div style="display: flex; justify-content: space-around; align-items: flex-end; height: 200px;">
                <div style="text-align: center;">
                    <div style="height: ${(presentCount/teachers.length)*150}px; background: var(--success-color); width: 40px; margin: 0 auto;"></div>
                    <div>Hadir<br>${presentCount}</div>
                </div>
                <div style="text-align: center;">
                    <div style="height: ${(lateCount/teachers.length)*150}px; background: var(--warning-color); width: 40px; margin: 0 auto;"></div>
                    <div>Lewat<br>${lateCount}</div>
                </div>
                <div style="text-align: center;">
                    <div style="height: ${(absentCount/teachers.length)*150}px; background: var(--danger-color); width: 40px; margin: 0 auto;"></div>
                    <div>Tidak Hadir<br>${absentCount}</div>
                </div>
            </div>
        </div>
    `;
}

// ===== EXPORT FUNCTIONS =====
function exportDailyReport() {
    const today = new Date().toISOString().split('T')[0];
    const todayRecords = attendanceRecords.filter(r => r.date === today);
    
    const excelData = [];
    
    excelData.push(['LAPORAN KEHADIRAN HARIAN - WAQT AL-MADRASAH']);
    excelData.push([`Tarikh: ${new Date().toLocaleDateString('ms-MY')}`]);
    excelData.push([`Dihasilkan pada: ${new Date().toLocaleString('ms-MY')}`]);
    excelData.push([]);
    
    excelData.push(['STATISTIK HARIAN']);
    excelData.push(['Jumlah Guru', teachers.length]);
    
    const presentCount = todayRecords.filter(r => r.status === 'HADIR').length;
    const lateCount = todayRecords.filter(r => r.status === 'LEWAT').length;
    const absentCount = teachers.length - (presentCount + lateCount);
    
    excelData.push(['Hadir', presentCount]);
    excelData.push(['Lewat', lateCount]);
    excelData.push(['Tidak Hadir', absentCount]);
    excelData.push(['Peratus Kehadiran', `${Math.round(((presentCount + lateCount) / teachers.length) * 100)}%`]);
    excelData.push([]);
    
    excelData.push(['REKOD KEHADIRAN HARIAN']);
    excelData.push(['Nama Guru', 'Sekolah', 'Masa Masuk', 'Masa Keluar', 'Status', 'Catatan']);
    
    teachers.forEach(teacher => {
        const record = todayRecords.find(r => r.teacherId === teacher.id);
        excelData.push([
            teacher.name,
            teacher.school,
            record ? record.clockIn : '-',
            record ? (record.clockOut || '-') : '-',
            record ? record.status : 'TIDAK HADIR',
            record ? record.notes : 'Tiada rekod'
        ]);
    });
    
    exportToExcel(excelData, 'Laporan_Harian');
}

function exportMonthlyReport() {
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    const monthNames = [
        'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
        'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'
    ];
    
    const excelData = [];
    
    excelData.push(['LAPORAN KEHADIRAN BULANAN - WAQT AL-MADRASAH']);
    excelData.push([`Bulan: ${monthNames[currentMonth - 1]} ${currentYear}`]);
    excelData.push([`Dihasilkan pada: ${new Date().toLocaleString('ms-MY')}`]);
    excelData.push([]);
    
    excelData.push(['LAPORAN SETIAP GURU']);
    excelData.push(['Nama Guru', 'Sekolah', 'Jawatan', 'Hadir', 'Lewat', 'Cuti', 'Peratus Kehadiran']);
    
    teachers.forEach(teacher => {
        const monthRecords = attendanceRecords.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getMonth() + 1 === currentMonth && 
                   recordDate.getFullYear() === currentYear &&
                   record.teacherId === teacher.id;
        });
        
        const presentCount = monthRecords.filter(r => r.status === 'HADIR').length;
        const lateCount = monthRecords.filter(r => r.status === 'LEWAT').length;
        const absentCount = 22 - (presentCount + lateCount);
        const attendanceRate = Math.round((presentCount / 22) * 100);
        
        excelData.push([
            teacher.name,
            teacher.school,
            teacher.position,
            presentCount,
            lateCount,
            absentCount > 0 ? absentCount : 0,
            `${attendanceRate}%`
        ]);
    });
    
    exportToExcel(excelData, 'Laporan_Bulanan');
}

function exportTeacherList() {
    const excelData = [];
    
    excelData.push(['SENARAI GURU - WAQT AL-MADRASAH']);
    excelData.push([`Dihasilkan pada: ${new Date().toLocaleString('ms-MY')}`]);
    excelData.push([]);
    
    excelData.push(['ID Guru', 'Nama Guru', 'Sekolah', 'Jawatan', 'Email', 'Telefon', 'Tarikh Mula', 'Status']);
    
    teachers.forEach(teacher => {
        excelData.push([
            teacher.id,
            teacher.name,
            teacher.school,
            teacher.position,
            teacher.email,
            teacher.phone,
            teacher.joinDate,
            teacher.status
        ]);
    });
    
    exportToExcel(excelData, 'Senarai_Guru');
}

function exportAttendanceReport() {
    const excelData = [];
    
    excelData.push(['REKOD KEHADIRAN TERPERINCI - WAQT AL-MADRASAH']);
    excelData.push([`Dihasilkan pada: ${new Date().toLocaleString('ms-MY')}`]);
    excelData.push([]);
    
    excelData.push(['Tarikh', 'Nama Guru', 'Sekolah', 'Masa Masuk', 'Masa Keluar', 'Status', 'Catatan']);
    
    const sortedRecords = [...attendanceRecords].sort((a, b) => b.date.localeCompare(a.date));
    
    sortedRecords.forEach(record => {
        const teacher = teachers.find(t => t.id === record.teacherId);
        if (teacher) {
            excelData.push([
                record.date,
                teacher.name,
                teacher.school,
                record.clockIn,
                record.clockOut || '-',
                record.status,
                record.notes || '-'
            ]);
        }
    });
    
    exportToExcel(excelData, 'Rekod_Kehadiran_Terperinci');
}

function exportCurrentReport() {
    if (!currentReportData) {
        showToast('Tiada laporan untuk dieksport', 'error');
        return;
    }
    
    const excelData = [];
    
    excelData.push([currentReportData.title.toUpperCase()]);
    excelData.push([`Dihasilkan pada: ${new Date().toLocaleString('ms-MY')}`]);
    excelData.push([]);
    
    if (currentReportData.data.length > 0) {
        const headers = Object.keys(currentReportData.data[0]);
        excelData.push(headers);
        
        currentReportData.data.forEach(item => {
            const row = headers.map(header => item[header]);
            excelData.push(row);
        });
    }
    
    const fileName = currentReportData.title.replace(/ /g, '_') + '.xlsx';
    exportToExcel(excelData, fileName.replace('.xlsx', ''));
}

function exportCompleteReport() {
    const excelData = [];
    
    excelData.push(['LAPORAN LENGKAP SISTEM KEHADIRAN - WAQT AL-MADRASAH']);
    excelData.push([`Dihasilkan pada: ${new Date().toLocaleString('ms-MY')}`]);
    excelData.push([]);
    
    excelData.push(['=== SENARAI GURU ===']);
    excelData.push(['ID', 'Nama', 'Sekolah', 'Jawatan', 'Email', 'Status']);
    teachers.forEach(teacher => {
        excelData.push([
            teacher.id,
            teacher.name,
            teacher.school,
            teacher.position,
            teacher.email,
            teacher.status
        ]);
    });
    
    excelData.push([]);
    excelData.push([]);
    
    excelData.push(['=== RINGKASAN KEHADIRAN ===']);
    excelData.push(['Sekolah', 'Jumlah Guru', 'Hadir (30 Hari)', 'Lewat', 'Peratus Kehadiran']);
    
    const schools = {};
    teachers.forEach(teacher => {
        if (!schools[teacher.school]) {
            schools[teacher.school] = {
                count: 0,
                present: 0,
                late: 0
            };
        }
        schools[teacher.school].count++;
    });
    
    Object.keys(schools).forEach(school => {
        const schoolTeachers = teachers.filter(t => t.school === school);
        
        schoolTeachers.forEach(teacher => {
            const teacherRecords = attendanceRecords.filter(r => 
                r.teacherId === teacher.id
            ).slice(-30);
            
            schools[school].present += teacherRecords.filter(r => r.status === 'HADIR').length;
            schools[school].late += teacherRecords.filter(r => r.status === 'LEWAT').length;
        });
    });
    
    Object.entries(schools).forEach(([school, data]) => {
        const totalDays = data.count * 30;
        const attendanceRate = totalDays > 0 ? 
            Math.round((data.present / totalDays) * 100) : 0;
        
        excelData.push([
            school,
            data.count,
            data.present,
            data.late,
            `${attendanceRate}%`
        ]);
    });
    
    exportToExcel(excelData, 'Laporan_Lengkap');
}

function exportToExcel(data, fileName) {
    try {
        const ws = XLSX.utils.aoa_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Laporan");
        
        const max_width = data.reduce((w, r) => Math.max(w, r.length), 10);
        ws['!cols'] = Array.from({length: max_width}, () => ({width: 20}));
        
        XLSX.writeFile(wb, `${fileName}_${new Date().toISOString().split('T')[0]}.xlsx`);
        showToast(`Laporan berjaya dieksport: ${fileName}.xlsx`, 'success');
    } catch (error) {
        showToast('Gagal mengeksport: ' + error.message, 'error');
    }
}

// ===== GURU SYSTEM CODE =====
function initGuru() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showAttendancePage();
    }
}

function showForgotPassword() {
    hideAllPages();
    document.getElementById('forgotPasswordPage').classList.remove('hidden');
    clearMessages();
    document.getElementById('navbar').classList.add('hidden');
    document.getElementById('guruPagesContainer').classList.add('centered-page-wrapper');
}

function showResetPassword() {
    hideAllPages();
    document.getElementById('resetPasswordPage').classList.remove('hidden');
    clearMessages();
    document.getElementById('navbar').classList.add('hidden');
    document.getElementById('guruPagesContainer').classList.add('centered-page-wrapper');
    
    startResetTimer();
}

function showRegister() {
    hideAllPages();
    document.getElementById('registerPage').classList.remove('hidden');
    clearMessages();
    document.getElementById('navbar').classList.add('hidden');
    document.getElementById('guruPagesContainer').classList.add('centered-page-wrapper');
}

function showLogin() {
    hideAllPages();
    document.getElementById('loginPage').classList.remove('hidden');
    clearMessages();
    document.getElementById('navbar').classList.add('hidden');
    document.getElementById('guruPagesContainer').classList.add('centered-page-wrapper');
}

function showChangePassword() {
    hideAllPages();
    document.getElementById('changePasswordPage').classList.remove('hidden');
    clearMessages();
    document.getElementById('navbar').classList.add('hidden');
    document.getElementById('guruPagesContainer').classList.add('centered-page-wrapper');
}

function hideAllPages() {
    const pages = ['loginPage', 'registerPage', 'forgotPasswordPage', 'resetPasswordPage', 
                  'attendancePage', 'absentForm', 'accountPage', 'historyPage', 'changePasswordPage'];
    pages.forEach(page => {
        document.getElementById(page).classList.add('hidden');
    });
}

function showGuruMessage(elementId, message, type = 'info') {
    showToast(message, type);

    const element = document.getElementById(elementId);
    if(element) {
        element.textContent = message;
        element.className = `message ${type}`;
    }
}

function checkPasswordStrength(password, elementId = 'passwordStrength') {
    const strengthBar = document.getElementById(elementId);
    if (!password) {
        strengthBar.className = 'password-strength';
        return;
    }
    
    let strength = 0;
    if (password.length >= 6) strength += 1;
    if (password.match(/[a-z]+/)) strength += 1;
    if (password.match(/[A-Z]+/)) strength += 1;
    if (password.match(/[0-9]+/)) strength += 1;
    if (password.match(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/)) strength += 1;
    
    if (strength < 2) {
        strengthBar.className = 'password-strength weak';
    } else if (strength < 4) {
        strengthBar.className = 'password-strength medium';
    } else {
        strengthBar.className = 'password-strength strong';
    }
}

function changePassword() {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPasswordAccount').value;
    const confirmPassword = document.getElementById('confirmNewPasswordAccount').value;
    
    if (!currentPassword || !newPassword || !confirmPassword) {
        return showGuruMessage('changePasswordMsg', 'Sila isi semua maklumat', 'error');
    }
    
    if (currentUser.pass !== currentPassword) {
        return showGuruMessage('changePasswordMsg', 'Kata laluan semasa tidak betul', 'error');
    }
    
    if (newPassword !== confirmPassword) {
        return showGuruMessage('changePasswordMsg', 'Kata laluan baru tidak sepadan', 'error');
    }
    
    if (newPassword.length < 6) {
        return showGuruMessage('changePasswordMsg', 'Kata laluan mesti sekurang-kurangnya 6 aksara', 'error');
    }
    
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    if (userIndex !== -1) {
        users[userIndex].pass = newPassword;
        localStorage.setItem('users', JSON.stringify(users));
        
        currentUser.pass = newPassword;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        showGuruMessage('changePasswordMsg', 'Kata laluan berjaya ditukar', 'success');
        
        document.getElementById('currentPassword').value = '';
        document.getElementById('newPasswordAccount').value = '';
        document.getElementById('confirmNewPasswordAccount').value = '';
        
        setTimeout(() => {
            showAttendancePage();
        }, 2000);
    }
}

// === FUNGSI JANA KOD RANDOM ===
function generateResetCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// === FUNGSI HANTAR KOD ===
function sendResetCode() {
    const username = document.getElementById('forgotUsername').value;
    
    if (!username) {
        return showGuruMessage('forgotMsg', 'Sila masukkan username anda.', 'error');
    }
    
    const user = users.find(u => u.username === username);
    if (!user) {
        return showGuruMessage('forgotMsg', 'Username ini tidak didaftarkan dalam sistem.', 'error');
    }
    
    const resetCode = generateResetCode();
    
    resetCodes[username] = {
        code: resetCode,
        email: user.email || '',
        expires: Date.now() + (15 * 60 * 1000)
    };
    
    localStorage.setItem('resetCodes', JSON.stringify(resetCodes));
    
    showGuruMessage('forgotMsg', `Kod reset telah dijana. (Untuk demo: Kod anda adalah ${resetCode})`, 'success');
    
    setTimeout(() => {
        showResetPassword();
    }, 2000);
}

// === FUNGSI SET SEMULA KATA LALUAN ===
function resetPassword() {
    const username = document.getElementById('forgotUsername').value;
    const code = document.getElementById('resetCode').value;
    const newPass = document.getElementById('newPassword').value;
    const confirmPass = document.getElementById('confirmNewPassword').value;
    
    if (!username || !code || !newPass || !confirmPass) {
        return showGuruMessage('resetMsg', 'Sila isi semua maklumat.', 'error');
    }
    
    if (newPass !== confirmPass) {
        return showGuruMessage('resetMsg', 'Kata laluan baru tidak sepadan.', 'error');
    }
    
    if (newPass.length < 6) {
        return showGuruMessage('resetMsg', 'Kata laluan mestilah sekurang-kurangnya 6 aksara.', 'error');
    }
    
    const resetInfo = resetCodes[username];
    
    if (!resetInfo) {
        return showGuruMessage('resetMsg', 'Tiada permohonan reset kod untuk username ini.', 'error');
    }
    
    if (resetInfo.code !== code) {
        return showGuruMessage('resetMsg', 'Kod reset salah.', 'error');
    }
    
    if (Date.now() > resetInfo.expires) {
        return showGuruMessage('resetMsg', 'Kod reset telah tamat tempoh (15 minit).', 'error');
    }
    
    const userIndex = users.findIndex(u => u.username === username);
    if (userIndex !== -1) {
        users[userIndex].pass = newPass;
        localStorage.setItem('users', JSON.stringify(users));
        
        delete resetCodes[username];
        localStorage.setItem('resetCodes', JSON.stringify(resetCodes));
        
        if (resetTimerInterval) {
            clearInterval(resetTimerInterval);
        }
        
        if (currentUser && currentUser.username === username) {
            currentUser.pass = newPass;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
        
        showGuruMessage('resetMsg', 'Kata laluan berjaya ditetapkan semula! Sila log masuk.', 'success');
        
        document.getElementById('resetCode').value = '';
        document.getElementById('newPassword').value = '';
        document.getElementById('confirmNewPassword').value = '';
        
        setTimeout(() => {
            showLogin();
        }, 3000);
    }
}

function startResetTimer() {
    const timeElement = document.getElementById('timeRemaining');
    const timerElement = document.getElementById('resetTimer');
    
    let timeLeft = 15 * 60;
    
    if (resetTimerInterval) {
        clearInterval(resetTimerInterval);
    }
    
    resetTimerInterval = setInterval(() => {
        timeLeft--;
        
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        
        timeElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        if (timeLeft <= 60) {
            timerElement.classList.add('warning');
        }
        
        if (timeLeft <= 0) {
            clearInterval(resetTimerInterval);
            showGuruMessage('resetMsg', 'Kod reset telah tamat tempoh. Sila minta kod baru.', 'error');
        }
    }, 1000);
}

function register() {
    const name = document.getElementById('registerName').value;
    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const school = document.getElementById('registerSchool').value;
    const pass = document.getElementById('registerPassword').value;
    const confirm = document.getElementById('registerConfirm').value;
    
    if (!name || !username || !email || !school || !pass || !confirm) {
        return showGuruMessage('registerMsg', 'Sila isi semua maklumat.', 'error');
    }
    
    if (pass !== confirm) {
        return showGuruMessage('registerMsg', 'Kata laluan tidak sepadan.', 'error');
    }
    
    if (pass.length < 6) {
        return showGuruMessage('registerMsg', 'Kata laluan mesti sekurang-kurangnya 6 aksara.', 'error');
    }
    
    if (users.find(u => u.username === username)) {
        return showGuruMessage('registerMsg', 'Username ini sudah digunakan. Sila pilih username lain.', 'error');
    }

    if (users.find(u => u.email === email)) {
        return showGuruMessage('registerMsg', 'Email ini sudah didaftarkan.', 'error');
    }

    const newUser = { 
        name, 
        username,
        email,
        school, 
        pass, 
        pic: "https://cdn-icons-png.flaticon.com/512/149/149071.png" 
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    let teachers = JSON.parse(localStorage.getItem('teachers')) || [];
    
    const autoId = "GUR" + Math.floor(1000 + Math.random() * 9000);
    
    let isUnique = false;
    while(!isUnique) {
        if (!teachers.find(t => t.id === autoId)) {
            isUnique = true;
        }
    }

    const newTeacherEntry = {
        id: autoId,
        name: name,
        school: school,
        position: "Guru",
        email: email,
        phone: "-",
        status: "AKTIF",
        joinDate: new Date().toISOString().split('T')[0]
    };

    teachers.push(newTeacherEntry);
    localStorage.setItem('teachers', JSON.stringify(teachers));
    
    showGuruMessage('registerMsg', `Pendaftaran berjaya! ID Guru anda: ${autoId}. Sila log masuk.`, 'success');
    
    setTimeout(() => {
        showLogin();
    }, 3000);
}

function guruLogin() {
    const username = document.getElementById('loginUsername').value;
    const pass = document.getElementById('loginPassword').value;
    
    const user = users.find(u => u.username === username && u.pass === pass);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showAttendancePage();
    } else {
        showGuruMessage('loginMsg', 'Username atau kata laluan salah.', 'error');
    }
}

function showAttendancePage() {
    document.getElementById('guruPagesContainer').classList.remove('centered-page-wrapper');
    
    hideAllPages();
    document.getElementById('attendancePage').classList.remove('hidden');
    document.getElementById('navbar').classList.remove('hidden');
    
    document.getElementById('userName').innerText = currentUser.name;
    document.getElementById('profilePicSmall').src = currentUser.pic;
    document.getElementById('welcomeText').innerHTML = 
        `Selamat datang, <strong>${currentUser.name}</strong><br>
         <small>Username: @${currentUser.username} | Sekolah: ${currentUser.school}</small>`;
    
    const schoolInfo = schoolCoordinates[currentUser.school];
    document.getElementById('schoolName').innerText = currentUser.school;
    document.getElementById('schoolLocation').innerText = schoolInfo ? schoolInfo.address : "Lokasi tidak diketahui";
    
    getLocation();
    
    clearMessages();
}

function getLocation() {
    const statusElement = document.getElementById('locationStatus');
    const coordinatesElement = document.getElementById('userCoordinates');
    const distanceElement = document.getElementById('distanceFromSchool');
    
    statusElement.textContent = "Mendapatkan lokasi...";
    statusElement.className = "location-status checking";
    coordinatesElement.textContent = "Mendapatkan lokasi...";
    distanceElement.textContent = "Mengira...";
    
    if (!navigator.geolocation) {
        statusElement.textContent = "Geolokasi tidak disokong";
        statusElement.className = "location-status not-verified";
        coordinatesElement.textContent = "Tidak tersedia";
        distanceElement.textContent = "Tidak dapat dikira";
        return;
    }
    
    navigator.geolocation.getCurrentPosition(
        function(position) {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            
            userLocation = { lat, lng };
            coordinatesElement.textContent = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
            
            verifyLocation(lat, lng);
        },
        function(error) {
            console.error("Error getting location:", error);
            statusElement.textContent = "Gagal mendapatkan lokasi";
            statusElement.className = "location-status not-verified";
            coordinatesElement.textContent = "Gagal mendapatkan lokasi";
            distanceElement.textContent = "Tidak dapat dikira";
            
            let errorMessage = "Gagal mendapatkan lokasi: ";
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage += "Akses lokasi ditolak. Sila benarkan akses lokasi dalam tetapan pelayar anda.";
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage += "Maklumat lokasi tidak tersedia.";
                    break;
                case error.TIMEOUT:
                    errorMessage += "Permintaan lokasi tamat masa.";
                    break;
                default:
                    errorMessage += "Ralat tidak diketahui.";
                    break;
            }
            
            showGuruMessage('attendanceMsg', errorMessage, 'error');
        },
        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 60000
        }
    );
}

function verifyLocation(userLat, userLng) {
    const statusElement = document.getElementById('locationStatus');
    const distanceElement = document.getElementById('distanceFromSchool');
    
    const schoolCoord = schoolCoordinates[currentUser.school];
    
    if (!schoolCoord) {
        statusElement.textContent = "Lokasi sekolah tidak ditakrif";
        statusElement.className = "location-status not-verified";
        distanceElement.textContent = "Tidak dapat dikira";
        locationVerified = false;
        return;
    }
    
    const distance = calculateDistance(
        userLat, userLng, 
        schoolCoord.lat, schoolCoord.lng
    );
    
    const distanceInMeters = distance * 1000;
    distanceElement.textContent = `${distanceInMeters.toFixed(0)} meter`;
    
    const threshold = 0.5;
    if (distance <= threshold) {
        statusElement.textContent = "Lokasi Disahkan - Anda berada di sekolah";
        statusElement.className = "location-status verified";
        locationVerified = true;
        
        showGuruMessage('attendanceMsg', 
            `✅ Lokasi disahkan! Anda berada ${distanceInMeters.toFixed(0)} meter dari sekolah.`, 
            'success');
    } else {
        statusElement.textContent = "Lokasi Tidak Disahkan - Anda tidak berada di sekolah";
        statusElement.className = "location-status not-verified";
        locationVerified = false;
        
        showGuruMessage('attendanceMsg', 
            `❌ Anda berada ${distanceInMeters.toFixed(0)} meter dari sekolah. Sila pastikan anda berada di lokasi sekolah untuk menandakan kehadiran.`, 
            'error');
    }
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
        Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    const distance = R * c;
    return distance;
}

function deg2rad(deg) {
    return deg * (Math.PI/180);
}

function markAttendance(status) {
    if (status === 'HADIR' && !locationVerified) {
        return showGuruMessage('attendanceMsg', 
            '❌ Anda tidak berada di lokasi sekolah. Sila dapatkan lokasi semula atau hubungi pentadbir jika ini adalah ralat.', 
            'error');
    }
    
    const msg = document.getElementById('attendanceMsg');
    const now = new Date();
    const h = now.getHours(), m = now.getMinutes();
    isLate = h > 13 || (h === 13 && m > 45);
    const timeString = now.toLocaleString('ms-MY');
    
    if (!attendanceHistory[currentUser.username]) {
        attendanceHistory[currentUser.username] = [];
    }
    
    const record = {
        date: now.toLocaleDateString('ms-MY'),
        time: now.toLocaleTimeString('ms-MY'),
        status: status,
        isLate: isLate,
        location: userLocation ? {
            lat: userLocation.lat,
            lng: userLocation.lng,
            verified: locationVerified,
            distance: calculateDistance(userLocation.lat, userLocation.lng, schoolCoordinates[currentUser.school].lat, schoolCoordinates[currentUser.school].lng) * 1000
        } : null
    };
    
    attendanceHistory[currentUser.username].push(record);
    localStorage.setItem('attendanceHistory', JSON.stringify(attendanceHistory));
    
    let teachers = JSON.parse(localStorage.getItem('teachers')) || [];
    const teacherProfile = teachers.find(t => t.name === currentUser.name);
    
    if (teacherProfile) {
        let attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords')) || [];
        
        const adminRecord = {
            teacherId: teacherProfile.id,
            date: new Date().toISOString().split('T')[0],
            clockIn: now.toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' }),
            clockOut: null,
            status: isLate && status === 'HADIR' ? 'LEWAT' : status,
            notes: record.location ? `Lokasi Disahkan (${record.location.distance.toFixed(0)}m)` : 'Tanpa lokasi'
        };
        
        attendanceRecords.push(adminRecord);
        localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
        
        if (isLate && status === 'HADIR') {
            const newNotification = {
                id: notifications.length > 0 ? Math.max(...notifications.map(n => n.id)) + 1 : 1,
                time: now.toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' }),
                teacher: currentUser.name,
                type: "⚠️ Lewat",
                message: `Guru lewat ${h-13}:${m.toString().padStart(2, '0')} jam - sebab: belum dinyatakan`,
                read: false
            };
            
            notifications.push(newNotification);
            localStorage.setItem('notifications', JSON.stringify(notifications));
        }
    }
    
    if (status === 'HADIR') {
        if (isLate) {
            showGuruMessage('attendanceMsg', `⏰ Status kehadiran: LEWAT (${timeString}) - Lokasi Disahkan`, 'warning');
            document.getElementById('lateReasonContainer').classList.remove('hidden');
        } else {
            showGuruMessage('attendanceMsg', `✅ Status kehadiran: HADIR TEPAT WAKTU (${timeString}) - Lokasi Disahkan`, 'success');
            document.getElementById('lateReasonContainer').classList.add('hidden');
        }
    } else {
        showGuruMessage('attendanceMsg', `ℹ️ Status kehadiran: ${status} (${timeString})`, 'info');
        document.getElementById('lateReasonContainer').classList.add('hidden');
    }
}

function submitLateReason() {
    const reason = document.getElementById('registerLewat').value;
    if (!reason.trim()) {
        return showToast("Sila nyatakan sebab kelewatan.");
    }
    
    showToast("Sebab lewat dihantar: " + reason);
    document.getElementById('lateReasonContainer').classList.add('hidden');
    document.getElementById('registerLewat').value = "";
}

function toggleMenu() {
    const menu = document.getElementById('dropdownMenu');
    menu.style.display = menu.style.display === "flex" ? "none" : "flex";
}

document.addEventListener('click', function(event) {
    const dropdown = document.getElementById('dropdownMenu');
    const profile = document.querySelector('.profile-info');
    
    if (dropdown.style.display === "flex" && !profile.contains(event.target) && !dropdown.contains(event.target)) {
        dropdown.style.display = "none";
    }
});

function openAccount() {
    hideAllPages();
    document.getElementById('accountPage').classList.remove('hidden');
    document.getElementById('profilePic').src = currentUser.pic;
    document.getElementById('accountName').value = currentUser.name;
    document.getElementById('accountUsername').value = currentUser.username;
    document.getElementById('accountSchool').value = currentUser.school;
    
    document.getElementById('dropdownMenu').style.display = "none";
}

function changeProfilePic() {
    const file = document.getElementById('uploadPic').files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            currentUser.pic = e.target.result;
            document.getElementById('profilePic').src = e.target.result;
            document.getElementById('profilePicSmall').src = e.target.result;
            
            const userIndex = users.findIndex(u => u.username === currentUser.username);
            if (userIndex !== -1) {
                users[userIndex].pic = e.target.result;
                localStorage.setItem('users', JSON.stringify(users));
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
            }
            
            showToast("Gambar profil berjaya dikemas kini!");
        }
        reader.readAsDataURL(file);
    }
}

function showAbsentForm() {
    hideAllPages();
    document.getElementById('absentForm').classList.remove('hidden');
    clearMessages();
}

function submitAbsent() {
    const reason = document.getElementById('reason').value;
    const file = document.getElementById('document').files[0];
    
    if (!reason || !file) {
        return showToast("Sila isi sebab dan muat naik dokumen.");
    }
    
    showGuruMessage('absentMsg', "Permohonan ketidakhadiran dihantar pada " + new Date().toLocaleString('ms-MY'), 'success');
    
    document.getElementById('reason').value = '';
    document.getElementById('document').value = '';
}

function showHistory() {
    hideAllPages();
    document.getElementById('historyPage').classList.remove('hidden');
    
    const tableBody = document.getElementById('historyTableBody');
    tableBody.innerHTML = '';
    
    if (attendanceHistory[currentUser.username]) {
        const userHistory = attendanceHistory[currentUser.username];
        
        const recentHistory = userHistory.slice(-10).reverse();
        
        recentHistory.forEach(record => {
            const row = document.createElement('tr');
            
            const statusClass = record.status === 'HADIR' ? 
                (record.isLate ? 'warning' : 'success') : 'info';
            
            let locationStatus = 'Tiada Data';
            if (record.location) {
                locationStatus = record.location.verified ? 
                    `Lokasi Disahkan (${record.location.distance.toFixed(0)}m)` : 
                    'Lokasi Tidak Disahkan';
            }
            
            row.innerHTML = `
                <td>${record.date}</td>
                <td><span class="message ${statusClass}" style="display:inline-block;padding:2px 8px;font-size:0.8rem;">
                  ${record.status}${record.isLate ? ' (LEWAT)' : ''}
                </span></td>
                <td>${record.time}</td>
                <td>${locationStatus}</td>
            `;
            
            tableBody.appendChild(row);
        });
    } else {
        tableBody.innerHTML = '<tr><td colspan="4" class="text-center">Tiada rekod kehadiran</td></tr>';
    }
    
    document.getElementById('dropdownMenu').style.display = "none";
}

function showAllUsers() {
    const usersList = users || [];
    
    let message = "=== SENARAI SEMUA GURU ===\n\n";
    
    if (usersList.length === 0) {
        message += "❌ Tiada guru yang didaftarkan\n";
    } else {
        usersList.forEach((user, index) => {
            message += `👤 ${index + 1}. ${user.name}\n`;
            message += `   Username: @${user.username}\n`;
            message += `   Sekolah: ${user.school}\n`;
            message += `   -------------------\n`;
        });
        
        message += `\n📊 TOTAL: ${usersList.length} orang guru`;
    }
    
    showToast(message);
}

function backToAttendance() {
    showAttendancePage();
}

function guruLogout() {
    if (confirm('Adakah anda pasti ingin log keluar?')) {
        currentUser = null;
        localStorage.removeItem('currentUser');
        
        document.getElementById('guruDashboard').classList.add('hidden');
        document.getElementById('landingPage').classList.remove('hidden');
    }
}

// Initialize the app when page loads
window.onload = function() {
    document.getElementById('landingPage').classList.remove('hidden');
    
    // Initialize default data if not exists
    if (!localStorage.getItem('teachers')) {
        localStorage.setItem('teachers', JSON.stringify([]));
    }
    if (!localStorage.getItem('attendanceRecords')) {
        localStorage.setItem('attendanceRecords', JSON.stringify([]));
    }
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }
    if (!localStorage.getItem('attendanceHistory')) {
        localStorage.setItem('attendanceHistory', JSON.stringify({}));
    }
    if (!localStorage.getItem('resetCodes')) {
        localStorage.setItem('resetCodes', JSON.stringify({}));
    }
    if (!localStorage.getItem('notifications')) {
        localStorage.setItem('notifications', JSON.stringify([]));
    }
};