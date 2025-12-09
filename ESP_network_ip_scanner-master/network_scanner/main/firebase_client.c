#include <string.h>
#include "esp_http_client.h"
#include "esp_log.h"
#include "esp_crt_bundle.h"
#include "cJSON.h"
#include "firebase_client.h"

static const char *TAG = "FIREBASE";

// כתובת ה-Realtime Database שלך
#define FIREBASE_DB_URL  "https://esp-project-a0d8e-default-rtdb.europe-west1.firebasedatabase.app"

// פונקציית עזר לניקוי ה-MAC
static void clean_mac(const char *mac, char *out, size_t out_size)
{
    int j = 0;
    for (int i = 0; mac[i] != '\0' && j < (int)out_size - 1; i++) {
        if (mac[i] != ':' && mac[i] != '-' && mac[i] != ' ') {
            out[j++] = mac[i];
        }
    }
    out[j] = '\0';
}

// פונקציית עזר לביצוע HTTP PUT
static void http_put_json(const char *url, const char *json)
{
    esp_http_client_config_t config = {
        .url = url,
        .method = HTTP_METHOD_PUT,
        .crt_bundle_attach = esp_crt_bundle_attach,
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
    if (err == ESP_OK) {
        ESP_LOGI(TAG, "Sent to Firebase: %s", url);
    } else {
        ESP_LOGE(TAG, "HTTP PUT error: %s", esp_err_to_name(err));
    }

    esp_http_client_cleanup(client);
}

// שליחת מכשיר שנמצא (כמו מקודם)
void firebase_send_device(const char *ip_str, const char *mac_str, const char *vendor)
{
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

// --- הפונקציה החדשה לשליחת ה-IP של הראוטר ---
void firebase_set_router_ip(const char *router_ip)
{
    if (!router_ip) return;

    char url[256];
    // נשמור את זה בנתיב /Router_IP.json
    snprintf(url, sizeof(url), "%s/Router_IP.json", FIREBASE_DB_URL);

    // נכין מחרוזת JSON פשוטה המכילה את ה-IP בתוך מרכאות
    char json_str[64];
    snprintf(json_str, sizeof(json_str), "\"%s\"", router_ip);

    ESP_LOGI(TAG, "Updating Router IP in Firebase...");
    http_put_json(url, json_str);
}