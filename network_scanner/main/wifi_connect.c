/* WiFi station Example - Updated for Attack Compatibility */
#include <string.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/event_groups.h"
#include "esp_system.h"
#include "esp_wifi.h"
#include "esp_event.h"
#include "esp_log.h"
#include "nvs_flash.h"
#include "driver/gpio.h"
#include "lwip/err.h"
#include "lwip/sys.h"
#include "wifi_connect.h" // החיבור לקובץ ה-Header החדש

#define BLINK_GPIO 2
#define EXAMPLE_ESP_WIFI_SSID      "Hadas"
#define EXAMPLE_ESP_WIFI_PASS      "Tp-0525555470"
#define EXAMPLE_ESP_MAXIMUM_RETRY  50  // תוקן מ-'50' ל-50

// globals
int led_status = 0;
SemaphoreHandle_t wifi_led_mutex;

// המשתנה החדש למניעת קריסות בזמן התקפה
bool g_is_attacking = false;

/* FreeRTOS event group to signal when we are connected*/
static EventGroupHandle_t s_wifi_event_group;

#define WIFI_CONNECTED_BIT BIT0
#define WIFI_FAIL_BIT      BIT1

static const char *TAG = "wifi station";
static int s_retry_num = 0;

void toggle_led(){
    if (led_status == 0){
        led_status = 1;
        gpio_set_level(BLINK_GPIO, 1);
    } else {
        led_status = 0;
        gpio_set_level(BLINK_GPIO, 0); 
    }
}

void turn_led_on(){
    gpio_set_level(BLINK_GPIO, 1);
}

void turn_led_off(){
    gpio_set_level(BLINK_GPIO, 0);
}

static void event_handler(void* arg, esp_event_base_t event_base,
                                int32_t event_id, void* event_data)
{
    // --- התיקון הקריטי: אם אנחנו תוקפים, אל תנסה להתחבר מחדש! ---
    if (g_is_attacking) {
        return; 
    }

    if (event_base == WIFI_EVENT && event_id == WIFI_EVENT_STA_START) {
        esp_wifi_connect();
    } else if (event_base == WIFI_EVENT && event_id == WIFI_EVENT_STA_DISCONNECTED) {
        if (s_retry_num < EXAMPLE_ESP_MAXIMUM_RETRY) {
            esp_wifi_connect();
            s_retry_num++;
            ESP_LOGI(TAG, "retry to connect to the AP");
        } else {
            xEventGroupSetBits(s_wifi_event_group, WIFI_FAIL_BIT);
        }
        ESP_LOGI(TAG,"connect to the AP fail");
    } else if (event_base == IP_EVENT && event_id == IP_EVENT_STA_GOT_IP) {
        ip_event_got_ip_t* event = (ip_event_got_ip_t*) event_data;
        ESP_LOGI(TAG, "got ip:" IPSTR, IP2STR(&event->ip_info.ip));
        s_retry_num = 0;
        xEventGroupSetBits(s_wifi_event_group, WIFI_CONNECTED_BIT);
    }
}

static void wifi_led_connecting(void *pvParameters){
    while(xSemaphoreTake(wifi_led_mutex, NULL) == pdFALSE) { 
        toggle_led();
        vTaskDelay(50 / portTICK_PERIOD_MS);
    }
    vSemaphoreDelete(wifi_led_mutex);
    vTaskDelete(NULL);
}

void wifi_init_sta(void)
{
    //init led for wifi monitoring
    gpio_pad_select_gpio(BLINK_GPIO);
    gpio_set_direction(BLINK_GPIO, GPIO_MODE_OUTPUT);
    ESP_LOGI(TAG, "*******starting WIFI*********");

    wifi_led_mutex = xSemaphoreCreateMutex();
    if (wifi_led_mutex != NULL){
        xSemaphoreTake(wifi_led_mutex, ( TickType_t ) 10);
    }
    TaskHandle_t wifi_led_handle = NULL;
    xTaskCreate(&wifi_led_connecting, "wifi_led_connecting", 4096, NULL, 5, &wifi_led_handle);

    //wifi code
    s_wifi_event_group = xEventGroupCreate();
    
    ESP_ERROR_CHECK(esp_netif_init());
    ESP_ERROR_CHECK(esp_event_loop_create_default());
    esp_netif_create_default_wifi_sta();

    wifi_init_config_t cfg = WIFI_INIT_CONFIG_DEFAULT();
    ESP_ERROR_CHECK(esp_wifi_init(&cfg));

    esp_event_handler_instance_t instance_any_id;
    esp_event_handler_instance_t instance_got_ip;
    ESP_ERROR_CHECK(esp_event_handler_instance_register(WIFI_EVENT,
                                                        ESP_EVENT_ANY_ID,
                                                        &event_handler,
                                                        NULL,
                                                        &instance_any_id));
    ESP_ERROR_CHECK(esp_event_handler_instance_register(IP_EVENT,
                                                        IP_EVENT_STA_GOT_IP,
                                                        &event_handler,
                                                        NULL,
                                                        &instance_got_ip));

   wifi_config_t wifi_config = {
        .sta = {
            .ssid = EXAMPLE_ESP_WIFI_SSID,
            .password = EXAMPLE_ESP_WIFI_PASS,
            .threshold.authmode = WIFI_AUTH_OPEN, // <--- התיקון
        },
    };
    ESP_ERROR_CHECK(esp_wifi_set_mode(WIFI_MODE_STA) );
    ESP_ERROR_CHECK(esp_wifi_set_config(ESP_IF_WIFI_STA, &wifi_config) );
    ESP_ERROR_CHECK(esp_wifi_start() );

    ESP_LOGI(TAG, "wifi_init_sta finished.");

    EventBits_t bits = xEventGroupWaitBits(s_wifi_event_group,
            WIFI_CONNECTED_BIT | WIFI_FAIL_BIT,
            pdFALSE,
            pdFALSE,
            portMAX_DELAY);

    if (bits & WIFI_CONNECTED_BIT) {
        xSemaphoreGive(wifi_led_mutex);
        ESP_LOGI(TAG, "connected to SSID: %s",EXAMPLE_ESP_WIFI_SSID);
        turn_led_on();
    } else if (bits & WIFI_FAIL_BIT) {
        xSemaphoreGive(wifi_led_mutex);
        ESP_LOGI(TAG, "Failed to connect to SSID: %s",EXAMPLE_ESP_WIFI_SSID);
        turn_led_off();
    } else {
        xSemaphoreGive(wifi_led_mutex);
        ESP_LOGE(TAG, "UNEXPECTED EVENT");
        turn_led_off();
    }
}