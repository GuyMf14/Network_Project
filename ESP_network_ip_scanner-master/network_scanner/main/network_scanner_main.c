#include <string.h>
#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/event_groups.h"
#include "esp_system.h"
#include "esp_wifi.h"
#include "esp_event.h"
#include "esp_log.h"
#include "nvs_flash.h"
#include "esp_http_client.h"
#include "esp_tls.h"
#include "cJSON.h"
#include "lwip/etharp.h"
#include "lwip/ip4_addr.h"
#include "lwip/inet.h"
#include "tcpip_adapter.h"
#include "esp_netif.h"
#include "driver/gpio.h"
#include "driver/i2c.h"

// --- ספריות הפרויקט והדרייבר (U8G2) ---
#include "wifi_connect.h"
#include "firebase_client.h"
#include "public_ip.h"
#include "u8g2.h"
#include "u8g2_esp32_hal.h"

#define MAC_LOOKUP_SERVER_ADDRESS "https://api.macaddress.io/v1/apiKey=put_your_api_key_here&search="
#define MAX_VENDOR_NAME_SIZE 100
static const char *TAG = "Network_Scanner";

// --- הגדרות I2C ---
#define I2C_MASTER_SCL_IO 22
#define I2C_MASTER_SDA_IO 21
#define I2C_MASTER_NUM    I2C_NUM_0
#define I2C_MASTER_FREQ_HZ 400000

// --- אובייקטים גלובליים והצהרות לפונקציות ---
u8g2_t u8g2;
cJSON *arp_table_json;
void get_vendor_from_mac(char* mac, char* vendor);
void print_arp_table();
void read_arp_table(char * from_ip, int read_from, int read_to);
void send_arp(char * from_ip);
void firebase_send_device(const char *ip, const char *mac, const char *vendor);
void firebase_set_router_ip(const char *ip);
const char *fetch_public_ip(void);
void wifi_init_sta(void);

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

// --- פונקציות עזר: לוגיקת סריקה ופיירבייס (היכולה לגרום לשגיאת התווים הזרים, אך חיונית) ---

void get_vendor_from_mac(char* mac, char* vendor){
    char r_url[512];
    sprintf(r_url, "%s%s", MAC_LOOKUP_SERVER_ADDRESS, mac);

    esp_http_client_config_t config = {
        .url = r_url,
        .timeout_ms = 30000,
    };
    esp_http_client_handle_t client = esp_http_client_init(&config);
    if (esp_http_client_perform(client) == ESP_OK) {
        esp_http_client_read(client, vendor, MAX_VENDOR_NAME_SIZE);
    }
    esp_http_client_cleanup(client);
}

void print_arp_table(){
    ESP_LOGI(TAG, "Printing ARP table");
    for (char i = 1; i < 255; i++) {
        char entry_name[10];
        itoa(i, entry_name, 10);
        cJSON *entry = cJSON_GetObjectItem(arp_table_json, entry_name);
        if (entry!= NULL){
            printf("IP: %s | MAC: %s\n", 
                       cJSON_GetObjectItem(entry, "ip")->valuestring,
                       cJSON_GetObjectItem(entry, "mac")->valuestring);
        }
    }
}

void read_arp_table(char * from_ip, int read_from, int read_to){
    for (int i = read_from; i <= read_to; i++) {
        char test[32];
        sprintf(test, "%s%d", from_ip, i);
        
        ip_addr_t test_ip; 
        ipaddr_aton(test, &test_ip);

        ip4_addr_t *ipaddr_ret = NULL;
        struct eth_addr *eth_ret = NULL;

        if (etharp_find_addr(NULL, (ip4_addr_t*)&test_ip, &eth_ret, (const ip4_addr_t**)&ipaddr_ret) >= 0) {
            const char *ip_str = ipaddr_ntoa(&test_ip);
            ESP_LOGI(TAG, "Device Found: %s", ip_str);

            cJSON *entry;
            char entry_name[10];
            char mac[20];
            char vendor[MAX_VENDOR_NAME_SIZE + 1] = {0};

            sprintf(mac, "%02X:%02X:%02X:%02X:%02X:%02X",
                        eth_ret->addr[0], eth_ret->addr[1], eth_ret->addr[2],
                        eth_ret->addr[3], eth_ret->addr[4], eth_ret->addr[5]);

            get_vendor_from_mac(mac, vendor);

            itoa(i, entry_name, 10);
            cJSON_AddItemToObject(arp_table_json, entry_name, entry = cJSON_CreateObject());
            cJSON_AddStringToObject(entry, "ip", ip_str);
            cJSON_AddStringToObject(entry, "mac", mac);
            cJSON_AddStringToObject(entry, "vendor", vendor);
            firebase_send_device(ip_str, mac, vendor);
        }
    }
}

void send_arp(char * from_ip){
    ESP_LOGI(TAG, "Scanning network...");

    const TickType_t xDelay = (50) / portTICK_PERIOD_MS;
    void * netif = NULL;
    tcpip_adapter_get_netif(0, &netif);
    struct netif *netif_interface = (struct netif *)netif;
    
    int counter = 0;
    int read_from = 1;
    
    for (char i = 1; i < 255; i++) {
        if (counter > 9){
            read_arp_table(from_ip, read_from, read_from + 9);
            read_from += 10;
            counter = 0;
        }
        char test[32];
        sprintf(test, "%s%d", from_ip, i);
        
        ip_addr_t test_ip;
        ipaddr_aton(test, &test_ip);
        
        etharp_request(netif_interface, (ip4_addr_t*)&test_ip);
        
        vTaskDelay( xDelay );
        counter++;
    }
    read_arp_table(from_ip, read_from, 255);
}


// --- המשימה הראשית: סריקה, פיירבייס, ותצוגת IP ציבורי (משתמש ב-U8G2) ---
static void scanner_task(void *pvParameters)
{
    char *public_ip = NULL;
    char ip_prefix[16];

    // ... (קוד יצירת ip_prefix נשאר ללא שינוי, יש לשמור אותו מהבלוק הקודם) ...

    // קבלת כתובת ה-LAN הפנימית כדי לדעת איזה Range לסרוק
    tcpip_adapter_ip_info_t ip_info;
    tcpip_adapter_get_ip_info(0, &ip_info);
    char my_lan_ip[16];
    strcpy(my_lan_ip, ip4addr_ntoa(&ip_info.ip));

    // יצירת ה-Prefix לסריקה (לדוגמה: 10.0.0.)
    char *last_dot = strrchr(my_lan_ip, '.');
    if (last_dot) {
        strncpy(ip_prefix, my_lan_ip, last_dot - my_lan_ip + 1);
        ip_prefix[last_dot - my_lan_ip + 1] = '\0'; // הוספת סיום מחרוזת
    } else {
        strcpy(ip_prefix, "192.168.1."); // ברירת מחדל אם נכשל
    }

    ESP_LOGI(TAG, "Starting scan for network prefix: %s", ip_prefix);
    vTaskDelay(pdMS_TO_TICKS(5000)); // המתנה קצרה

    while (1) {
        // --- 1. השגת הכתובת החיצונית ועדכון OLED/Firebase ---
        public_ip = (char *)fetch_public_ip();

        if (public_ip != NULL && strlen(public_ip) > 0) {
            
            // --- תצוגת OLED עם הפונט הבטוח (6x10) ---
            u8g2_ClearBuffer(&u8g2);

            // שורה 1: כותרת קטנה וברורה (X=5)
            u8g2_SetFont(&u8g2, u8g2_font_6x10_tf); 
            u8g2_DrawStr(&u8g2, 5, 15, "Routers public ip:"); // X=5, Y=15

            // שורה 2: ה-IP (אותו פונט, X=5)
            u8g2_DrawStr(&u8g2, 5, 35, public_ip); // X=5, Y=35
            
            // שורה 3: סטטוס הסריקה
            u8g2_SetFont(&u8g2, u8g2_font_5x7_tf);
            u8g2_DrawStr(&u8g2, 5, 60, "Aviel Boss"); 
            
            u8g2_SendBuffer(&u8g2);

            // שליחה לפיירבייס
            firebase_set_router_ip(public_ip);

        } else {
            // הצגת שגיאה על המסך אם ה-IP החיצוני נכשל
            u8g2_ClearBuffer(&u8g2);
            u8g2_SetFont(&u8g2, u8g2_font_helvR14_tr);
            u8g2_DrawStr(&u8g2, 0, 30, "IP Fetch Error!");
            u8g2_SendBuffer(&u8g2);
        }

        // --- 2. סריקת הרשת הפנימית ---
        ESP_LOGI(TAG, "Initiating ARP Broadcast...");
        send_arp(ip_prefix);

        // המתנה של 60 שניות עד הסריקה הבאה
        vTaskDelay(pdMS_TO_TICKS(60000));
    }
}

// --- פונקציית main ---
void app_main()
{
    // 1. אתחול NVS
    esp_err_t ret = nvs_flash_init();
    if (ret == ESP_ERR_NVS_NO_FREE_PAGES || ret == ESP_ERR_NVS_NEW_VERSION_FOUND) {
        ESP_ERROR_CHECK(nvs_flash_erase());
        ret = nvs_flash_init();
    }
    ESP_ERROR_CHECK(ret);

    // 2. אתחול I2C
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

    // 4. חיבור ל-WiFi
    wifi_init_sta();

    // 5. הפעלת הלוגיקה הראשית
    xTaskCreate(&scanner_task, "scanner_task", 8192, NULL, 5, NULL);
}