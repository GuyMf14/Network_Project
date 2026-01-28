# קובץ CMakeLists.txt בנתיב: components/u8g2

# --- 1. איסוף קבצי המקור באמצעות Wildcard ---
# פקודה זו אוספת את כל קבצי ה-C מתיקיית csrc לתוך משתנה sources.
file(GLOB U8G2_CORE_SRCS csrc/*.c)

# --- 2. רישום Component עם המשתנה ---
idf_component_register(SRCS 
    # קבצי ה-HAL שיצרנו ידנית
    "u8g2_esp32_hal.c" 
    
    # הוספת כל קבצי הליבה שנאספו
    ${U8G2_CORE_SRCS} 

    # --- נתיבי הכללת (Headers) ---
    INCLUDE_DIRS "."
    INCLUDE_DIRS "csrc" 

    # --- תלויות IDF ---
    REQUIRES driver log
)