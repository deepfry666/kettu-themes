# 东吴孙友会 2 的源文件

- 样式改 `theme.source.css`，不要直接改 `eastern-wu-isle-2/theme.css`，后者是生成的
- 界面部件改 `eastern-wu-isle-2/components/` 里的模板，不用生成

- 分支、合并、issue 这类线条图标由 `icons.py` 生成：棕色粗线、圆点带细描边、不加阴影，要在 14 像素下认得出

生成脚本和一代共用，第一次用先在 `tools/eastern-wu-isle` 里装依赖：

```sh
(cd tools/eastern-wu-isle && npm install)
cd tools/eastern-wu-isle-2 && npm run build
```

写部件样式时留意：

- 要参照窗口状态（失焦、减弱动态效果）时，选择器里必须写上 `:scope`，例如 `:root:not([data-window-blurred]) :scope .puff`，否则不生效
- 小尺寸的风景用 `bake-views.mjs` 烤成图片，不要直接引用 `assets/scene/` 里的矢量原画：里面有模糊效果，侧栏每行一张就会卡
- 循环动画用 `assets/run/` 里的小动图，不用样式动画：Kettu 有常驻的逐帧循环，一个样式动画就会让整个窗口每一帧都重算。只给正在干活或等你处理的行用，窗口失焦、页面隐藏时换成静止的那张
- 别人可以单独选用一个部件，所以颜色尽量用 Kettu 的变量，用到主题自己的变量时写上备用值
- 不要用主题文件夹的名字当选择器，换名字就会失效

第一次上架前：换掉 `assets/preview.png`（现在还是一代的截图），并定好市场链接名。链接名由主题名生成，现在会得到 `2-eastern-wu-isle-2`，发布后不能改。
