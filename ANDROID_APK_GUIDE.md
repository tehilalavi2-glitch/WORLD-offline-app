# MIMI WORLD – מדריך התקנה לנגן OILSKY M303-PRO (Android 9+ ללא אינטרנט)

המשחק בנוי לעבוד **100% אופליין** ללא חיבור אינטרנט, ללא הרשאת INTERNET, ללא פרסומות וללא הרשמה.

## שלב 1: חיבור ל-GitHub ובנייה אוטומטית של ה-APK
1. לחץ על כפתור **GitHub** בצ'אט וחבר את הפרויקט לריפוזיטורי חדש בחשבון שלך.
2. מיד לאחר הדחיפה (Push), **GitHub Actions** ירוץ אוטומטית (קובץ `.github/workflows/build-apk.yml`) ויבנה קובץ התקנה:
   **`MIMI-WORLD-offline.apk`**
3. לאחר כ-2–4 דקות תוכל להוריד את ה-APK משני מקומות:
   - לשונית **Releases** בריפוזיטורי (הכי קל ונוח להורדה ישירה).
   - לשונית **Actions** -> הריצה האחרונה -> **Artifacts** -> `MIMI-WORLD-offline-apk`.

## שלב 2: התקנה על הנגן OILSKY M303-PRO
1. העתק את הקובץ `MIMI-WORLD-offline.apk` לנגן באמצעות כבל USB או כרטיס MicroSD.
2. בנגן פתח את **מנהל הקבצים (File Manager)**, לחץ על הקובץ ואשר התקנה ממקורות לא ידועים במידת הצורך.
3. פתח את **MIMI WORLD** — המשחק רץ במסך לאורך (Portrait), שומר אוטומטית את כל ההתקדמות, הכסף, הבגדים, החדר, המשימות והמשחקים בזיכרון המקומי של הנגן.

---

# English Quick Notes
- Package ID: `com.mimiworld.pet`
- Minimum Android: Android 8.0 / 9.0+ (`minSdkVersion = 26`, `targetSdkVersion = 34`)
- Permissions: All `INTERNET` / `ACCESS_NETWORK_STATE` / `ACCESS_WIFI_STATE` permissions are stripped during CI build.
- Orientation: Locked to **portrait**.
- Assets & Audio: 100% local vector illustrations and Web Audio API synthesized sound effects — tiny APK footprint ideal for low-RAM devices.
