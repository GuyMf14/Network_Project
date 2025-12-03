#include "esp_http_client.h"
#include "esp_log.h"
#include "esp_crt_bundle.h"
#include "cJSON.h"


// ================= PUBLIC IP =================

static const char *PUBLIC_IP_TAG = "PUBLIC_IP";

// באפר לשמירת התשובה מהשרת
static char public_ip_response[128] = {0};
static int  public_ip_response_len = 0;

static esp_err_t public_ip_http_event_handler(esp_http_client_event_t *evt)
{
    switch (evt->event_id) {
    case HTTP_EVENT_ON_DATA:
        // התשובה מאד קצרה, אבל היא יכולה להגיע בכמה חלקים – לכן נוסיף למערך
        if (public_ip_response_len + evt->data_len < sizeof(public_ip_response)) {
            memcpy(public_ip_response + public_ip_response_len, evt->data, evt->data_len);
            public_ip_response_len += evt->data_len;
            public_ip_response[public_ip_response_len] = '\0';
        }
        break;
    default:
        break;
    }
    return ESP_OK;
}

void fetch_and_print_public_ip(void)
{
    public_ip_response_len = 0;
    memset(public_ip_response, 0, sizeof(public_ip_response));

    esp_http_client_config_t config = {
        .url = "https://api.ipify.org?format=json",
        .method = HTTP_METHOD_GET,
        .event_handler = public_ip_http_event_handler,
        .crt_bundle_attach = esp_crt_bundle_attach,  // חשוב ל-HTTPS
    };

    esp_http_client_handle_t client = esp_http_client_init(&config);
    if (client == NULL) {
        ESP_LOGE(PUBLIC_IP_TAG, "Failed to init http client");
        return;
    }

    esp_err_t err = esp_http_client_perform(client);
    if (err == ESP_OK) {
        int status = esp_http_client_get_status_code(client);
        ESP_LOGI(PUBLIC_IP_TAG, "HTTP Status = %d", status);
        ESP_LOGI(PUBLIC_IP_TAG, "Raw response = %s", public_ip_response);

        // צפוי לקבל {"ip":"x.x.x.x"}
        cJSON *root = cJSON_Parse(public_ip_response);
        if (root) {
            cJSON *ip = cJSON_GetObjectItem(root, "ip");
            if (cJSON_IsString(ip) && ip->valuestring != NULL) {
                ESP_LOGI(PUBLIC_IP_TAG, "Public IP of router: %s", ip->valuestring);
            } else {
                ESP_LOGW(PUBLIC_IP_TAG, "JSON does not contain 'ip' string");
            }
            cJSON_Delete(root);
        } else {
            ESP_LOGW(PUBLIC_IP_TAG, "Failed to parse JSON");
        }
    } else {
        ESP_LOGE(PUBLIC_IP_TAG, "HTTP request failed: %s", esp_err_to_name(err));
    }

    esp_http_client_cleanup(client);
}
