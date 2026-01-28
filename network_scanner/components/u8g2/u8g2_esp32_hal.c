#include "u8g2.h"
#include "driver/i2c.h"
#include "u8g2_esp32_hal.h"
#include "esp_log.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

static const char *TAG = "U8G2_HAL";
static u8g2_esp32_hal_t u8g2_esp32_hal_data;

void u8g2_esp32_hal_init(u8g2_esp32_hal_t u8g2_esp32_hal_t_data) {
    u8g2_esp32_hal_data = u8g2_esp32_hal_t_data;
}

uint8_t u8g2_esp32_i2c_byte_cb(u8x8_t *u8x8, uint8_t msg, uint8_t arg_int, void *arg_ptr) {
    ESP_LOGD(TAG, "i2c_byte_cb: Started");
    static i2c_cmd_handle_t cmd;

    switch (msg) {
    case U8X8_MSG_BYTE_INIT:
        if (u8g2_esp32_hal_data.sda_pin == -1 || u8g2_esp32_hal_data.scl_pin == -1) {
            ESP_LOGE(TAG, "I2C pins not set");
            return 0;
        }
        // I2C driver init is usually done in app_main, so this is just a confirmation
        break;
    case U8X8_MSG_BYTE_SET_DC:
        // Not used in I2C
        break;
    case U8X8_MSG_BYTE_START_TRANSFER:
        cmd = i2c_cmd_link_create();
        i2c_master_start(cmd);
        i2c_master_write_byte(cmd, u8x8_GetI2CAddress(u8x8) | I2C_MASTER_WRITE, true);
        break;
    case U8X8_MSG_BYTE_SEND:
        i2c_master_write(cmd, (uint8_t *)arg_ptr, arg_int, true);
        break;
    case U8X8_MSG_BYTE_END_TRANSFER:
        i2c_master_stop(cmd);
        i2c_master_cmd_begin(I2C_NUM_0, cmd, pdMS_TO_TICKS(10));
        i2c_cmd_link_delete(cmd);
        break;
 
    default:
        return 0;
    }
    return 1;
}

uint8_t u8g2_esp32_gpio_and_delay_cb(u8x8_t *u8x8, uint8_t msg, uint8_t arg_int, void *arg_ptr) {
    switch (msg) {
    case U8X8_MSG_DELAY_NANO:
        break;
    case U8X8_MSG_DELAY_100NANO:
        break;
    case U8X8_MSG_DELAY_10MICRO:
        ets_delay_us(10);
        break;
    case U8X8_MSG_DELAY_MILLI:
        vTaskDelay(pdMS_TO_TICKS(arg_int));
        break;
    case U8X8_MSG_DELAY_I2C:
        ets_delay_us(arg_int);
        break;
    case U8X8_MSG_GPIO_I2C_CLOCK:
    case U8X8_MSG_GPIO_I2C_DATA:
        // Pins controlled by I2C driver, not by GPIO directly
        break;
    default:
        return 0;
    }
    return 1;
}