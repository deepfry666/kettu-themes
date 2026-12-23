# 动森 · 岛民邻居

六位岛民会跟随 Kettu Bot 的工作状态切换表情。头像包可以搭配任意主题使用。

**[下载头像包 ZIP · 1.0.2](https://raw.githubusercontent.com/deepfry666/kettu-themes/main/avatars/island-neighbors.zip)** · [浏览安装目录](./island-neighbors/) · [查看动画源码](./src/island-neighbors/)

## 动作预览

| 岛民 | 待命 | 工作 | 等你处理 | 暂停 | 完成 |
| --- | --- | --- | --- | --- | --- |
| 小润 | <img src="./island-neighbors/assets/marshal-idle.webp" alt="小润待命" width="78"> | <img src="./island-neighbors/assets/marshal-working.webp" alt="小润工作" width="78"> | <img src="./island-neighbors/assets/marshal-needs.webp" alt="小润等你处理" width="78"> | <img src="./island-neighbors/assets/marshal-paused.webp" alt="小润暂停" width="78"> | <img src="./island-neighbors/assets/marshal-done.webp" alt="小润完成" width="78"> |
| 月兔 | <img src="./island-neighbors/assets/ruby-idle.webp" alt="月兔待命" width="78"> | <img src="./island-neighbors/assets/ruby-working.webp" alt="月兔工作" width="78"> | <img src="./island-neighbors/assets/ruby-needs.webp" alt="月兔等你处理" width="78"> | <img src="./island-neighbors/assets/ruby-paused.webp" alt="月兔暂停" width="78"> | <img src="./island-neighbors/assets/ruby-done.webp" alt="月兔完成" width="78"> |
| 雪美 | <img src="./island-neighbors/assets/flurry-idle.webp" alt="雪美待命" width="78"> | <img src="./island-neighbors/assets/flurry-working.webp" alt="雪美工作" width="78"> | <img src="./island-neighbors/assets/flurry-needs.webp" alt="雪美等你处理" width="78"> | <img src="./island-neighbors/assets/flurry-paused.webp" alt="雪美暂停" width="78"> | <img src="./island-neighbors/assets/flurry-done.webp" alt="雪美完成" width="78"> |
| 茶茶丸 | <img src="./island-neighbors/assets/dom-idle.webp" alt="茶茶丸待命" width="78"> | <img src="./island-neighbors/assets/dom-working.webp" alt="茶茶丸工作" width="78"> | <img src="./island-neighbors/assets/dom-needs.webp" alt="茶茶丸等你处理" width="78"> | <img src="./island-neighbors/assets/dom-paused.webp" alt="茶茶丸暂停" width="78"> | <img src="./island-neighbors/assets/dom-done.webp" alt="茶茶丸完成" width="78"> |
| 软糖 | <img src="./island-neighbors/assets/poppy-idle.webp" alt="软糖待命" width="78"> | <img src="./island-neighbors/assets/poppy-working.webp" alt="软糖工作" width="78"> | <img src="./island-neighbors/assets/poppy-needs.webp" alt="软糖等你处理" width="78"> | <img src="./island-neighbors/assets/poppy-paused.webp" alt="软糖暂停" width="78"> | <img src="./island-neighbors/assets/poppy-done.webp" alt="软糖完成" width="78"> |
| 信雄 | <img src="./island-neighbors/assets/chabwick-idle.webp" alt="信雄待命" width="78"> | <img src="./island-neighbors/assets/chabwick-working.webp" alt="信雄工作" width="78"> | <img src="./island-neighbors/assets/chabwick-needs.webp" alt="信雄等你处理" width="78"> | <img src="./island-neighbors/assets/chabwick-paused.webp" alt="信雄暂停" width="78"> | <img src="./island-neighbors/assets/chabwick-done.webp" alt="信雄完成" width="78"> |

## 安装

1. 下载并解压 ZIP。已有完整仓库时，直接使用 `avatars/island-neighbors/`。
2. 在 Kettu 市场的「外观」页选择「从文件夹安装」，选中包含 `avatars.json` 的 `island-neighbors` 文件夹。
3. 打开 Bot 设置，在头像选择器里找到「动森 · 岛民邻居」，选一位岛民并保存。

Kettu 在 32 px 及以上播放动画。工作完成后会庆祝约 1.8 秒，再回到待命。暂停时，Kettu 会将头像显示为灰色。

## 文件说明

[`avatars.json`](./island-neighbors/avatars.json) 包含头像和动作定义。修改[源码](./src/island-neighbors/)后，在仓库根目录运行 `node avatars/src/island-neighbors/manifest.cjs` 可重新生成该文件。[`assets/`](./island-neighbors/assets/) 中的 30 个 WebP 动图和 ZIP 安装包需要单独导出。

本头像包是根据《动物森友会》角色绘制的非官方同人作品。角色版权归 Nintendo 所有。
