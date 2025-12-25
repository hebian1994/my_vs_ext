import * as vscode from 'vscode';
import axios, { AxiosInstance } from 'axios';

export class AIService {
    private apiKey: string;
    private apiEndpoint: string;
    private model: string;
    private maxTokens: number;
    private httpClient: AxiosInstance;

    constructor() {
        const config = vscode.workspace.getConfiguration('myAiAssistant');
        this.apiKey = config.get<string>('apiKey', '');
        this.apiEndpoint = config.get<string>('apiEndpoint', 'https://api.openai.com/v1/chat/completions');
        this.model = config.get<string>('model', 'gpt-3.5-turbo');
        this.maxTokens = config.get<number>('maxTokens', 1000);

        this.httpClient = axios.create({
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json',
            }
        });

        // 监听配置变化
        vscode.workspace.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('myAiAssistant')) {
                this.updateConfiguration();
            }
        });
    }

    private updateConfiguration() {
        const config = vscode.workspace.getConfiguration('myAiAssistant');
        this.apiKey = config.get<string>('apiKey', '');
        this.apiEndpoint = config.get<string>('apiEndpoint', 'https://api.openai.com/v1/chat/completions');
        this.model = config.get<string>('model', 'gpt-3.5-turbo');
        this.maxTokens = config.get<number>('maxTokens', 1000);
    }

    private async callAI(messages: Array<{ role: string; content: string }>): Promise<string> {
        if (!this.apiKey) {
            throw new Error('请先配置AI API密钥 (myAiAssistant.apiKey)');
        }

        try {
            const response = await this.httpClient.post(
                this.apiEndpoint,
                {
                    model: this.model,
                    messages: messages,
                    max_tokens: this.maxTokens,
                    temperature: 0.7
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`
                    }
                }
            );

            const content = response.data.choices?.[0]?.message?.content;
            if (!content) {
                throw new Error('AI返回了空响应');
            }

            return content.trim();
        } catch (error: any) {
            if (error.response) {
                throw new Error(`API错误: ${error.response.status} - ${error.response.data?.error?.message || error.message}`);
            } else if (error.request) {
                throw new Error('无法连接到AI服务，请检查网络连接');
            } else {
                throw new Error(`请求失败: ${error.message}`);
            }
        }
    }

    async askQuestion(question: string): Promise<string> {
        const messages = [
            {
                role: 'system',
                content: '你是一个专业的编程助手，能够帮助开发者解决编程问题。请用中文回答。'
            },
            {
                role: 'user',
                content: question
            }
        ];

        return await this.callAI(messages);
    }

    async explainCode(code: string): Promise<string> {
        const messages = [
            {
                role: 'system',
                content: '你是一个专业的代码解释助手。请用中文详细解释代码的功能、逻辑和实现细节。'
            },
            {
                role: 'user',
                content: `请解释以下代码：\n\`\`\`\n${code}\n\`\`\``
            }
        ];

        return await this.callAI(messages);
    }

    async generateCode(prompt: string, language: string = 'javascript'): Promise<string> {
        const messages = [
            {
                role: 'system',
                content: `你是一个专业的代码生成助手。请根据用户的需求生成高质量的${language}代码。只返回代码，不要包含额外的解释。`
            },
            {
                role: 'user',
                content: `请生成以下需求的代码：${prompt}`
            }
        ];

        const response = await this.callAI(messages);
        // 尝试提取代码块
        const codeMatch = response.match(/```(?:\w+)?\n([\s\S]*?)```/);
        return codeMatch ? codeMatch[1].trim() : response.trim();
    }

    async refactorCode(code: string, language: string = 'javascript'): Promise<string> {
        const messages = [
            {
                role: 'system',
                content: `你是一个专业的代码重构助手。请优化和重构代码，使其更加清晰、高效和可维护。只返回重构后的代码，不要包含额外的解释。`
            },
            {
                role: 'user',
                content: `请重构以下${language}代码：\n\`\`\`${language}\n${code}\n\`\`\``
            }
        ];

        const response = await this.callAI(messages);
        // 尝试提取代码块
        const codeMatch = response.match(/```(?:\w+)?\n([\s\S]*?)```/);
        return codeMatch ? codeMatch[1].trim() : response.trim();
    }

    async getCompletion(context: string, prefix: string): Promise<string[]> {
        const messages = [
            {
                role: 'system',
                content: '你是一个代码补全助手。根据上下文和前缀，提供简洁的代码补全建议。只返回代码片段，不要解释。'
            },
            {
                role: 'user',
                content: `上下文：\n\`\`\`\n${context}\n\`\`\`\n\n前缀：${prefix}\n\n请提供代码补全建议（只返回代码，不要解释）：`
            }
        ];

        try {
            const response = await this.callAI(messages);
            // 返回多个补全建议（这里简化处理，实际可以更智能地分割）
            return [response.trim()];
        } catch (error) {
            return [];
        }
    }
}

