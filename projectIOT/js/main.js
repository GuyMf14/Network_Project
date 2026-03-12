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
    updateDeviceVendor, 
    onMessagesUpdate
} from "./firebaseclient.js";

// ייבוא מסד הנתונים החדש שיצרנו
import { LOCAL_MAC_DB } from "./vendor_db.js";

import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const ADMIN_EMAIL = "guy22azoulay@gmail.com";
let currentScanningIp = null;

// תור בקשות
const vendorQueue = [];
let isQueueRunning = false;

// אלמנטים
const adminContent = document.getElementById('adminContent');
const cardsContainer = document.getElementById('devicesList');

// --- Auth Handling ---
onAuthStateChanged(auth, (user) => {
    if (adminContent || document.getElementById('nav-topology')) handleAdminPageAuth(user);
    loadDevices(user);
    onRouterIPUpdate((ip) => {
        const el = document.getElementById('routerIp');
        if(el) el.textContent = ip || "Scanning...";
    });
    if (user && user.email === ADMIN_EMAIL) {
        if(adminContent) {
            listenToScanResults();
            loadMessages();
        }
    }
});

function handleAdminPageAuth(user) {
    const guestMsg = document.getElementById('guestMsg');
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const statusEl = document.getElementById('status');
    const navTopologyLinks = document.querySelectorAll('#nav-topology');

    if (user && user.email === ADMIN_EMAIL) {
        if(statusEl) statusEl.textContent = "מחובר: אדמין";
        if(loginBtn) loginBtn.style.display = 'none';
        if(logoutBtn) logoutBtn.style.display = 'inline-block';
        if(adminContent) adminContent.classList.remove('hidden');
        if(guestMsg) guestMsg.style.display = 'none';
        navTopologyLinks.forEach(link => link.style.display = 'inline-block');
    } else {
        if(statusEl) statusEl.textContent = "לא מחובר";
        if(loginBtn) loginBtn.style.display = 'inline-block';
        if(logoutBtn) logoutBtn.style.display = 'none';
        if(adminContent) adminContent.classList.add('hidden');
        if(guestMsg) guestMsg.style.display = 'block';
        navTopologyLinks.forEach(link => link.style.display = 'none');
    }
}

// --- פונקציית זיהוי יצרן משופרת (כולל MAC מלא) ---
function getVendor(macAddress) {
    if (!macAddress) return "Unknown";
    
    let mac = macAddress.toUpperCase();
    
    // 1. קודם כל בודק אם יש התאמה לכתובת ה-MAC המלאה (למכשירים ספציפיים שהוספנו)
    if (LOCAL_MAC_DB[mac]) {
        return LOCAL_MAC_DB[mac];
    }
    
    // 2. אם לא מצא את המכשיר הספציפי, חותך ובודק רק את היצרן
    let prefix = mac.substring(0, 8);
    if (LOCAL_MAC_DB[prefix]) {
        return LOCAL_MAC_DB[prefix];
    }
    
    return "Unknown";
}

// --- הוספה לתור (עם בדיקה מקומית) ---
function queueVendorLookup(mac, key) {
    // שימוש בפונקציה החדשה
    const vendorName = getVendor(mac);
    
    // 2. בדיקה במאגר המקומי (הכי אמין ומהיר)
    if (vendorName !== "Unknown") {
        console.log(`✅ Local Match: ${mac} -> ${vendorName}`);
        updateDeviceVendor(key, vendorName);
        return; 
    }

    // 3. אם לא מצאנו מקומית, נוסיף לתור האינטרנטי
    const exists = vendorQueue.some(item => item.key === key);
    if (!exists) {
        vendorQueue.push({ mac, key });
        processVendorQueue();
    }
}

// --- מעבד התור (API Fallback) ---
async function processVendorQueue() {
    if (isQueueRunning || vendorQueue.length === 0) return;

    isQueueRunning = true;

    while (vendorQueue.length > 0) {
        const item = vendorQueue.shift();
        const { mac, key } = item;

        try {
            console.log(`🔍 Searching API for: ${mac}...`);
            
            // ניסיון ישיר ל-MacLookup (ללא פרוקסי כבד)
            // זהו API שתומך ב-CORS ברוב המקרים
            const response = await fetch(`https://api.maclookup.app/v2/macs/${mac}`);
            
            if (response.ok) {
                const data = await response.json();
                if (data && data.company) {
                    console.log(`✅ API Success: ${mac} -> ${data.company}`);
                    await updateDeviceVendor(key, data.company);
                } else {
                    console.warn(`❌ Not Found in API: ${mac}`);
                    await updateDeviceVendor(key, "Unknown Vendor");
                }
            } else {
                console.warn(`API Error ${response.status} for ${mac}`);
                // במקרה של שגיאה (עומס), נסמן כ-Unknown כדי לא לתקוע את המערכת
                // תוכל לערוך ידנית את השם אם תרצה
                await updateDeviceVendor(key, "Generic Device");
            }

        } catch (error) {
            console.error(`Network Error for ${mac}:`, error);
        }

        // המתנה של 1.5 שניות בין בקשות API כדי לא לקבל חסימה
        await new Promise(r => setTimeout(r, 1500));
    }

    isQueueRunning = false;
    console.log("Queue finished.");
}


// --- Devices Logic ---
function loadDevices(user) {
    onDevicesUpdate((data) => {
        const tableBody = document.getElementById('devicesBody');

        if (cardsContainer) cardsContainer.innerHTML = '';
        if (tableBody) tableBody.innerHTML = '';

        if (!data) {
            if(cardsContainer) cardsContainer.innerHTML = '<p style="text-align:center;">אין מכשירים להצגה.</p>';
            if(tableBody) tableBody.innerHTML = '<tr><td colspan="4">אין נתונים</td></tr>';
            return;
        }
        
        Object.entries(data).forEach(([key, dev]) => {
            
            // בדיקה: אם אין יצרן - הפעל זיהוי מה-API
            if ((!dev.vendor || dev.vendor === "" || dev.vendor === "Unknown" || dev.vendor === "Scanning...") && dev.mac && dev.mac.length > 10) {
                 queueVendorLookup(dev.mac, key);
            }

            // הגדרת משתני תצוגה
            const vendorInfo = dev.vendor || 'Scanning...';
            // אם יש שם mDNS (customName) נשתמש בו לכותרת הראשית, אחרת נשים את היצרן או "Unknown"
            const mainTitle = (dev.customName && dev.customName !== "" && dev.customName !== "Unknown") ? dev.customName : (dev.vendor || 'Unknown Device');

            // --- תצוגה (Home - קלפים) ---
            if (cardsContainer) {
                const card = document.createElement('div');
                card.className = 'device-card';
                
                let cardHtml = `
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <h3 style="margin:0; color:#fff; font-size:1.1rem; word-break: break-all;">${mainTitle}</h3>
                        <span style="background:#4cc9f0; color:#000; padding:2px 6px; border-radius:4px; font-weight:bold; font-size:0.9rem;">${dev.ip}</span>
                    </div>
                    <div style="margin-top:10px;">
                        <p style="color:#aaa; margin:5px 0; font-size:0.9rem;">MAC: ${dev.mac}</p>
                `;

                // אם הכותרת הראשית היא השם של ה-mDNS, נוסיף למטה את היצרן בקטן
                if (mainTitle === dev.customName) {
                    cardHtml += `<p style="color:#666; font-size:0.8rem;">Vendor: ${vendorInfo}</p>`;
                }
                
                cardHtml += `</div>`;
                card.innerHTML = cardHtml;
                cardsContainer.appendChild(card);
            }

            // --- תצוגה (Admin - טבלה) ---
            if (tableBody && user && user.email === ADMIN_EMAIL) {
                const row = document.createElement('tr');
                
                const ipTd = document.createElement('td'); ipTd.textContent = dev.ip;
                const macTd = document.createElement('td'); macTd.textContent = dev.mac;
                
                // --- עמודת היצרן + ה-mDNS ---
                const vendorTd = document.createElement('td');
                let cellHtml = `<div style="font-size:0.95rem; line-height: 1.4;">`;
                
                // אם מצאנו שם mDNS (customName), נציג אותו עם תווית
                if (dev.customName && dev.customName !== "" && dev.customName !== "Unknown") {
                    cellHtml += `<div><span style="color:#fca311; font-weight:bold;">🏷️ Hostname (mDNS):</span> <span style="color:#fff;">${dev.customName}</span></div>`;
                }
                
                // תמיד נציג את סוג המכשיר / יצרן (Vendor) מתחת
                cellHtml += `<div><span style="color:#4cc9f0; font-weight:bold;">🏭 Device / Vendor:</span> <span style="color:#aaa;">${vendorInfo}</span></div>`;
                cellHtml += `</div>`;
                
                vendorTd.innerHTML = cellHtml;

                // --- עמודת פעולות וכפתורים ---
                const actionsTd = document.createElement('td');
                actionsTd.style.display = 'flex';
                actionsTd.style.justifyContent = 'flex-end';
                actionsTd.style.gap = '5px';

                const btnScan = document.createElement('button');
                btnScan.textContent = 'Scan 🛡️';
                btnScan.className = 'action-btn btn-scan';
                btnScan.onclick = () => startAdvancedScan(dev.ip);

                const btnBomb = document.createElement('button');
                btnBomb.textContent = 'Bomb 💥';
                btnBomb.className = 'action-btn btn-bomb';
                btnBomb.onclick = () => {
                    if(confirm(`⚠️ אזהרה: להתקיף את ${mainTitle}? (${dev.mac})\nפעולה זו תנתק את המכשיר מהרשת!`)) {
                        sendAttackCommand(dev.mac);
                        alert("פקודת התקפה נשלחה!");
                    }
                };

                const btnEdit = document.createElement('button');
                btnEdit.textContent = '✏️';
                btnEdit.className = 'action-btn btn-edit';
                btnEdit.onclick = async () => {
                    const newName = prompt("שם חדש למכשיר:", dev.customName || "");
                    if (newName !== null) await updateDeviceName(key, newName);
                };

                const btnDel = document.createElement('button');
                btnDel.textContent = 'X';
                btnDel.className = 'action-btn btn-del';
                btnDel.onclick = () => { if(confirm("למחוק?")) deleteDevice(key); };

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
                        body.innerHTML += `<tr><td>${portNum}</td><td><span class="status-badge ${isOpen ? 'status-open' : 'status-closed'}">${data[key]}</span></td><td class="banner-text">${serviceInfo}</td></tr>`;
                    }
                });
                document.getElementById('scanLoading').classList.add('hidden');
                document.getElementById('scanResults').classList.remove('hidden');
            }
        }
    });
}

const closeScan = document.getElementById('closeAdvModal');
if(closeScan) closeScan.onclick = () => { document.getElementById('advancedScanModal').style.display = 'none'; currentScanningIp = null; };
const clearBtn = document.getElementById('clearDevicesBtn');
if(clearBtn) clearBtn.onclick = () => { if(confirm('לנקות הכל?')) clearDatabase(); };

const loginModal = document.getElementById('loginModal');
if(loginModal) {
    document.getElementById('doLogin').onclick = async () => {
        try { await signInWithEmailAndPassword(auth, document.getElementById('email').value, document.getElementById('password').value); loginModal.style.display = 'none'; } 
        catch(e) { alert("שגיאה: " + e.message); }
    };
    document.getElementById('cancelLogin').onclick = () => loginModal.style.display = 'none';
    const loginMain = document.getElementById('loginBtn'); if(loginMain) loginMain.onclick = () => loginModal.style.display = 'flex';
    const logoutMain = document.getElementById('logoutBtn'); if(logoutMain) logoutMain.onclick = () => signOut(auth);
}

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab).classList.add('active');
    };
});