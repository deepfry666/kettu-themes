# 东吴孙友会的样式源文件

改样式请改 `theme.source.css`，不要直接改 `eastern-wu-isle/theme.css`，后者是生成的。

```sh
cd tools/eastern-wu-isle
npm install
npm run build
```

生成时会把 `:is(.a, .b)` 拆成一条条普通选择器。画面不变，浏览器能更快跳过不相关的规则。

写新规则时留意：

- 不要用 `:has(... [class*='x'])`，它会让页面每次变动都重算全部样式
- 选择器最后一段尽量写明确的类名
- 循环动画只动 `transform` 和 `opacity`，窗口失焦或菜单关上时要停
- 会同时出现好几个的小动画做成 WebP 动图，不用 CSS 动画：Kettu 有常驻的逐帧循环，每个 CSS 动画每一帧都会重算样式
- 测性能时先去掉 `data-window-blurred`，不然动画是暂停的，量出来偏低
