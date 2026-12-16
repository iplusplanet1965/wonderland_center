# wonderland.ngo — 水月道場・希望之園（Haven of Hope Alliance）

國際標準公民社會與 NGO 聯盟平台，部署於 **Cloudflare Workers**（`vinext` + Next.js App Router + TypeScript + Tailwind CSS v4 + Cloudflare D1）。

## 本機開發

本機需使用 **Node.js >= 22**（`C:\Users\Leon Wei\AppData\Local\Programs\nodejs22`）：

```powershell
$env:PATH = "C:\Users\Leon Wei\AppData\Local\Programs\nodejs22;$env:PATH"
npm install
npm run dev
```

## 建置與檢查

```powershell
npm run typecheck
npm run build
npm run start
```

## 架構文件

- 改版架構計畫書：`docs/architecture-plan.md`
- 首頁焦點議題設定：`src/config/hero-issues.json`（陣列第 0 筆為首頁預設焦點）
- 功能開關隔離：`src/config/featureFlags.ts`（`ENABLE_TAIUS_COIN_BRIDGE = false`）
