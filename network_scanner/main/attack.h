#ifndef ATTACK_H
#define ATTACK_H

#include <stdint.h>

typedef struct {
    uint8_t target_mac[6];
    uint8_t ap_mac[6];
    uint8_t channel;
} attack_target_t;

/**
 * מבצע התקפת Deauth (DoS)
 * מנתק את ה-WiFi, מבצע הזרקת מנות, ומתחבר מחדש.
 */
void attack_dos_start(attack_target_t *target, int duration_seconds);

#endif