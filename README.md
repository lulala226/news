# MERIDIAN 經緯日報 — News Updates

一個以現代報紙與國際雜誌（Monocle / NYT / 報導者）為靈感設計的響應式新聞入口網頁，採用純靜態 HTML、CSS 與 Vanilla JavaScript 建置，可直接部署於 GitHub Pages。

## 特色功能

- **精緻報紙視覺排版**：溫潤紙感淺色模式與沉靜夜間深色模式一鍵切換
- **客製化編輯插畫**：為頭條與重點專題量身繪製的 4 張 16:9 雜誌風格插畫
- **即時快訊跑馬燈**：支援滑鼠懸停暫停，點擊即可直達完整內文
- **分類瀏覽與即時全文檢索**：支援快捷鍵 `/` 搜尋與多分類篩選
- **沉浸式長文閱讀器**：頂部閱讀進度條、三段字體大小調整、重點速覽、延伸閱讀與連結分享
- **個人收藏與自訂快訊**：支援書籤收藏與前端即時發布自訂新聞（透過 `localStorage` 本地保存）

## 專案結構

```text
.
├── index.html      # 主頁面結構
├── styles.css      # 編輯排版與深淺色主題樣式
├── data.js         # 策展新聞與指標資料
├── app.js          # 搜尋、篩選、閱讀器、收藏與自訂發布邏輯
└── assets/         # 專題編輯插畫
```

## 啟用 GitHub Pages

推送後前往 GitHub Repository 的 **Settings → Pages**，將 Source 設為 `Deploy from a branch`，選擇 `main` 分支與 `/ (root)` 資料夾，即可在 `https://lulala226.github.io/news/` 線上瀏覽。
