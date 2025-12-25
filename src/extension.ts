import * as vscode from 'vscode';
import { AIService } from './services/aiService';
import { CodeCompletionProvider } from './providers/codeCompletionProvider';
import { ChatPanel } from './panels/chatPanel';

let aiService: AIService;
let completionProvider: CodeCompletionProvider;

export function activate(context: vscode.ExtensionContext) {
    console.log('My AI Assistant扩展已激活');

    // 初始化AI服务
    aiService = new AIService();

    // 注册代码补全提供者
    const enableAutoComplete = vscode.workspace.getConfiguration('myAiAssistant').get<boolean>('enableAutoComplete', true);
    if (enableAutoComplete) {
        completionProvider = new CodeCompletionProvider(aiService);
        const completionDisposable = vscode.languages.registerCompletionItemProvider(
            { scheme: 'file' },
            completionProvider,
            '.', // 触发字符
            ' ', // 空格触发
            '\n' // 换行触发
        );
        context.subscriptions.push(completionDisposable);
    }

    // 注册命令
    const askAIDisposable = vscode.commands.registerCommand('myAiAssistant.askAI', async () => {
        const question = await vscode.window.showInputBox({
            prompt: '请输入您的问题',
            placeHolder: '例如：如何实现一个排序算法？'
        });

        if (question) {
            await handleAIQuestion(question);
        }
    });

    const explainCodeDisposable = vscode.commands.registerCommand('myAiAssistant.explainCode', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showWarningMessage('请先打开一个文件');
            return;
        }

        const selectedText = editor.document.getText(editor.selection);
        if (!selectedText) {
            vscode.window.showWarningMessage('请先选择要解释的代码');
            return;
        }

        await handleExplainCode(selectedText);
    });

    const generateCodeDisposable = vscode.commands.registerCommand('myAiAssistant.generateCode', async () => {
        const prompt = await vscode.window.showInputBox({
            prompt: '请描述您想要生成的代码',
            placeHolder: '例如：生成一个快速排序函数'
        });

        if (prompt) {
            await handleGenerateCode(prompt);
        }
    });

    const refactorCodeDisposable = vscode.commands.registerCommand('myAiAssistant.refactorCode', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showWarningMessage('请先打开一个文件');
            return;
        }

        const selectedText = editor.document.getText(editor.selection);
        if (!selectedText) {
            vscode.window.showWarningMessage('请先选择要重构的代码');
            return;
        }

        await handleRefactorCode(selectedText, editor);
    });

    // 注册聊天面板命令
    const openChatDisposable = vscode.commands.registerCommand('myAiAssistant.openChat', () => {
        ChatPanel.createOrShow(context.extensionUri, aiService);
    });

    context.subscriptions.push(
        askAIDisposable,
        explainCodeDisposable,
        generateCodeDisposable,
        refactorCodeDisposable,
        openChatDisposable
    );
}

async function handleAIQuestion(question: string) {
    const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right);
    statusBar.text = "$(sync~spin) AI正在思考...";
    statusBar.show();

    try {
        const response = await aiService.askQuestion(question);
        statusBar.hide();
        
        // 显示结果
        const doc = await vscode.workspace.openTextDocument({
            content: `问题: ${question}\n\n回答:\n${response}`,
            language: 'markdown'
        });
        await vscode.window.showTextDocument(doc);
    } catch (error: any) {
        statusBar.hide();
        vscode.window.showErrorMessage(`AI请求失败: ${error.message}`);
    }
}

async function handleExplainCode(code: string) {
    const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right);
    statusBar.text = "$(sync~spin) AI正在分析代码...";
    statusBar.show();

    try {
        const explanation = await aiService.explainCode(code);
        statusBar.hide();
        
        const doc = await vscode.workspace.openTextDocument({
            content: `代码:\n\`\`\`\n${code}\n\`\`\`\n\n解释:\n${explanation}`,
            language: 'markdown'
        });
        await vscode.window.showTextDocument(doc);
    } catch (error: any) {
        statusBar.hide();
        vscode.window.showErrorMessage(`代码解释失败: ${error.message}`);
    }
}

async function handleGenerateCode(prompt: string) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showWarningMessage('请先打开一个文件');
        return;
    }

    const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right);
    statusBar.text = "$(sync~spin) AI正在生成代码...";
    statusBar.show();

    try {
        const code = await aiService.generateCode(prompt, editor.document.languageId);
        statusBar.hide();
        
        // 在光标位置插入代码
        const position = editor.selection.active;
        await editor.edit(editBuilder => {
            editBuilder.insert(position, code);
        });
        
        vscode.window.showInformationMessage('代码已生成');
    } catch (error: any) {
        statusBar.hide();
        vscode.window.showErrorMessage(`代码生成失败: ${error.message}`);
    }
}

async function handleRefactorCode(code: string, editor: vscode.TextEditor) {
    const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right);
    statusBar.text = "$(sync~spin) AI正在重构代码...";
    statusBar.show();

    try {
        const refactoredCode = await aiService.refactorCode(code, editor.document.languageId);
        statusBar.hide();
        
        // 替换选中的代码
        await editor.edit(editBuilder => {
            editBuilder.replace(editor.selection, refactoredCode);
        });
        
        vscode.window.showInformationMessage('代码已重构');
    } catch (error: any) {
        statusBar.hide();
        vscode.window.showErrorMessage(`代码重构失败: ${error.message}`);
    }
}

export function deactivate() {
    console.log('My AI Assistant扩展已停用');
}

