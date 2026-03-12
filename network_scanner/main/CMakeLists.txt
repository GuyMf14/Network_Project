idf_component_register(SRCS "network_scanner_main.c" 
                            "public_ip.c" 
                            "wifi_connect.c" 
                            "firebase_client.c"
                            "attack.c"
                            "wsl_bypasser.c"
                       INCLUDE_DIRS "."
                       REQUIRES nvs_flash esp_wifi esp_event esp_http_client json console lwip esp_netif esp-tls driver u8g2 mdns)

# שורה זו מאפשרת לדרוס פונקציות קיימות (כמו זו של הדרייבר) עם הפונקציה שלנו
# התחביר המדויק שהלינקר (ld) מצפה לו
target_link_libraries(${COMPONENT_LIB} "-Wl,-z,muldefs")