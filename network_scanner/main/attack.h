#ifndef ATTACK_H
#define ATTACK_H

#include <stdint.h>
#include "esp_wifi.h"

// מבנה פשוט שמגדיר את יעד ההתקפה
typedef struct {
    uint8_t target_mac[6];
    uint8_t ap_mac[6]; // BSSID
    uint8_t channel;
} attack_target_t;

/**
 * פונקציה שמבצעת את התקפת ה-DoS (Deauth)
 * היא מטפלת לבד במעבר למצב Promiscuous, שליחת המנות וחזרה למצב רגיל.
 */
void attack_dos_start(attack_target_t *target, int duration_seconds);

#endif