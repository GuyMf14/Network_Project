import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js"; 
import { getDatabase, ref, push, set, onValue, remove, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

// --- הגדרות הפרויקט (מקור יחיד) ---
const firebaseConfig = {
  apiKey: "AIzaSyBvF4lno_CMn7ygtuXhdgICXS_wB8Q5rFc", // <--- תוודא שזה המפתח הנכון מהקונסול!
  authDomain: "esp-project-a0d8e.firebaseapp.com",
  databaseURL: "https://esp-project-a0d8e-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "esp-project-a0d8e",
  storageBucket: "esp-project-a0d8e.appspot.com"
};

// אתחול האפליקציה פעם אחת בלבד
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

// ייצוא המשתנים כדי שקבצים אחרים יוכלו להשתמש בהם
export { app, auth, db };

// --- פונקציות עזר (Logic) ---

const DATABASE_URL = firebaseConfig.databaseURL;

export async function sendScanCommand(targetIP) {
    await fetch(`${DATABASE_URL}/commands/scan_target.json`, {
        method: 'PUT',
        body: JSON.stringify(targetIP),
        headers: {'Content-Type': 'application/json'}
    });
}

export async function setScanningStatus(targetIP) {
    const statusData = {
        ip: targetIP,
        status: "Scanning...",
        info: "Waiting for ESP32 response..."
    };
    await fetch(`${DATABASE_URL}/scan_results/last_scan.json`, {
        method: 'PUT',
        body: JSON.stringify(statusData),
        headers: {'Content-Type': 'application/json'}
    });
}

export async function clearDatabase() {
    await fetch(`${DATABASE_URL}/devices.json`, { method: 'DELETE' });
    await fetch(`${DATABASE_URL}/commands/scan_target.json`, { method: 'PUT', body: JSON.stringify("NONE") });
    await fetch(`${DATABASE_URL}/scan_results/last_scan.json`, { method: 'PUT', body: JSON.stringify("NONE") });
    // רענון העמוד כדי לנקות את התצוגה
    location.reload(); 
}

export function onScanResultsUpdate(callback) {
    onValue(ref(db, "scan_results/last_scan"), (snap) => {
        const val = snap.val();
        if (val) callback(val);
    });
}

export function onDevicesUpdate(callback) {
    onValue(ref(db, "devices"), (snap) => {
        const val = snap.val();
        if (val) callback(val);
    });
}

export function onRouterIPUpdate(callback) {
    onValue(ref(db, "Router_IP"), (snap) => {
        callback(snap.val());
    });
}

export async function saveContactMessage(payload) {
    const msgRef = push(ref(db, "contactMessages"));
    await set(msgRef, { ...payload, createdAt: serverTimestamp() });
}