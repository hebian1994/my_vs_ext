import * as vscode from 'vscode';
import { AIService } from '../services/aiService';

export class CodeCompletionProvider implements vscode.CompletionItemProvider {
    private aiService: AIService;
    private cache: Map<string, vscode.CompletionItem[]> = new Map();

    constructor(aiService: AIService) {
        this.aiService = aiService;
    }

    async provideCompletionItems(
        document: vscode.TextDocument,
        position: vscode.Position,
        token: vscode.CancellationToken,
        context: vscode.CompletionContext
    ): Promise<vscode.CompletionItem[] | vscode.CompletionList | undefined> {
        // 获取当前行的文本
        const lineText = document.lineAt(position.line).text;
        const textBeforeCursor = lineText.substring(0, position.character);
        
        // 如果光标前没有足够的上下文，不提供补全
        if (textBeforeCursor.trim().length < 3) {
            return undefined;
        }

        // 获取上下文（当前行前后各5行）
        const startLine = Math.max(0, position.line - 5);
        const endLine = Math.min(document.lineCount - 1, position.line + 5);
        const contextText = document.getText(
            new vscode.Range(
                new vscode.Position(startLine, 0),
                new vscode.Position(endLine, document.lineAt(endLine).text.length)
            )
        );

        // 提取前缀（最后一个单词或短语）
        const prefixMatch = textBeforeCursor.match(/(\w+\.?\w*)$/);
        const prefix = prefixMatch ? prefixMatch[1] : textBeforeCursor.trim();

        // 检查缓存
        const cacheKey = `${document.uri.toString()}:${position.line}:${prefix}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }

        // 异步获取AI补全建议
        this.getAICompletions(contextText, prefix, position, document.languageId)
            .then(completions => {
                if (completions && completions.length > 0) {
                    this.cache.set(cacheKey, completions);
                }
            })
            .catch(err => {
                console.error('AI补全失败:', err);
            });

        // 返回空数组，让AI补全异步加载
        return [];
    }

    private async getAICompletions(
        context: string,
        prefix: string,
        position: vscode.Position,
        language: string
    ): Promise<vscode.CompletionItem[]> {
        try {
            const suggestions = await this.aiService.getCompletion(context, prefix);
            
            return suggestions.map((suggestion, index) => {
                const item = new vscode.CompletionItem(
                    suggestion.substring(0, 50) + '...',
                    vscode.CompletionItemKind.Snippet
                );
                item.insertText = suggestion;
                item.detail = 'AI建议';
                item.documentation = new vscode.MarkdownString(`AI生成的代码补全建议`);
                item.sortText = `0${index}`;
                return item;
            });
        } catch (error) {
            console.error('获取AI补全失败:', error);
            return [];
        }
    }

    resolveCompletionItem?(
        item: vscode.CompletionItem,
        token: vscode.CancellationToken
    ): vscode.ProviderResult<vscode.CompletionItem> {
        return item;
    }
}

