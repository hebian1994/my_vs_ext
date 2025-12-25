# My AI Assistant

一个类似Continue的AI编程助手VS Code扩展，提供智能代码补全、代码解释、代码生成和重构等功能。

## 功能特性

- 🤖 **AI问答** - 向AI提问编程相关问题
- 💡 **代码解释** - 选中代码，让AI解释其功能和逻辑
- ✨ **代码生成** - 根据描述生成代码
- 🔧 **代码重构** - 优化和重构现有代码
- 📝 **智能补全** - AI驱动的代码自动补全
- 💬 **聊天面板** - 与AI进行实时对话

## 安装

1. 克隆或下载此项目
2. 在项目目录运行 `npm install`
3. 按 `F5` 启动调试，或使用 `vsce package` 打包扩展

## 配置

在使用前，需要配置AI API密钥：

1. 打开VS Code设置 (Ctrl+,)
2. 搜索 "My AI Assistant"
3. 配置以下选项：
   - **API Key**: 您的AI服务API密钥（必需）
   - **API Endpoint**: API端点地址（默认：OpenAI）
   - **Model**: 使用的AI模型（默认：gpt-3.5-turbo）
   - **Enable Auto Complete**: 是否启用自动补全
   - **Max Tokens**: 最大生成token数

## 使用方法

### 命令面板

按 `Ctrl+Shift+P` (Mac: `Cmd+Shift+P`) 打开命令面板，然后输入：

- `Ask AI` - 向AI提问
- `Explain Code` - 解释选中的代码
- `Generate Code` - 生成代码
- `Refactor Code` - 重构选中的代码
- `Open Chat` - 打开聊天面板

### 快捷键

- `Ctrl+Shift+A` (Mac: `Cmd+Shift+A`) - 快速打开AI问答

### 代码补全

启用自动补全后，在输入代码时会自动提供AI建议。

## 开发

### 项目结构

```
.
├── src/
│   ├── extension.ts              # 扩展主入口
│   ├── services/
│   │   └── aiService.ts         # AI服务封装
│   ├── providers/
│   │   └── codeCompletionProvider.ts  # 代码补全提供者
│   └── panels/
│       └── chatPanel.ts         # 聊天面板
├── package.json                 # 扩展清单
├── tsconfig.json               # TypeScript配置
└── README.md                   # 说明文档
```

### 构建

```bash
# 安装依赖
npm install

# 编译TypeScript
npm run compile

# 监听模式编译
npm run watch
```

### 调试

1. 在VS Code中打开此项目
2. 按 `F5` 启动扩展开发宿主
3. 在新窗口中测试扩展功能

### 打包

```bash
# 安装vsce
npm install -g @vscode/vsce

# 打包扩展
vsce package
```

## 技术栈

- TypeScript
- VS Code Extension API
- Axios (HTTP客户端)

## 许可证

MIT

## 贡献

欢迎提交Issue和Pull Request！

