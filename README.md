# 六月铃的自习室 / Study Room

一个纯前端、可直接使用的电子自习室。包含今日目标、番茄钟、课程任务清单、学习进度、连续打卡和沉浸式自习模式。

## 运行

直接打开 `index.html` 即可使用。也可以在本目录启动任意静态文件服务器：

```powershell
node server.js
```

然后访问 `http://localhost:4173`。

## 数据

学习数据保存在浏览器 `localStorage` 中，不需要后端。番茄钟使用结束时间戳校准，刷新页面后会恢复当前计时状态。

## 在线访问

项目通过 GitHub Pages 托管，在线地址：

<https://2277550.github.io/study-room/>

GitHub Pages 只托管静态文件；每位访问者的学习数据仍分别保存在自己的浏览器中。

## 部署说明

仓库主分支为 `main`，GitHub Pages 从 `main` 分支根目录发布。后续修改并推送到 `main` 后，线上页面会自动更新。
