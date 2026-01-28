// שימוש ב-Auth ובפונקציות שיצרנו בקובץ המרכזי
import { 
    auth, // <--- הייבוא החשוב!
    onDevicesUpdate, 
    sendScanCommand, 
    setScanningStatus, 
    onScanResultsUpdate, 
    onRouterIPUpdate,
    clearDatabase
} from "./firebaseclient.js";

import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const ADMIN_EMAIL = "guy22azoulay@gmail.com";
let currentScanningIp = null;

// --- טעינה ראשית ---
onAuthStateChanged(auth, (user) => {
    // בדיקה באיזה עמוד אנחנו
    const adminContent = document.getElementById('adminContent');

    // לוגיקה ספציפית לעמוד אדמין
    if (adminContent) {
        handleAdminPageAuth(user);
    }
    
    // טעינת נתונים (קורה תמיד, גם בדף הבית וגם באדמין)
    loadDevices();
    listenToScanResults();
});

function handleAdminPageAuth(user) {
    const guestMsg = document.getElementById('guestMsg');
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const statusEl = document.getElementById('status');
    const adminContent = document.getElementById('adminContent');

    if (user && user.email === ADMIN_EMAIL) {
        statusEl.textContent = "מחובר: אדמין";
        loginBtn.style.display = 'none';
        logoutBtn.style.display = 'inline-block';
        adminContent.classList.remove('hidden');
        guestMsg.style.display = 'none';
    } else {
        statusEl.textContent = "לא מחובר";
        loginBtn.style.display = 'inline-block';
        logoutBtn.style.display = 'none';
        adminContent.classList.add('hidden');
        guestMsg.style.display = 'block';
    }
}

// --- פונקציית הטעינה ---
function loadDevices() {
    onDevicesUpdate((data) => {
        const cardsContainer = document.getElementById('devicesList'); // index.html
        const tableBody = document.getElementById('devicesBody');      // admin.html

        if (cardsContainer) cardsContainer.innerHTML = '';
        if (tableBody) tableBody.innerHTML = '';

        if (!data) {
            if(cardsContainer) cardsContainer.innerHTML = '<p style="text-align:center;">אין מכשירים להצגה כרגע.</p>';
            if(tableBody) tableBody.innerHTML = '<tr><td colspan="4">אין נתונים</td></tr>';
            return;
        }
        
        Object.entries(data).forEach(([key, dev]) => {
            // 1. כרטיסיות לדף הבית
            if (cardsContainer) {
                const card = document.createElement('div');
                card.className = 'device-card';
                card.innerHTML = `
                    <div class="card-header">
                        <span class="card-vendor">${dev.vendor || 'Unknown Device'}</span>
                        <span class="card-ip">${dev.ip}</span>
                    </div>
                    <div style="margin-top:5px; display:flex; justify-content:space-between; align-items:flex-end;">
                        <span style="color:#aaa; font-size:0.9rem;">MAC: ${dev.mac}</span>
                        <button class="btn scan-btn" data-ip="${dev.ip}" style="padding:6px 12px; font-size:0.9rem;">סריקה מתקדמת</button>
                    </div>
                `;
                cardsContainer.appendChild(card);
            }

            // 2. טבלה לדף מנהל
            if (tableBody) {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${dev.ip}</td>
                    <td>${dev.mac}</td>
                    <td>${dev.vendor || 'Unknown'}</td>
                    <td style="display:flex; gap:8px; justify-content:flex-end;">
                        <button class="btn scan-btn" data-ip="${dev.ip}" style="padding:4px 10px; font-size:0.8rem;">Scan</button>
                        <button class="btn btn-danger" style="padding:4px 10px; font-size:0.8rem;" onclick="window.delDev('${key}')">הסר</button>
                    </td>
                `;
                tableBody.appendChild(row);
            }
        });

        // חיבור כפתורי הסריקה שנוצרו דינמית
        document.querySelectorAll('.scan-btn').forEach(btn => {
            if (btn.id === 'clearDevicesBtn') return; // מתעלם מכפתור האיפוס הראשי
            btn.addEventListener('click', async (e) => {
                const ip = e.target.getAttribute('data-ip'); // שימוש בטוח ב-Attribute
                await startAdvancedScan(ip);
            });
        });
    });

    onRouterIPUpdate((ip) => {
        const el = document.getElementById('routerIp');
        if(el) el.textContent = ip || "Scanning...";
    });
}

// --- לוגיקה לסריקה מתקדמת ---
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

// --- חיבור כפתורים גלובליים ---

const closeBtn = document.getElementById('closeAdvModal');
if(closeBtn) {
    closeBtn.onclick = () => {
        document.getElementById('advancedScanModal').style.display = 'none';
        currentScanningIp = null;
    };
}

// תיקון כפתור איפוס DB
const clearBtn = document.getElementById('clearDevicesBtn');
if(clearBtn) {
    clearBtn.onclick = () => {
        if(confirm('פעולה זו תמחק את כל המכשירים מהמסד נתונים. להמשיך?')) {
            clearDatabase();
        }
    };
}

// פונקציית מחיקה (לחלון בתוך ה-HTML)
window.delDev = async (key) => {
    if(confirm("למחוק מכשיר זה?")) {
        await fetch(`https://esp-project-a0d8e-default-rtdb.europe-west1.firebasedatabase.app/devices/${key}.json`, { method: 'DELETE' });
    }
};

// ניהול התחברות (דף אדמין)
const loginModal = document.getElementById('loginModal');
if(loginModal) {
    const doLoginBtn = document.getElementById('doLogin');
    if(doLoginBtn) {
        doLoginBtn.onclick = async () => {
            const em = document.getElementById('email').value;
            const pass = document.getElementById('password').value;
            try {
                await signInWithEmailAndPassword(auth, em, pass); // שימוש ב-auth המיובא
                loginModal.style.display = 'none';
            } catch(e) { alert("שגיאה בהתחברות: " + e.message); }
        };
    }
    
    const cancelLoginBtn = document.getElementById('cancelLogin');
    if(cancelLoginBtn) cancelLoginBtn.onclick = () => loginModal.style.display = 'none';
    
    const openLoginBtn = document.getElementById('loginBtn');
    if(openLoginBtn) openLoginBtn.onclick = () => loginModal.style.display = 'flex';
    
    const logoutBtn = document.getElementById('logoutBtn');
    if(logoutBtn) logoutBtn.onclick = () => signOut(auth);
}