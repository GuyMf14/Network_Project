import { 
    auth, 
    onDevicesUpdate, 
    sendScanCommand, 
    sendAttackCommand,
    setScanningStatus, 
    onScanResultsUpdate, 
    onRouterIPUpdate, 
    clearDatabase,
    deleteDevice,
    updateDeviceName,
    onMessagesUpdate
} from "./firebaseclient.js";

import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const ADMIN_EMAIL = "guy22azoulay@gmail.com";
let currentScanningIp = null;

// אלמנטים
const adminContent = document.getElementById('adminContent');
const cardsContainer = document.getElementById('devicesList');

// --- Auth Handling ---
onAuthStateChanged(auth, (user) => {
    // טיפול בתצוגת אדמין
    if (adminContent) handleAdminPageAuth(user);
    
    // תמיד נטען את המכשירים (גם בבית וגם באדמין)
    loadDevices(user);
    
    // אם יש מקום ל-IP של הראוטר
    onRouterIPUpdate((ip) => {
        const el = document.getElementById('routerIp');
        if(el) el.textContent = ip || "Scanning...";
    });

    // טעינת נתונים נוספים לאדמין בלבד
    if (adminContent && user && user.email === ADMIN_EMAIL) {
        listenToScanResults();
        loadMessages();
    }
});

function handleAdminPageAuth(user) {
    const guestMsg = document.getElementById('guestMsg');
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const statusEl = document.getElementById('status');

    if (user && user.email === ADMIN_EMAIL) {
        if(statusEl) statusEl.textContent = "מחובר: אדמין";
        if(loginBtn) loginBtn.style.display = 'none';
        if(logoutBtn) logoutBtn.style.display = 'inline-block';
        adminContent.classList.remove('hidden');
        if(guestMsg) guestMsg.style.display = 'none';
    } else {
        if(statusEl) statusEl.textContent = "לא מחובר";
        if(loginBtn) loginBtn.style.display = 'inline-block';
        if(logoutBtn) logoutBtn.style.display = 'none';
        adminContent.classList.add('hidden');
        if(guestMsg) guestMsg.style.display = 'block';
    }
}

// --- Devices Table / List Logic ---
function loadDevices(user) {
    onDevicesUpdate((data) => {
        const tableBody = document.getElementById('devicesBody');

        // איפוס
        if (cardsContainer) cardsContainer.innerHTML = '';
        if (tableBody) tableBody.innerHTML = '';

        if (!data) {
            if(cardsContainer) cardsContainer.innerHTML = '<p style="text-align:center;">אין מכשירים להצגה.</p>';
            if(tableBody) tableBody.innerHTML = '<tr><td colspan="4">אין נתונים</td></tr>';
            return;
        }
        
        Object.entries(data).forEach(([key, dev]) => {
            // לוגיקת שמות: אם המשתמש נתן שם (customName) נציג אותו, אחרת נציג Vendor, אחרת Unknown
            const displayName = dev.customName || dev.vendor || 'Unknown Device';
            const vendorInfo = dev.vendor || 'Unknown';

            // --- תצוגה לעמוד הבית (כרטיסיות - משתמש רגיל) ---
            if (cardsContainer) {
                const card = document.createElement('div');
                card.className = 'device-card';
                card.innerHTML = `
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <h3 style="margin:0; color:#fff; font-size:1.1rem;">${displayName}</h3>
                        <span style="background:#4cc9f0; color:#000; padding:2px 6px; border-radius:4px; font-weight:bold; font-size:0.9rem;">${dev.ip}</span>
                    </div>
                    <div style="margin-top:10px;">
                        <p style="color:#aaa; margin:5px 0; font-size:0.9rem;">MAC: ${dev.mac}</p>
                        <p style="color:#666; font-size:0.8rem;">${vendorInfo}</p>
                    </div>
                `;
                cardsContainer.appendChild(card);
            }

            // --- תצוגה לעמוד אדמין (טבלה - ניהול מלא) ---
            if (tableBody && user && user.email === ADMIN_EMAIL) {
                const row = document.createElement('tr');
                
                // עמודות מידע
                const ipTd = document.createElement('td'); ipTd.textContent = dev.ip;
                const macTd = document.createElement('td'); macTd.textContent = dev.mac;
                
                // עמודת שם/יצרן (מאפשר לראות גם את השם שנתת וגם את היצרן המקורי)
                const vendorTd = document.createElement('td');
                vendorTd.innerHTML = dev.customName 
                    ? `<span style="color:#fca311; font-weight:bold;">${dev.customName}</span> <br><small style="color:#aaa;">(${vendorInfo})</small>`
                    : vendorInfo;

                // עמודת פעולות
                const actionsTd = document.createElement('td');
                actionsTd.style.display = 'flex';
                actionsTd.style.justifyContent = 'flex-end';
                actionsTd.style.gap = '5px';

                // כפתור Scan
                const btnScan = document.createElement('button');
                btnScan.textContent = 'Scan 🛡️';
                btnScan.className = 'action-btn btn-scan';
                btnScan.onclick = () => startAdvancedScan(dev.ip);

                // כפתור Bomb
                const btnBomb = document.createElement('button');
                btnBomb.textContent = 'Bomb 💥';
                btnBomb.className = 'action-btn btn-bomb';
                btnBomb.onclick = () => {
                    if(confirm(`⚠️ אזהרה: להתקיף את ${displayName}? (${dev.mac})\nפעולה זו תנתק את המכשיר מהרשת!`)) {
                        sendAttackCommand(dev.mac);
                        alert("פקודת התקפה נשלחה!");
                    }
                };

                // כפתור עריכת שם (NEW!)
                const btnEdit = document.createElement('button');
                btnEdit.textContent = '✏️';
                btnEdit.className = 'action-btn btn-edit';
                btnEdit.title = "שנה שם מכשיר (למשל: Nadav PC)";
                btnEdit.onclick = async () => {
                    const newName = prompt("הכנס שם חדש למכשיר:", dev.customName || "");
                    if (newName !== null) { // רק אם לא לחץ ביטול
                        await updateDeviceName(key, newName);
                    }
                };

                // כפתור מחיקה
                const btnDel = document.createElement('button');
                btnDel.textContent = 'X';
                btnDel.className = 'action-btn btn-del';
                btnDel.onclick = () => { if(confirm("למחוק מכשיר זה מהרשימה?")) deleteDevice(key); };

                actionsTd.append(btnScan, btnBomb, btnEdit, btnDel);
                row.append(ipTd, macTd, vendorTd, actionsTd);
                tableBody.appendChild(row);
            }
        });
    });
}

function loadMessages() {
    onMessagesUpdate((data) => {
        const body = document.getElementById('messagesBody');
        if(!body) return;
        body.innerHTML = '';
        if(!data) { body.innerHTML = '<tr><td colspan="5">אין הודעות.</td></tr>'; return; }
        Object.values(data).forEach(m => {
          const d = m.createdAt ? new Date(m.createdAt).toLocaleString('he-IL') : '-';
          body.innerHTML += `<tr><td>${d}</td><td>${m.name}</td><td>${m.email}</td><td>${m.long || m.short || '-'}</td><td>${m.loveLevel || '-'}</td></tr>`;
        });
    });
}

// --- סריקה מתקדמת ---
async function startAdvancedScan(ip) {
    currentScanningIp = ip;
    const modal = document.getElementById('advancedScanModal');
    if(modal) {
        document.getElementById('advModalTitle').textContent = `סורק את: ${ip}`;
        document.getElementById('scanLoading').classList.remove('hidden');
        document.getElementById('scanResults').classList.add('hidden');
        modal.style.display = 'flex';
    }
    try {
        await setScanningStatus(ip); 
        await sendScanCommand(ip);
    } catch (e) {
        alert("שגיאה: " + e.message);
        if(modal) modal.style.display = 'none';
    }
}

function listenToScanResults() {
    onScanResultsUpdate((data) => {
        if (!data || data === "NONE") return;
        // מוודאים שזה הסריקה של המכשיר הנוכחי
        if (typeof data === 'object' && data.ip === currentScanningIp && data.status === "Completed") {
            const body = document.getElementById('advScanBody');
            if(body) {
                body.innerHTML = '';
                Object.keys(data).forEach(key => {
                    if (key.startsWith('p')) {
                        const portNum = key.substring(1);
                        const isOpen = data[key] === "OPEN";
                        const infoKey = `info_${portNum}`;
                        const serviceInfo = data[infoKey] || (isOpen ? "Unknown Service" : "---");
                        body.innerHTML += `
                            <tr>
                                <td>${portNum}</td>
                                <td><span class="status-badge ${isOpen ? 'status-open' : 'status-closed'}">${data[key]}</span></td>
                                <td class="banner-text">${serviceInfo}</td>
                            </tr>`;
                    }
                });
                document.getElementById('scanLoading').classList.add('hidden');
                document.getElementById('scanResults').classList.remove('hidden');
            }
        }
    });
}

// --- ניהול מודאלים וכפתורים ---

// סגירת מודל סריקה
const closeScan = document.getElementById('closeAdvModal');
if(closeScan) closeScan.onclick = () => {
    document.getElementById('advancedScanModal').style.display = 'none';
    currentScanningIp = null;
};

// כפתור ניקוי כללי
const clearBtn = document.getElementById('clearDevicesBtn');
if(clearBtn) clearBtn.onclick = () => { if(confirm('לנקות את כל המכשירים מהמסד?')) clearDatabase(); };

// כפתורי לוגין
const loginModal = document.getElementById('loginModal');
if(loginModal) {
    document.getElementById('doLogin').onclick = async () => {
        try {
            await signInWithEmailAndPassword(auth, document.getElementById('email').value, document.getElementById('password').value);
            loginModal.style.display = 'none';
        } catch(e) { alert("שגיאה: " + e.message); }
    };
    document.getElementById('cancelLogin').onclick = () => loginModal.style.display = 'none';
    
    const loginMain = document.getElementById('loginBtn');
    if(loginMain) loginMain.onclick = () => loginModal.style.display = 'flex';
    
    const logoutMain = document.getElementById('logoutBtn');
    if(logoutMain) logoutMain.onclick = () => signOut(auth);
}

// ניהול טאבים
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab).classList.add('active');
    };
});