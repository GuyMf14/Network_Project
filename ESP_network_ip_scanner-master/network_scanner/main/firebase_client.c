#include <string.h>
#include "esp_http_client.h"
#include "esp_log.h"
#include "esp_crt_bundle.h"
#include "cJSON.h"

#include "firebase_client.h"

static const char *TAG = "FIREBASE";

// כתובת ה-Realtime Database שלך (בלי / בסוף!)
#define FIREBASE_DB_URL  "https://esp-project-a0d8e-default-rtdb.europe-west1.firebasedatabase.app"

// מנקה את ה-MAC מסימני : ו- -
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

static void http_put_json(const char *url, const char *json)
{
    esp_http_client_config_t config = {
        .url = url,
        .method = HTTP_METHOD_PUT,
        .crt_bundle_attach = esp_crt_bundle_attach,  // שימוש ב-root CA bundle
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
        int status = esp_http_client_get_status_code(client);
        ESP_LOGI(TAG, "HTTP PUT %s -> %d", url, status);
    } else {
        ESP_LOGE(TAG, "HTTP PUT error: %s", esp_err_to_name(err));
    }

    esp_http_client_cleanup(client);
}

void firebase_send_device(
    const char *ip_str,
    const char *mac_str,
    const char *vendor
)
{
    if (!ip_str || !mac_str) {
        ESP_LOGW(TAG, "ip/mac are null, skipping send");
        return;
    }

    char mac_key[32];
    clean_mac(mac_str, mac_key, sizeof(mac_key));

    // /devices/<mac>.json
    char url[256];
    snprintf(url, sizeof(url), "%s/devices/%s.json", FIREBASE_DB_URL, mac_key);

    cJSON *root = cJSON_CreateObject();
    cJSON_AddStringToObject(root, "ip", ip_str);
    cJSON_AddStringToObject(root, "mac", mac_str);
    if (vendor && vendor[0] != '\0') {
        cJSON_AddStringToObject(root, "vendor", vendor);
    }

    char *json_str = cJSON_PrintUnformatted(root);
    ESP_LOGI(TAG, "Sending to Firebase: %s -> %s", url, json_str);

    http_put_json(url, json_str);

    free(json_str);
    cJSON_Delete(root);
}
