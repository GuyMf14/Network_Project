#include <string.h>
#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_system.h"
#include "esp_log.h"
#include "nvs_flash.h"
#include "esp_wifi.h"
#include "esp_event.h"
#include "driver/gpio.h"
#include "driver/i2c.h"

// --- ספריות הפרויקט ---
// וודא שיש לך את הקבצים האלו או שהפונקציות מוצהרות כאן
#include "u8g2.h"
#include "u8g2_esp32_hal.h"

// --- הגדרות I2C ---
#define I2C_MASTER_SCL_IO 22    // הפין שהגדרת ב-menuconfig
#define I2C_MASTER_SDA_IO 21    // הפין שהגדרת ב-menuconfig
#define I2C_MASTER_NUM    I2C_NUM_0
#define I2C_MASTER_FREQ_HZ 400000

static const char *TAG = "MAIN_APP";

// --- אובייקט מסך גלובלי ---
u8g2_t u8g2;

// --- הצהרות לפונקציות חיצוניות ---
// (אני מצהיר עליהן כאן למקרה שאין לך קובץ .h מסודר לכל אחת)
void wifi_init_sta(void); 
char* fetch_public_ip(void); // חייבת להחזיר char* מוקצה דינאמית או סטטי
void firebase_set_router_ip(const char *ip);

// --- אתחול I2C חומרה ---
static void i2c_master_init(void) {
    i2c_config_t conf = {
        .mode = I2C_MODE_MASTER,
        .sda_io_num = I2C_MASTER_SDA_IO,
        .scl_io_num = I2C_MASTER_SCL_IO,
        .sda_pullup_en = GPIO_PULLUP_ENABLE,
        .scl_pullup_en = GPIO_PULLUP_ENABLE,
        .master.clk_speed = I2C_MASTER_FREQ_HZ,
    };
    i2c_param_config(I2C_MASTER_NUM, &conf);
    i2c_driver_install(I2C_MASTER_NUM, conf.mode, 0, 0, 0);
}

// --- המשימה הראשית: סריקה, תצוגה ושליחה ---
static void scanner_task(void *pvParameters)
{
    char *public_ip = NULL;

    // 1. המתנה לחיבור ראשוני לרשת (פשוט נמתין כמה שניות שה-Wifi יתייצב)
    vTaskDelay(pdMS_TO_TICKS(5000));

    while (1) {
        ESP_LOGI(TAG, "Fetching Public IP...");
        
        // --- שלב א: השגת הכתובת החיצונית ---
        // הפונקציה הזו צריכה לגלוש ל-api.ipify.org או similar
        public_ip = fetch_public_ip(); 

        if (public_ip != NULL) {
            ESP_LOGI(TAG, "Public IP Found: %s", public_ip);

            // --- שלב ב: תצוגה על המסך ---
            u8g2_ClearBuffer(&u8g2);
            
            // כותרת קטנה
            u8g2_SetFont(&u8g2, u8g2_font_6x10_tf);
            u8g2_DrawStr(&u8g2, 0, 10, "Router Public IP:");
            
            // ה-IP בגדול
            u8g2_SetFont(&u8g2, u8g2_font_helvB14_tr); // פונט מודגש וגדול
            u8g2_DrawStr(&u8g2, 0, 35, public_ip);
            
            // סטטוס
            u8g2_SetFont(&u8g2, u8g2_font_5x7_tf);
            u8g2_DrawStr(&u8g2, 0, 60, "Sent to Firebase [V]");
            
            u8g2_SendBuffer(&u8g2);

            // --- שלב ג: שליחה לפיירבייס ---
            firebase_set_router_ip(public_ip);

            // שחרור זיכרון אם הפונקציה הקצתה אותו (תלוי במימוש שלך של fetch_public_ip)
            // free(public_ip); 
        } else {
            ESP_LOGE(TAG, "Failed to get Public IP");
            
            // הצגת שגיאה על המסך
            u8g2_ClearBuffer(&u8g2);
            u8g2_SetFont(&u8g2, u8g2_font_helvR14_tr);
            u8g2_DrawStr(&u8g2, 0, 30, "IP Error!");
            u8g2_SendBuffer(&u8g2);
        }

        // המתנה של 60 שניות עד הסריקה הבאה (כדי לא להעמיס)
        vTaskDelay(pdMS_TO_TICKS(60000));
    }
}

void app_main()
{
    // 1. אתחול NVS
    esp_err_t ret = nvs_flash_init();
    if (ret == ESP_ERR_NVS_NO_FREE_PAGES || ret == ESP_ERR_NVS_NEW_VERSION_FOUND) {
        ESP_ERROR_CHECK(nvs_flash_erase());
        ret = nvs_flash_init();
    }
    ESP_ERROR_CHECK(ret);

    // 2. אתחול I2C (חובה)
    i2c_master_init();

    // 3. אתחול מסך OLED U8G2
    u8g2_esp32_hal_t u8g2_hal = {
        .sda_pin = I2C_MASTER_SDA_IO,
        .scl_pin = I2C_MASTER_SCL_IO,
    };
    u8g2_esp32_hal_init(u8g2_hal);

    u8g2_Setup_sh1106_i2c_128x64_noname_f(
        &u8g2,
        U8G2_R0, // ללא סיבוב
        u8g2_esp32_i2c_byte_cb,
        u8g2_esp32_gpio_and_delay_cb
    );

    u8g2_InitDisplay(&u8g2);
    u8g2_SetPowerSave(&u8g2, 0); 
    u8g2_ClearDisplay(&u8g2);

    // תצוגת פתיחה
    u8g2_SetFont(&u8g2, u8g2_font_helvR14_tr);
    u8g2_DrawStr(&u8g2, 5, 35, "Connecting...");
    u8g2_SendBuffer(&u8g2);

    // 4. התחברות ל-WiFi
    wifi_init_sta();

    // 5. הפעלת הלוגיקה הראשית
    xTaskCreate(scanner_task, "scanner_task", 8192, NULL, 5, NULL);
}