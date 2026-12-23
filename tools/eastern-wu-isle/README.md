# 东吴孙友会的样式源文件

改样式请改 `theme.source.css`，不要直接改 `eastern-wu-isle/theme.css`，后者是生成的。界面部件直接改 `eastern-wu-isle/components/` 里的模板，不用生成。

图标由 `icons.py` 生成，原画在 `icon-art/`，不要直接改 `eastern-wu-isle/assets/icons/`。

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

写部件样式时留意：

- 白天和夜间都要看：文字和底色至少 4.5 比 1，图标至少 3 比 1，最小的字 11 像素；侧边面板打开、会话变窄时按钮不能盖住字
- 要参照窗口状态（失焦、减弱动态效果）时，选择器里必须写上 `:scope`，例如 `:root:not([data-window-blurred]) :scope .puff`，否则不生效
- 小尺寸的地方要用风景，先烤成 WebP 图片，不要直接引用 `assets/scene/` 里的矢量原画：里面有模糊效果，侧栏每行一张就会卡
- 循环动画用 `assets/run/` 里的小动图，不用样式动画：Kettu 有常驻的逐帧循环，一个样式动画就会让整个窗口每一帧都重算。只给正在干活或等你处理的行用，窗口失焦、页面隐藏时换成静止的那张
- 别人可以单独选用一个部件，所以颜色尽量用 Kettu 的变量，用到主题自己的变量时写上备用值
- 不要用主题文件夹的名字当选择器，换名字就会失效
