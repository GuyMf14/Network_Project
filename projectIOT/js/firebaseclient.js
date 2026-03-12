import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js"; 
import { getDatabase, ref, push, set, onValue, remove, update, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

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

// --- פונקציות כתיבה (Commands) ---

export async function sendScanCommand(targetIP) {
    console.log("Sending scan command for:", targetIP);
    await set(ref(db, 'commands/scan_target'), targetIP);
}

export async function sendAttackCommand(targetMac) {
    console.log("Sending attack command for:", targetMac);
    await set(ref(db, 'commands/attack_target'), targetMac);
}

export async function setScanningStatus(targetIP) {
    await set(ref(db, 'scan_results/last_scan'), {
        ip: targetIP,
        status: "Scanning...",
        info: "Waiting for ESP32..."
    });
}

// עדכון שם ידני (כינוי) למכשיר
export async function updateDeviceName(key, newName) {
    await update(ref(db, `devices/${key}`), {
        customName: newName
    });
}

// --- חדש: עדכון יצרן אוטומטי ---
export async function updateDeviceVendor(key, vendorName) {
    await update(ref(db, `devices/${key}`), {
        vendor: vendorName
    });
}

export async function clearDatabase() {
    await remove(ref(db, 'devices'));
    await set(ref(db, 'commands/scan_target'), "NONE");
    await set(ref(db, 'commands/attack_target'), "NONE");
    await set(ref(db, 'scan_results/last_scan'), "NONE");
    location.reload(); 
}

export async function saveContactMessage(payload) {
    const msgRef = push(ref(db, "contactMessages"));
    await set(msgRef, { ...payload, createdAt: serverTimestamp() });
}

export async function deleteDevice(key) {
    await remove(ref(db, `devices/${key}`));
}

// --- פונקציות קריאה (Listeners) ---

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

export function onMessagesUpdate(callback) {
    onValue(ref(db, "contactMessages"), (snap) => {
        callback(snap.val());
    });
}

export function onAttackTargetUpdate(callback) {
    onValue(ref(db, "commands/attack_target"), (snap) => {
        callback(snap.val());
    });
}