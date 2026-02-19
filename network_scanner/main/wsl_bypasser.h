#ifndef WSL_BYPASSER_H
#define WSL_BYPASSER_H

#include <stdint.h>

/**
 * שולח חבילה גולמית (Raw Frame) תוך עקיפת מנגנוני ההגנה של ה-ESP32.
 */
void wsl_bypasser_send_raw_frame(const uint8_t *frame_buffer, int size);

#endif