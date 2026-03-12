// קובץ מסד נתונים מקומי מורחב - גרסת "ULTRA"
// מכיל מאות קידומות נפוצות לזיהוי מהיר ללא אינטרנט

export const LOCAL_MAC_DB = {
// ==========================================
    // 🎯 Custom / Known Devices (Full MAC)
    // ==========================================
    "2C:3B:70:E5:F2:8F": "Guy's PC",
    "38:65:B2:11:30:35": "Guy's Iphone",
    "70:F9:4A:15:91:92": "Guy's iPad",
    "F0:D7:93:F0:4F:62": "Yaeli's iPhone", 
    "B0:44:9C:02:89:AB": "Yale Camera D6PF1000W9", // המצלמה הספציפית שלך
    
    // ==========================================
    // 🏢 Vendors (OUI / Prefixes)
    // ==========================================
    "B0:44:9C": "Yale Smart Camera", // קידומת כללית ליצרן
    // ==========================================
    // 🍎 Apple (iPhones, iPads, Macs, Watches, Apple TV)
    // הערה: מכשירי אפל משתמשים ב-"Private Address" כברירת מחדל
    // ==========================================
    "D4:CF:F9": "Apple", "A0:4A:5E": "Apple", "BC:04:35": "Apple", "F0:D4:15": "Apple",
    "00:17:F2": "Apple", "00:19:E3": "Apple", "00:1B:63": "Apple", "00:1C:B3": "Apple",
    "00:1D:4F": "Apple", "00:1E:52": "Apple", "00:1F:5B": "Apple", "00:21:E9": "Apple",
    "00:22:41": "Apple", "00:23:12": "Apple", "00:23:32": "Apple", "00:23:6C": "Apple",
    "00:23:DF": "Apple", "00:24:36": "Apple", "00:25:00": "Apple", "00:25:4B": "Apple",
    "00:25:BC": "Apple", "00:26:08": "Apple", "00:26:4A": "Apple", "00:26:B0": "Apple",
    "30:13:8B": "Apple", "2C:3B:70": "Apple", "AE:03:EE": "Apple", "34:36:3B": "Apple",
    "34:A3:95": "Apple", "34:C0:59": "Apple", "38:F9:D3": "Apple", "3C:07:54": "Apple",
    "3C:D0:F8": "Apple", "40:30:04": "Apple", "40:33:1A": "Apple", "40:4D:7F": "Apple",
    "40:6C:8F": "Apple", "40:98:AD": "Apple", "40:A6:D9": "Apple", "40:B3:95": "Apple",
    "40:D3:2D": "Apple", "44:00:10": "Apple", "44:2A:60": "Apple", "44:4C:0C": "Apple",
    "44:D8:84": "Apple", "48:43:7C": "Apple", "48:74:6E": "Apple", "48:A9:1C": "Apple",
    "48:BF:6B": "Apple", "48:D7:05": "Apple", "48:E9:F1": "Apple", "4C:32:75": "Apple",
    "4C:57:CA": "Apple", "4C:8D:79": "Apple", "4C:B1:99": "Apple", "50:BC:96": "Apple",
    "54:26:96": "Apple", "54:83:3B": "Apple", "54:99:63": "Apple", "54:AE:27": "Apple",
    "54:E4:3A": "Apple", "58:1F:AA": "Apple", "58:55:CA": "Apple", "58:B0:35": "Apple",
    "5C:59:48": "Apple", "5C:95:AE": "Apple", "5C:96:56": "Apple", "5C:97:F3": "Apple",
    "60:03:08": "Apple", "60:33:4B": "Apple", "60:60:1F": "Apple", "60:8C:4A": "Apple",
    "60:9A:C1": "Apple", "60:A3:7D": "Apple", "60:C5:47": "Apple", "60:D9:C7": "Apple",
    "60:F4:45": "Apple", "60:FA:CD": "Apple", "64:20:0C": "Apple", "64:70:33": "Apple",
    "64:76:BA": "Apple", "64:9A:BE": "Apple", "64:A3:CB": "Apple", "64:B9:E8": "Apple",
    "64:E6:82": "Apple", "68:09:27": "Apple", "68:5B:35": "Apple", "68:64:4B": "Apple",
    "68:A8:6D": "Apple", "68:AE:20": "Apple", "68:D9:3C": "Apple", "68:EF:43": "Apple",
    "68:FE:F7": "Apple", "6C:3E:6D": "Apple", "6C:40:08": "Apple", "6C:70:9B": "Apple",
    "6C:72:E7": "Apple", "6C:8D:C1": "Apple", "6C:94:F8": "Apple", "6C:96:CF": "Apple",
    "6C:AB:31": "Apple", "6C:C2:6B": "Apple", "70:11:24": "Apple", "70:14:A6": "Apple",
    "70:3E:AC": "Apple", "70:56:81": "Apple", "70:70:0D": "Apple", "70:73:CB": "Apple",
    "70:81:EB": "Apple", "70:A2:B3": "Apple", "70:CD:60": "Apple", "70:DE:E2": "Apple",
    "70:E7:2C": "Apple", "70:F0:87": "Apple", "74:1B:B2": "Apple", "74:81:14": "Apple",
    "74:8D:08": "Apple", "74:9E:F5": "Apple", "74:B5:87": "Apple", "74:E1:B6": "Apple",
    "74:E2:F5": "Apple", "78:31:C1": "Apple", "78:3A:84": "Apple", "78:4F:43": "Apple",
    "78:67:D7": "Apple", "78:7B:8A": "Apple", "78:7E:61": "Apple", "78:88:6D": "Apple",
    "78:9F:70": "Apple", "78:A3:95": "Apple", "78:CA:39": "Apple", "78:D7:5F": "Apple",
    "78:FD:94": "Apple", "7C:01:91": "Apple", "7C:04:D0": "Apple", "7C:11:BE": "Apple",
    "7C:6D:62": "Apple", "7C:6D:F8": "Apple", "7C:C3:A1": "Apple", "7C:C5:37": "Apple",
    "7C:D1:C3": "Apple", "7C:F0:5F": "Apple", "7C:FA:DF": "Apple", "80:00:6E": "Apple",
    "80:49:71": "Apple", "80:4E:81": "Apple", "80:82:C5": "Apple", "80:92:9F": "Apple",
    "80:B0:3D": "Apple", "80:BE:05": "Apple", "80:E6:50": "Apple", "80:EA:96": "Apple",
    "84:29:99": "Apple", "84:38:35": "Apple", "84:41:67": "Apple", "84:78:8B": "Apple",
    "84:85:06": "Apple", "84:8E:0C": "Apple", "84:A1:34": "Apple", "84:B1:53": "Apple",
    "84:FC:FE": "Apple", "88:19:08": "Apple", "88:1F:A1": "Apple", "88:53:95": "Apple",
    "88:63:DF": "Apple", "88:64:40": "Apple", "88:66:5A": "Apple", "88:AE:07": "Apple",
    "88:C6:63": "Apple", "88:CB:87": "Apple", "88:E8:7F": "Apple", "8C:00:6D": "Apple",
    "8C:29:37": "Apple", "8C:2D:AA": "Apple", "8C:58:77": "Apple", "8C:7B:9D": "Apple",
    "8C:7C:92": "Apple", "8C:85:90": "Apple", "8C:8E:F2": "Apple", "8C:FA:BA": "Apple",
    
    // ==========================================
    // 💡 IoT & Smart Home (Espressif, Tuya, Shelly, Sonoff)
    // הכי חשוב לזיהוי שקעים חכמים ומודולים
    // ==========================================
    // Espressif (ESP32 / ESP8266)
    "36:CC:BB": "Espressif (ESP32/Smart Plug)",
    "AC:67:B2": "Espressif (ESP32)",
    "24:6F:28": "Espressif (ESP32)",
    "84:CC:A8": "Espressif", "54:43:B2": "Espressif", "60:01:94": "Espressif",
    "24:0A:C4": "Espressif", "30:AE:A4": "Espressif", "EC:FA:BC": "Espressif",
    "A0:20:A6": "Espressif", "C0:5D:89": "Espressif Scanner (You)",
    "18:FE:34": "Espressif", "24:62:AB": "Espressif", "24:A1:60": "Espressif",
    "24:B2:DE": "Espressif", "2C:3A:E8": "Espressif", "30:83:98": "Espressif",
    "3C:61:05": "Espressif", "3C:71:BF": "Espressif", "44:17:93": "Espressif",
    "48:3F:DA": "Espressif", "48:55:19": "Espressif", "48:E7:29": "Espressif",
    "50:02:91": "Espressif", "5C:CF:7F": "Espressif", "60:01:94": "Espressif",
    "68:C6:3A": "Espressif", "80:7D:3A": "Espressif", "84:0D:8E": "Espressif",
    "90:97:D5": "Espressif", "A4:CF:12": "Espressif", "AC:D0:74": "Espressif",
    "B4:E6:2D": "Espressif", "BC:DD:C2": "Espressif", "C4:4F:33": "Espressif",
    "C8:2B:96": "Espressif", "CC:50:E3": "Espressif", "D8:A0:1D": "Espressif",
    "DC:4F:22": "Espressif", "E0:5A:1B": "Espressif", "E8:68:E7": "Espressif",
    
    // Tuya (Smart Life / Generic Chinese IoT)
    "10:5A:17": "Tuya Smart", "50:8A:06": "Tuya Smart", "70:89:CC": "Tuya Smart",
    "D4:D4:DA": "Tuya Smart", "84:E3:42": "Tuya Smart", "6C:5A:B5": "Tuya",
    "34:29:8F": "Tuya", "7C:87:CE": "Tuya", "BC:FF:4D": "Tuya",

    // Shelly (Allterco Robotics)
    "34:94:54": "Shelly", "98:CD:AC": "Shelly", "E0:98:06": "Shelly",
    "84:CC:A8": "Shelly (Espressif Chip)", "4C:11:AE": "Shelly",

    // Philips Hue & Yeelight
    "00:17:88": "Philips Hue", "EC:B5:FA": "Philips Hue", "00:17:88": "Signify (Philips)",
    "F0:B4:29": "Yeelight (Xiaomi)", "04:CF:8C": "Yeelight",

    // ==========================================
    // 💻 PC & Laptops (Intel, Realtek, Lenovo, Dell, HP)
    // ==========================================
    // Intel (WiFi Cards inside almost all laptops)
    "7E:50:7A": "Intel", "00:1B:21": "Intel", "00:21:5C": "Intel",
    "00:22:FB": "Intel", "00:23:14": "Intel", "00:23:15": "Intel",
    "00:24:D7": "Intel", "00:27:10": "Intel", "60:67:20": "Intel",
    "24:77:03": "Intel", "34:13:E8": "Intel", "40:23:43": "Intel",
    "44:85:00": "Intel", "48:45:20": "Intel", "4C:77:CB": "Intel",
    "D8:F8:83": "Intel", "E4:F0:04": "Intel", "F0:D5:BF": "Intel",
    "64:6E:E0": "Intel", "6C:88:14": "Intel", "78:92:9C": "Intel",
    "80:86:F2": "Intel", "84:C5:A6": "Intel", "88:78:73": "Intel",
    "90:E2:BA": "Intel", "94:65:9C": "Intel", "98:4F:EE": "Intel",
    "A0:C5:89": "Intel", "A4:34:D9": "Intel", "AC:72:89": "Intel",

    // Lenovo (Specific Lenovo chips)
    "E0:2B:E9": "Lenovo", "A4:8C:DB": "Lenovo", "FC:3F:DB": "Lenovo",
    "3C:18:A0": "Lenovo", "60:6D:3C": "Lenovo", "AC:38:70": "Lenovo",
    "50:76:AF": "Lenovo", "54:E1:AD": "Lenovo", "98:FA:9B": "Lenovo",
    "00:59:07": "Lenovo", "88:A4:C2": "Lenovo", "E8:6A:64": "Lenovo",

    // Realtek (Common in many laptops & motherboards)
    "00:E0:4C": "Realtek", "52:54:00": "Realtek", "00:07:32": "Realtek",
    "00:17:C4": "Realtek", "00:18:E7": "Realtek", "00:19:DB": "Realtek",
    "B8:86:87": "Realtek", "80:3F:5D": "Realtek", "1C:1B:0D": "Realtek",
    "2C:05:47": "Realtek", "40:61:86": "Realtek", "4C:00:82": "Realtek",

    // HP & Dell
    "00:08:02": "HP", "00:0B:CD": "HP", "00:14:22": "Dell", "00:11:43": "Dell",
    "14:58:D0": "HP", "18:A9:05": "HP", "24:BE:05": "HP", "28:80:23": "HP",
    "00:12:3F": "Dell", "00:13:72": "Dell", "00:14:22": "Dell", "00:15:C5": "Dell",

    // AMPAK (Wireless chips in generic laptops/tablets)
    "C0:84:7D": "AMPAK Technology", "10:2C:6B": "AMPAK / AzureWave",
    "98:0D:2E": "AMPAK", "6C:21:A2": "AMPAK",

    // ==========================================
    // 🤖 Samsung (Galaxy Phones, Tablets, TVs)
    // ==========================================
    "C2:3F:F8": "Samsung", "00:02:78": "Samsung", "00:07:AB": "Samsung", 
    "00:09:18": "Samsung", "00:0D:AE": "Samsung", "00:12:47": "Samsung",
    "00:13:77": "Samsung", "00:15:99": "Samsung", "00:16:32": "Samsung",
    "00:16:6B": "Samsung", "00:16:DB": "Samsung", "00:17:C9": "Samsung",
    "00:18:AF": "Samsung", "00:1A:11": "Samsung", "00:1B:98": "Samsung",
    "34:14:5F": "Samsung", "34:23:87": "Samsung", "34:41:5D": "Samsung",
    "38:01:97": "Samsung", "38:0B:3C": "Samsung", "38:26:CD": "Samsung",
    "38:94:96": "Samsung", "38:AA:3C": "Samsung", "38:D5:47": "Samsung",
    "3C:62:00": "Samsung", "3C:A6:2F": "Samsung", "40:0E:85": "Samsung",
    "40:86:9C": "Samsung", "40:B0:FA": "Samsung", "44:4E:1D": "Samsung",
    "44:F4:59": "Samsung", "48:44:F7": "Samsung", "48:50:73": "Samsung",

    // ==========================================
    // 📺 Smart TV / Streamers (LG, Roku, Amazon Fire, Chromecast)
    // ==========================================
    // LG
    "00:05:C9": "LG Electronics", "00:19:A9": "LG Electronics",
    "00:1C:62": "LG Electronics", "00:1E:B2": "LG Electronics",
    "58:A2:B5": "LG Electronics", "5C:A6:3D": "LG Electronics",
    // Roku
    "00:0D:4B": "Roku", "08:05:81": "Roku", "20:32:33": "Roku",
    "24:FD:52": "Roku", "38:4B:76": "Roku", "48:D2:4F": "Roku",
    "B0:EE:45": "Roku", "AC:AE:19": "Roku", "D8:31:34": "Roku",
    // Amazon Fire TV
    "00:30:65": "Amazon", "00:71:CC": "Amazon", "00:FC:8B": "Amazon",
    "0C:47:C9": "Amazon", "18:74:2E": "Amazon", "28:EF:01": "Amazon",
    // Google Chromecast
    "0E:7B:E4": "Google Chromecast", "54:60:09": "Google Chromecast",
    "A4:77:33": "Google Chromecast", "D8:50:E6": "Google Chromecast",

    // ==========================================
    // 📷 Cameras (Hikvision, Dahua, Ring, Wyze)
    // ==========================================
    // Hikvision
    "10:12:48": "Hikvision", "44:19:B6": "Hikvision", "4C:F5:47": "Hikvision",
    "88:49:8F": "Hikvision", "A0:9D:C1": "Hikvision", "E0:61:B2": "Hikvision",
    // Dahua
    "38:AF:29": "Dahua", "9C:14:63": "Dahua", "B0:C5:54": "Dahua",
    "E0:50:8B": "Dahua", "E4:24:6C": "Dahua",
    // Ring (Amazon)
    "0C:8C:DC": "Ring Doorbell", "28:18:78": "Ring Doorbell", "18:3C:2D": "Ring",
    // Wyze
    "2C:AA:8E": "Wyze Cam", "7C:78:B2": "Wyze Cam", "A4:DA:22": "Wyze Cam",

    // ==========================================
    // 🌐 Routers & Networking (TP-Link, Cisco, Xiaomi, Netgear)
    // ==========================================
    // TP-Link
    "54:AF:97": "TP-Link", "00:14:78": "TP-Link", "00:19:E0": "TP-Link",
    "00:1D:0F": "TP-Link", "00:23:CD": "TP-Link", "00:25:86": "TP-Link",
    "E8:94:F6": "TP-Link", "C0:25:E9": "TP-Link", "D8:07:B6": "TP-Link",
    "AC:84:C6": "TP-Link", "50:D4:F7": "TP-Link", "98:DA:C4": "TP-Link",
    // Cisco / Linksys
    "00:18:0A": "Cisco", "00:1B:2B": "Cisco", "00:1D:7E": "Cisco",
    "00:0C:41": "Cisco", "00:0F:66": "Cisco", "00:10:59": "Cisco",
    // Netgear
    "00:09:5B": "Netgear", "00:0F:B5": "Netgear", "00:14:6C": "Netgear",
    // Xiaomi (Routers + Phones)
    "00:9E:C8": "Xiaomi", "64:09:80": "Xiaomi", "AC:F7:F3": "Xiaomi",
    "18:59:36": "Xiaomi", "28:D0:EA": "Xiaomi", "34:80:B3": "Xiaomi",
    // Ubiquiti (Unifi)
    "00:15:6D": "Ubiquiti", "00:27:22": "Ubiquiti", "04:18:D6": "Ubiquiti",
    "18:E8:29": "Ubiquiti", "24:5A:4C": "Ubiquiti", "24:A4:3C": "Ubiquiti",

    // ==========================================
    // 🖨️ Printers (HP, Canon, Epson, Brother)
    // ==========================================
    // HP
    "00:08:02": "HP Printer", "00:0B:CD": "HP Printer", "00:0E:7F": "HP Printer",
    "00:11:0A": "HP Printer", "00:11:85": "HP Printer", "00:12:79": "HP Printer",
    // Canon
    "00:00:85": "Canon", "00:1E:8F": "Canon", "00:25:DC": "Canon",
    "2C:9E:FC": "Canon", "34:9F:7B": "Canon", "84:BA:3B": "Canon",
    // Epson
    "00:00:48": "Epson", "00:26:AB": "Epson", "44:D2:44": "Epson", "AC:18:26": "Epson",
    // Brother
    "00:1B:A9": "Brother", "00:80:77": "Brother", "30:05:5C": "Brother", "54:13:79": "Brother",

    // ==========================================
    // 🎮 Gaming (Sony, Nintendo, Microsoft)
    // ==========================================
    // Sony (PlayStation)
    "00:04:1F": "Sony", "00:13:15": "Sony", "00:15:C1": "Sony",
    "00:19:C5": "Sony", "00:1D:0D": "Sony", "F8:46:1C": "Sony",
    // Nintendo (Switch)
    "00:09:BF": "Nintendo", "00:16:56": "Nintendo", "00:17:AB": "Nintendo",
    "00:19:1D": "Nintendo", "00:1B:7A": "Nintendo", "98:B6:E9": "Nintendo",
    // Microsoft (Xbox)
    "00:12:5A": "Microsoft", "00:17:FA": "Microsoft", "00:1D:D8": "Microsoft",
    "00:22:48": "Microsoft", "00:25:AE": "Microsoft", "28:18:78": "Microsoft",

    // ==========================================
    // 🔊 Audio & Speakers (Sonos, Bose, JBL, Denon)
    // ==========================================
    // Sonos
    "00:0E:58": "Sonos", "34:7E:5C": "Sonos", "48:A6:B8": "Sonos", 
    "5C:AA:FD": "Sonos", "78:28:CA": "Sonos", "94:9F:3E": "Sonos",
    "B8:E9:37": "Sonos", "D8:29:10": "Sonos",
    // Bose
    "00:0C:8A": "Bose", "04:52:C7": "Bose", "2C:41:A1": "Bose",
    "4C:87:5D": "Bose", "C8:3E:99": "Bose", "F4:F9:51": "Bose",
    // Harman / JBL
    "00:1E:B2": "Harman/JBL", "94:E3:6D": "Harman/JBL", "FC:A6:67": "Harman/JBL",
    // Denon & Marantz
    "00:05:CD": "Denon", "00:06:78": "Marantz",
    // Yamaha
    "00:1D:0D": "Yamaha", "00:A0:DE": "Yamaha", "AC:44:F2": "Yamaha",

    // ==========================================
    // 🤖 Robots & Cleaning (iRobot, Dyson, Ecovacs)
    // ==========================================
    // iRobot (Roomba)
    "50:14:79": "iRobot (Roomba)", "80:C5:F2": "iRobot (Roomba)", 
    "D0:C5:D3": "iRobot (Roomba)", "F0:F0:02": "iRobot (Roomba)",
    // Dyson (Purifiers / Fans)
    "C8:02:8F": "Dyson", "F8:77:23": "Dyson", "5C:22:C2": "Dyson",
    // Ecovacs (Deebot)
    "00:19:5D": "Ecovacs", "3C:1E:04": "Ecovacs",
    // Roborock
    "64:90:C1": "Roborock",

    // ==========================================
    // 🌐 Advanced Networking (Ubiquiti, Mikrotik, ASUS, Fortinet)
    // ==========================================
    // Ubiquiti (Unifi Devices - Very Common)
    "00:15:6D": "Ubiquiti", "00:27:22": "Ubiquiti", "04:18:D6": "Ubiquiti",
    "18:E8:29": "Ubiquiti", "24:5A:4C": "Ubiquiti", "24:A4:3C": "Ubiquiti",
    "44:D9:E7": "Ubiquiti", "60:22:32": "Ubiquiti", "74:83:C2": "Ubiquiti",
    "78:8A:20": "Ubiquiti", "80:2A:A8": "Ubiquiti", "B4:F3:E8": "Ubiquiti",
    "DC:9F:DB": "Ubiquiti", "E0:63:DA": "Ubiquiti", "F0:9F:C2": "Ubiquiti",
    // Mikrotik
    "00:0C:42": "Mikrotik", "08:55:31": "Mikrotik", "18:FD:74": "Mikrotik",
    "2C:C8:1B": "Mikrotik", "48:8F:5A": "Mikrotik", "64:D1:54": "Mikrotik",
    "6C:3B:6B": "Mikrotik", "74:4D:28": "Mikrotik", "B8:69:F4": "Mikrotik",
    "CC:2D:E0": "Mikrotik", "D4:CA:6D": "Mikrotik", "E4:8D:8C": "Mikrotik",
    // ASUS (Routers)
    "04:92:26": "ASUS", "04:D9:F5": "ASUS", "08:60:6E": "ASUS",
    "10:7B:44": "ASUS", "14:DD:A9": "ASUS", "2C:4D:54": "ASUS",
    "3C:7C:3F": "ASUS", "40:16:7E": "ASUS", "50:46:5D": "ASUS",
    "78:24:AF": "ASUS", "AC:22:0B": "ASUS", "F0:79:59": "ASUS",
    // Fortinet (Firewalls)
    "00:09:0F": "Fortinet", "08:5B:0E": "Fortinet", "70:4C:A5": "Fortinet",
    "90:6C:AC": "Fortinet", "E8:1C:BA": "Fortinet",
    // Palo Alto Networks
    "00:1B:17": "Palo Alto", "08:66:98": "Palo Alto",

    // ==========================================
    // 📱 Other Smartphones (OnePlus, LG, Sony, HTC, Motorola)
    // ==========================================
    // OnePlus
    "64:A2:F9": "OnePlus", "A8:9C:ED": "OnePlus", "C0:EE:FB": "OnePlus",
    // LG
    "00:05:C9": "LG", "00:19:A9": "LG", "00:1E:B2": "LG",
    "34:4D:F7": "LG", "58:A2:B5": "LG", "A0:91:69": "LG",
    // Sony (Xperia)
    "00:01:4A": "Sony", "00:04:1F": "Sony", "00:13:15": "Sony",
    "00:24:EF": "Sony", "30:39:26": "Sony", "40:2B:50": "Sony",
    // HTC
    "00:09:2D": "HTC", "00:23:76": "HTC", "80:01:84": "HTC",
    // Motorola
    "00:0C:E5": "Motorola", "00:14:9A": "Motorola", "14:30:C6": "Motorola",
    "30:76:6F": "Motorola", "70:E4:00": "Motorola", "F8:E0:79": "Motorola",
    // Nokia / HMD Global
    "00:0B:E6": "Nokia", "00:19:79": "Nokia", "34:E6:D7": "Nokia",

    // ==========================================
    // 📺 Media & Streaming (Nvidia Shield, Xiaomi Box)
    // ==========================================
    // Nvidia (Shield TV)
    "00:04:4B": "Nvidia", "00:19:09": "Nvidia", "34:13:E8": "Nvidia",
    // Xiaomi (Mi Box / TV Stick)
    "00:9E:C8": "Xiaomi", "1C:52:16": "Xiaomi", "28:D0:EA": "Xiaomi",
    "64:09:80": "Xiaomi", "D4:36:39": "Xiaomi", "E4:46:DA": "Xiaomi",

    // ==========================================
    // 🖥️ Virtual Machines (VMware, VirtualBox, Parallels)
    // שימושי לזיהוי אם הסריקה מוצאת מכונה וירטואלית
    // ==========================================
    // VMware
    "00:05:69": "VMware", "00:0C:29": "VMware", "00:1C:14": "VMware",
    "00:50:56": "VMware",
    // VirtualBox
    "08:00:27": "VirtualBox (Oracle)",
    // Parallels
    "00:1C:42": "Parallels",
    // Hyper-V (Microsoft)
    "00:15:5D": "Hyper-V",

    // ==========================================
    // 🎮 Gaming (Oculus/Meta, Steam Deck)
    // ==========================================
    // Oculus / Meta (Quest VR)
    "2C:26:17": "Oculus/Meta", "50:F9:60": "Oculus/Meta", "8C:49:62": "Oculus/Meta",
    "A8:1B:6A": "Oculus/Meta",
    // Valve (Steam Deck)
    "F8:32:E4": "Valve (Steam Deck)",

    // ==========================================
    // 🔌 More IoT (Belkin, LIFX, August, Tasmota generic)
    // ==========================================
    // Belkin (WeMo)
    "14:91:82": "Belkin/WeMo", "30:23:03": "Belkin/WeMo", "58:EF:68": "Belkin",
    "94:10:3E": "Belkin", "EC:1A:59": "Belkin",
    // LIFX (Smart Bulbs)
    "D0:73:D5": "LIFX",
    // August (Smart Locks)
    "00:E0:4C": "August (Smart Lock)", "78:9C:85": "August",
    // Tasmota / Generic ESP8266 Devices (Sonoff)
    "24:A1:60": "Sonoff/Tasmota", "48:55:19": "Sonoff", "DC:4F:22": "Sonoff",
    "5C:CF:7F": "Sonoff", "60:01:94": "Sonoff", "80:7D:3A": "Sonoff"

};