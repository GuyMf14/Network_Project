import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js"; 
import { getDatabase, ref, push, set, onValue, remove, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBvF4lno_CMn7ygtuXhdgICXS_wB8Q5rFc", 
  authDomain: "esp-project-a0d8e.firebaseapp.com",
  databaseURL: "https://esp-project-a0d8e-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "esp-project-a0d8e",
  storageBucket: "esp-project-a0d8e.appspot.com"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

export { app, auth, db };

// --- פונקציות שליחה וקריאה ---

export async function sendScanCommand(targetIP) {
    // כותב ל-commands/scan_target
    await set(ref(db, 'commands/scan_target'), targetIP);
}

export async function sendAttackCommand(targetMac) {
    // כותב ל-commands/attack_target
    await set(ref(db, 'commands/attack_target'), targetMac);
}

export async function setScanningStatus(targetIP) {
    const statusData = {
        ip: targetIP,
        status: "Scanning...",
        info: "Waiting for ESP32..."
    };
    await set(ref(db, 'scan_results/last_scan'), statusData);
}

export async function clearDatabase() {
    await remove(ref(db, 'devices'));
    await set(ref(db, 'commands/scan_target'), "NONE");
    await set(ref(db, 'commands/attack_target'), "NONE");
    await set(ref(db, 'scan_results/last_scan'), "NONE");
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