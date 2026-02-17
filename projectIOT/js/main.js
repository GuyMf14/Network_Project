import { 
    auth, 
    onDevicesUpdate, 
    sendScanCommand, 
    sendAttackCommand,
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
    const adminContent = document.getElementById('adminContent');
    
    // אם אנחנו בעמוד אדמין - נטפל בלוגין
    if (adminContent) {
        handleAdminPageAuth(user);
    }
    
    // טעינת נתונים (תמיד קורה, התצוגה תשתנה לפי העמוד)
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
        if(loginBtn) loginBtn.style.display = 'none';
        if(logoutBtn) logoutBtn.style.display = 'inline-block';
        adminContent.classList.remove('hidden');
        if(guestMsg) guestMsg.style.display = 'none';
    } else {
        statusEl.textContent = "לא מחובר";
        if(loginBtn) loginBtn.style.display = 'inline-block';
        if(logoutBtn) logoutBtn.style.display = 'none';
        adminContent.classList.add('hidden');
        if(guestMsg) guestMsg.style.display = 'block';
    }
}

// --- פונקציית הטעינה והתצוגה ---
function loadDevices() {
    onDevicesUpdate((data) => {
        const cardsContainer = document.getElementById('devicesList'); // קיים רק ב-index.html
        const tableBody = document.getElementById('devicesBody');      // קיים רק ב-admin.html

        // איפוס תצוגה
        if (cardsContainer) cardsContainer.innerHTML = '';
        if (tableBody) tableBody.innerHTML = '';

        if (!data) {
            if(cardsContainer) cardsContainer.innerHTML = '<p style="text-align:center;">אין מכשירים להצגה.</p>';
            if(tableBody) tableBody.innerHTML = '<tr><td colspan="4">אין נתונים</td></tr>';
            return;
        }
        
        Object.entries(data).forEach(([key, dev]) => {
            
            // --- תצוגה לעמוד הבית (כרטיסיות מידע בלבד) ---
            if (cardsContainer) {
                const card = document.createElement('div');
                card.className = 'device-card';
                card.innerHTML = `
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <h3 style="margin:0; color:#fff; font-size:1.1rem;">${dev.vendor || 'Unknown Device'}</h3>
                        <span style="background:#4cc9f0; color:#000; padding:2px 6px; border-radius:4px; font-weight:bold; font-size:0.9rem;">${dev.ip}</span>
                    </div>
                    <div style="margin-top:10px;">
                        <p style="color:#aaa; margin:5px 0; font-size:0.9rem;">MAC: ${dev.mac}</p>
                    </div>
                `;
                cardsContainer.appendChild(card);
            }

            // --- תצוגה לעמוד אדמין (טבלה עם כפתורי שליטה) ---
            if (tableBody) {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${dev.ip}</td>
                    <td>${dev.mac}</td>
                    <td>${dev.vendor || 'Unknown'}</td>
                    <td style="display:flex; gap:8px; justify-content:flex-end;">
                        <button class="btn scan-btn" data-ip="${dev.ip}" style="padding:4px 10px; font-size:0.8rem; background:#4cc9f0; color:black;">Scan</button>
                        <button class="btn attack-btn" data-mac="${dev.mac}" style="padding:4px 10px; font-size:0.8rem; background:#ff4d4d; color:white;">Bomb</button>
                        <button class="btn btn-danger" style="padding:4px 10px; font-size:0.8rem;" onclick="window.delDev('${key}')">X</button>
                    </td>
                `;
                tableBody.appendChild(row);
            }
        });

        // חיבור כפתורים (רק אם הם נוצרו - כלומר רק באדמין)
        if (tableBody) {
            // כפתור Scan
            document.querySelectorAll('.scan-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const ip = e.target.getAttribute('data-ip');
                    console.log("Starting Scan for:", ip); // לוג לדיבאג
                    await startAdvancedScan(ip);
                });
            });

            // כפתור Bomb
            document.querySelectorAll('.attack-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const mac = e.target.getAttribute('data-mac');
                    if(confirm(`⚠️ אזהרה: האם לנתק את ${mac} מהרשת?`)) {
                        console.log("Sending Bomb command for:", mac); // לוג לדיבאג
                        await sendAttackCommand(mac);
                        alert("פקודת התקפה נשלחה!");
                    }
                });
            });
        }
    });

    onRouterIPUpdate((ip) => {
        const el = document.getElementById('routerIp');
        if(el) el.textContent = ip || "Scanning...";
    });
}

// --- לוגיקה לסריקה מתקדמת ---
async function startAdvancedScan(ip) {
    currentScanningIp = ip;
    
    // עדכון המודאל (חלון קופץ)
    const modal = document.getElementById('advancedScanModal');
    if(modal) {
        document.getElementById('advModalTitle').textContent = `סורק את: ${ip}`;
        document.getElementById('scanLoading').classList.remove('hidden');
        document.getElementById('scanResults').classList.add('hidden');
        modal.style.display = 'flex';
    }

    try {
        await setScanningStatus(ip); // שלב 1: עדכון סטטוס "סורק..."
        await sendScanCommand(ip);   // שלב 2: שליחת הפקודה ל-ESP
        console.log("Commands sent successfully to Firebase");
    } catch (e) {
        console.error("Firebase Error:", e);
        alert("שגיאה בשליחת פקודה: " + e.message);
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

// --- כפתורים גלובליים ---
const closeBtn = document.getElementById('closeAdvModal');
if(closeBtn) {
    closeBtn.onclick = () => {
        document.getElementById('advancedScanModal').style.display = 'none';
        currentScanningIp = null;
    };
}

const clearBtn = document.getElementById('clearDevicesBtn');
if(clearBtn) {
    clearBtn.onclick = () => {
        if(confirm('לנקות הכל?')) clearDatabase();
    };
}

window.delDev = async (key) => {
    if(confirm("למחוק?")) {
        await fetch(`https://esp-project-a0d8e-default-rtdb.europe-west1.firebasedatabase.app/devices/${key}.json`, { method: 'DELETE' });
    }
};

// ניהול לוגין
const loginModal = document.getElementById('loginModal');
if(loginModal) {
    const doLoginBtn = document.getElementById('doLogin');
    if(doLoginBtn) {
        doLoginBtn.onclick = async () => {
            try {
                await signInWithEmailAndPassword(auth, document.getElementById('email').value, document.getElementById('password').value);
                loginModal.style.display = 'none';
            } catch(e) { alert("שגיאה: " + e.message); }
        };
    }
    document.getElementById('cancelLogin').onclick = () => loginModal.style.display = 'none';
    document.getElementById('loginBtn').onclick = () => loginModal.style.display = 'flex';
    const logoutBtn = document.getElementById('logoutBtn');
    if(logoutBtn) logoutBtn.onclick = () => signOut(auth);
}