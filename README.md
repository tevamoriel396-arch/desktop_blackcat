# canny · 2D 红蝴蝶结黑猫桌宠

v1.2.0 · 陪伴、趴睡、吃饭、舔爪和开心。移动鼠标，canny 会转头看你。

**[直接下载 Windows 安装包](https://github.com/tevamoriel396-arch/desktop_blackcat/releases/download/v1.2.0/BlackCat.Setup.1.2.0.exe)** · **[直接下载便携版](https://github.com/tevamoriel396-arch/desktop_blackcat/releases/download/v1.2.0/BlackCat.1.2.0.exe)** · [全部版本](https://github.com/tevamoriel396-arch/desktop_blackcat/releases/latest)

安装版可选择安装目录；便携版放在固定文件夹后运行。普通用户不需要安装开发工具。[备用构建下载入口](https://github.com/tevamoriel396-arch/desktop_blackcat/actions/workflows/windows.yml)（需要登录 GitHub）。

## 使用
- 左键轻点：随机切换到另一个动作。
- 左键拖动：移动小猫位置。
- 右键 → 拖动边框调整大小：拖动右下角红色手柄，点完成或 Esc 退出。
- 右键 → 开机自启：默认开启，可随时关闭；首次运行正式版本时生效。便携版应放在固定位置。
- 闲置时随机选择动作和持续时间，睡觉时间较长。
- 气泡每次只显示一句话或一张图片，5–9 秒后消失，随后安静 40–150 秒。首次等待 25–70 秒；从用户提供的八句话和八张图片中随机选择。
- 右键还能指定动作、切换置顶、退出。

透明区域鼠标穿透是指小猫周围空白不挡住点击桌面，可以直接操作下面的窗口。

## 验证说明
自动打包成功只代表安装包生成成功。实际动画、拖动、缩放、开机自启和不同显示比例仍需 Windows 实机运行检查，不需要普通用户搭建开发环境。未宣称已完成实机验收。安装包未签名。

## 开发
Node.js 22；npm install；npm start；npm run dist。
图片为用户提供的气泡素材，不意味着授予第三方图片版权。

