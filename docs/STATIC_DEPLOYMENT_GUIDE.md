# Y2OOS Studio — 公网静态部署指南 (Static Deployment Guide)

> 本指南说明了如何将 Y2OOS Studio 快速部署至主流静态托管平台（如 Vercel、Netlify、GitHub Pages）或本地运行。

---

## 一. 本地预览运行
确保已安装 Python（推荐 3.x）或 Node.js：
```bash
cd y2oos-studio-showroom
python -m http.server 8080
```
浏览器访问：`http://localhost:8080`

---

## 二. 部署至 Vercel
1. 将 `y2oos-studio-showroom` 目录关联至 Vercel 项目。
2. **Build Command**：留空（纯静态 HTML/JS 项目无需构建）。
3. **Output Directory**：`.`（根目录）。
4. 点击 Deploy 即可一键生成公网访问链接。

---

## 三. 部署至 Netlify
1. 将项目拖拽至 Netlify Drop，或关联 Git 仓库。
2. 发布目录设置为根目录。
3. 确保包含 `index.html` 及 `assets/` 静态二进制文件（`.glb`）。

---

## 四. 作为 Lively Wallpaper 桌面壁纸运行
1. 打开 Lively Wallpaper，点击“添加壁纸”。
2. 选择 `y2oos-studio-showroom` 文件夹（或打包为 `.zip` 导入）。
3. 壁纸将以全屏网页形式平稳运行，并自动响应后台遮挡休眠。
