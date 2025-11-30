// js/firebaseClient.js  — מודול ES נקי (ללא <script>)
// טוען את Firebase מה-CDN (גרסה 10.12.0)

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getDatabase, ref, push, set, onValue, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

/** הגדרות הפרויקט שלך */
const firebaseConfig = {
  apiKey: "AIzaSyBvF4lno_CMn7ygtuXhdgICXS_wB8Q5rFc",
  authDomain: "esp-project-a0d8e.firebaseapp.com",
  databaseURL: "https://esp-project-a0d8e-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "esp-project-a0d8e",
  storageBucket: "esp-project-a0d8e.appspot.com"
};

// אתחול Firebase + Realtime Database
const app = initializeApp(firebaseConfig);
const db  = getDatabase(app);

/** שמירת הודעת "צור קשר" לנתיב /contactMessages/<autoId> */
export async function saveContactMessage(payload) {
  const msgRef = push(ref(db, "contactMessages"));
  await set(msgRef, {
    ...payload,
    createdAt: serverTimestamp()
  });
  return msgRef.key;
}

/** מאזין לשדה /siteStatus (דוגמה לקריאה חיה) */
export function onSiteStatus(callback) {
  const statusRef = ref(db, "siteStatus");
  onValue(statusRef, snap => callback(snap.val()));
}

/** כתיבה לדוגמה ל-/siteStatus (סטטוס אתר/דמו) */
export async function setSiteStatus(status) {
  await set(ref(db, "siteStatus"), status);
}
