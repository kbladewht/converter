# HID Wireless Converter

前端已改造为 Vite + React + TypeScript 工程，结构与 `via-custom-ui-for-vial` 类似，可直接本地热更新调试。

开源地址：https://github.com/kbladewht/converter

## 本地调试

```bash
npm install
npm run dev
```

打开 `http://localhost:5173/`。Web Serial / WebHID 需要在 `localhost` 或 HTTPS 下使用，建议使用 Chrome/Edge。

其他命令：

```bash
npm run typecheck   # 仅类型检查
npm run build       # 类型检查 + 构建到 dist/
npm run preview     # 预览构建产物
```

## 目录结构

```
src/
├── main.tsx                 # React 入口
├── App.tsx                  # 根据 hash 路由切换页面（ts-pattern）
├── components/NavBar.tsx    # 共享导航栏与主题切换
├── hooks/
│   ├── useSerial.ts         # Web Serial 连接、收发、自动重连
│   └── useHashPage.ts       # 轻量 hash 路由
├── pages/                   # 各功能页面
│   ├── WebUartPage.tsx      # 有线转无线 UART 控制台
│   ├── ReceiverPage.tsx     # 接收器驱动 / 电量 / 终端
│   ├── ShortcutsPage.tsx
│   ├── P42Page.tsx
│   ├── KeyboardTestPage.tsx # 按键测试（dangerouslySetInnerHTML + 控制器）
│   └── kbtest/              # 从原页面提取的静态标记与控制器
├── services/                # （预留）与设备通信无关的业务逻辑
├── css/                     # 按页面拆分的样式，由 index.css 汇总
└── types/web-serial.d.ts    # Web Serial 类型声明
```

`public/` 存放 Vial Web 的原始 WASM/data/worker 文件和 `vial.html`。原始的静态 HTML/JS 文件保留在项目根目录作为备份，不再参与构建。
