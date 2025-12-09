#pragma once

// שולח ל-Firebase רשומה על מכשיר ברשת
void firebase_send_device(
    const char *ip_str,
    const char *mac_str,
    const char *vendor
);
void firebase_send_device(const char *ip_str, const char *mac_str, const char *vendor);

// פונקציה חדשה לשליחת ה-IP של הראוטר
void firebase_set_router_ip(const char *router_ip);