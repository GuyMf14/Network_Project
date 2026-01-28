#include <string.h>
#include <stdlib.h>
#include "esp_http_client.h"
#include "esp_log.h"
#include "esp_crt_bundle.h"
#include "cJSON.h"
#include "firebase_client.h"

static const char *TAG = "FIREBASE";

// כתובת ה-Realtime Database שלך (ללא לוכסן בסוף)
#define FIREBASE_DB_URL  "https://esp-project-a0d8e-default-rtdb.europe-west1.firebasedatabase.app"

// --- פונקציות עזר פנימיות ---

static void clean_mac(const char *mac, char *out, size_t out_size) {
    int j = 0;
    for (int i = 0; mac[i] != '\0' && j < (int)out_size - 1; i++) {
        if (mac[i] != ':' && mac[i] != '-' && mac[i] != ' ') {
            out[j++] = mac[i];
        }
    }
    out[j] = '\0';
}

/**
 * מנקה מרכאות כפולות מתחילת וסוף המחרוזת
 * הופך "10.0.0.5" ל- 10.0.0.5
 */
static void strip_quotes(char *str) {
    if (!str) return;
    size_t len = strlen(str);
    if (len < 2) return;
    
    if (str[0] == '"' && str[len - 1] == '"') {
        memmove(str, str + 1, len - 2);
        str[len - 2] = '\0';
    }
}

// --- פונקציות ציבוריות ---

// שליחת נתונים (PUT)
void http_put_json(const char *url, const char *json) {
    esp_http_client_config_t config = {
        .url = url,
        .method = HTTP_METHOD_PUT,
        .crt_bundle_attach = esp_crt_bundle_attach, // חובה ל-HTTPS
        .timeout_ms = 10000,
    };

    esp_http_client_handle_t client = esp_http_client_init(&config);
    if (!client) {
        ESP_LOGE(TAG, "Failed to init http client");
        return;
    }

    esp_http_client_set_header(client, "Content-Type", "application/json");
    esp_http_client_set_post_field(client, json, strlen(json));

    esp_err_t err = esp_http_client_perform(client);
    if (err != ESP_OK) {
        ESP_LOGE(TAG, "HTTP PUT error: %s", esp_err_to_name(err));
    }

    esp_http_client_cleanup(client);
}

// שליחת פרטי מכשיר (ARP)
void firebase_send_device(const char *ip_str, const char *mac_str, const char *vendor) {
    if (!ip_str || !mac_str) return;
    char mac_key[32];
    clean_mac(mac_str, mac_key, sizeof(mac_key));
    char url[256];
    snprintf(url, sizeof(url), "%s/devices/%s.json", FIREBASE_DB_URL, mac_key);

    cJSON *root = cJSON_CreateObject();
    cJSON_AddStringToObject(root, "ip", ip_str);
    cJSON_AddStringToObject(root, "mac", mac_str);
    if (vendor && vendor[0] != '\0') {
        cJSON_AddStringToObject(root, "vendor", vendor);
    }

    char *json_str = cJSON_PrintUnformatted(root);
    http_put_json(url, json_str);
    free(json_str);
    cJSON_Delete(root);
}

// עדכון IP של הראוטר
void firebase_set_router_ip(const char *router_ip) {
    if (!router_ip) return;
    char url[256];
    snprintf(url, sizeof(url), "%s/Router_IP.json", FIREBASE_DB_URL);
    char json_str[64];
    snprintf(json_str, sizeof(json_str), "\"%s\"", router_ip);
    http_put_json(url, json_str);
}

// קריאת נתונים (GET) - הלב של בדיקת הפקודות
char* firebase_get_data(const char *path) {
    char url[256];
    // בניית הכתובת הסופית עם סיומת json
    snprintf(url, sizeof(url), "%s/%s.json", FIREBASE_DB_URL, path);

    // הדפסה ללוג כדי שנוכל לבדוק ב-CMD אם הכתובת נכונה
    ESP_LOGI(TAG, "Requesting URL: %s", url);

    esp_http_client_config_t config = {
        .url = url,
        .method = HTTP_METHOD_GET,
        .crt_bundle_attach = esp_crt_bundle_attach, // אימות SSL של גוגל
        .timeout_ms = 5000,
        .buffer_size = 1024, // באפר מוגדל למניעת קיצוץ מידע
    };

    esp_http_client_handle_t client = esp_http_client_init(&config);
    if (!client) return NULL;

    // הקצאת זיכרון בטוחה לתשובה
    char *response_buffer = calloc(1, 512); 
    if (!response_buffer) {
        esp_http_client_cleanup(client);
        return NULL;
    }

    esp_err_t err = esp_http_client_perform(client);
    
    if (err == ESP_OK) {
        int read_len = esp_http_client_read(client, response_buffer, 511);
        if (read_len > 0) {
            response_buffer[read_len] = '\0';
            
            // ניקוי מרכאות כפולות (למשל "10.0.0.5" -> 10.0.0.5)
            strip_quotes(response_buffer);
            
            // אם קיבלנו "null" (טקסט), זה אומר שהנתיב ריק
            if (strcmp(response_buffer, "null") == 0) {
                strcpy(response_buffer, "NONE");
            }
        } else {
            // אם לא נקרא שום מידע, נחזיר NONE כברירת מחדל
            strcpy(response_buffer, "NONE");
        }
    } else {
        ESP_LOGE(TAG, "HTTP GET failed: %s", esp_err_to_name(err));
        free(response_buffer);
        response_buffer = NULL;
    }

    esp_http_client_cleanup(client);
    return response_buffer; 
}

// עדכון נתון פשוט (String)
void firebase_set_data(const char *path, const char *value) {
    char url[256];
    snprintf(url, sizeof(url), "%s/%s.json", FIREBASE_DB_URL, path);
    
    char json_str[512];
    
    // זיהוי אם זה JSON או סתם מחרוזת
    if (value[0] == '{' || value[0] == '[') {
        snprintf(json_str, sizeof(json_str), "%s", value);
    } else {
        snprintf(json_str, sizeof(json_str), "\"%s\"", value);
    }
    
    http_put_json(url, json_str);
}