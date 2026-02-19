#pragma once

/**
 * שולח ל-Firebase רשומה על מכשיר שנמצא בסריקה (ARP)
 * @param ip_str ה-IP של המכשיר
 * @param mac_str כתובת ה-MAC
 * @param vendor יצרן המכשיר
 */
void firebase_send_device(const char *ip_str, const char *mac_str, const char *vendor);

/**
 * מעדכן את ה-IP הציבורי של הראוטר ב-Firebase
 * @param router_ip הכתובת הציבורית
 */
void firebase_set_router_ip(const char *router_ip);

/**
 * מבצע HTTP PUT של מחרוזת JSON לנתיב מסוים (משמש גם לסריקת פורטים)
 * @param url הכתובת המלאה לשליחה
 * @param json גוף ההודעה בפורמט JSON
 */
void http_put_json(const char *url, const char *json);

/**
 * קורא נתונים מנתיב מסוים ב-Firebase (משמש לקבלת פקודות מהאתר)
 * @param path הנתיב ב-Firebase (ללא כתובת השרת)
 * @return מחרוזת דינמית (יש לבצע free() לאחר השימוש) או NULL במקרה של כישלון
 */
char* firebase_get_data(const char *path);

/**
 * מעדכן ערך מחרוזת פשוט בנתיב מסוים (משמש לאיפוס פקודות)
 * @param path הנתיב ב-Firebase
 * @param value הערך לכתיבה (הפונקציה תוסיף לו מרכאות אוטומטית)
 */
void firebase_set_data(const char *path, const char *value);