#include "wsl_bypasser.h"
#include "esp_wifi.h"
#include "esp_log.h"

// --- זה הקסם: דריסת הפונקציה הפנימית של הדרייבר ---
// הפונקציה הזו תחליף את הפונקציה המקורית שבודקת אם המנות חוקיות.
// החזרה של 0 אומרת "הכל תקין, תשלח את המנה".
int ieee80211_raw_frame_sanity_check(int32_t arg, int32_t arg2, int32_t arg3){
    return 0; 
}

void wsl_bypasser_send_raw_frame(const uint8_t *frame_buffer, int size){
    // שליחה דרך ממשק ה-Station (היחיד שפעיל אצלך)
    // ה-false בסוף אומר "אל תצפה ל-ACK" (לא קריטי בהתקפות)
    esp_err_t err = esp_wifi_80211_tx(WIFI_IF_STA, frame_buffer, size, false);
    
    if (err != ESP_OK) {
        // במידה ויש שגיאה אחרת (לא 0c0), נרצה לדעת עליה
        // ESP_LOGE("WSL", "Send Error: %s", esp_err_to_name(err));
    }
}