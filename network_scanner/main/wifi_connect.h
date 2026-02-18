#ifndef WIFI_CONNECT_H
#define WIFI_CONNECT_H

#include "esp_err.h"
#include <stdbool.h>

// דגל גלובלי: כשהוא true, המערכת לא תנסה להתחבר מחדש אוטומטית
extern bool g_is_attacking; 

void wifi_init_sta(void);

#endif