idf_component_register(SRCS 
    "network_scanner_main.c" 
    "public_ip.c" 
    "wifi_connect.c" 
    "firebase_client.c"
    # הקובץ "oled.c" הוסר מהרשימה מכיוון שהוא נמחק והוחלף ע"י Component U8G2

    INCLUDE_DIRS "."
    
    # עדכון התלויות: הוסר i2c (כי הוא בתוך driver) והוסף u8g2
    REQUIRES nvs_flash esp_wifi esp_event esp_http_client json console lwip esp_netif esp-tls driver u8g2
)