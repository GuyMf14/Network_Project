#pragma once

// שולח ל-Firebase רשומה על מכשיר ברשת
void firebase_send_device(
    const char *ip_str,
    const char *mac_str,
    const char *vendor
);
