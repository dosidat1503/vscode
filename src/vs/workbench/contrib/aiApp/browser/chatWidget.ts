/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { Disposable } from '../../../../base/common/lifecycle.js';
import { Event, Emitter } from '../../../../base/common/event.js';
import { $, addDisposableListener, Dimension } from '../../../../base/browser/dom.js';
import { INotificationService } from '../../../../platform/notification/common/notification.js';
import { localize } from '../../../../nls.js';

interface IChatMessage {
	role: 'user' | 'assistant';
	content: string;
	timestamp: Date;
}

export class ChatWidget extends Disposable {

	private readonly _onRequestWebsiteContent = this._register(new Emitter<void>());
	readonly onRequestWebsiteContent: Event<void> = this._onRequestWebsiteContent.event;

	private readonly container: HTMLElement;
	private header!: HTMLElement;
	private apiKeyContainer!: HTMLElement;
	private apiKeyInput!: HTMLInputElement;
	private messagesContainer!: HTMLElement;
	private inputContainer!: HTMLElement;
	private messageInput!: HTMLTextAreaElement;
	private sendButton!: HTMLElement;

	private messages: IChatMessage[] = [];
	private currentWebsiteUrl = '';
	private apiKey = '';

	constructor(
		parent: HTMLElement,
		@INotificationService private readonly notificationService: INotificationService
	) {
		super();

		this.container = $('.chat-widget');
		parent.appendChild(this.container);

		this.createHeader();
		this.createApiKeyInput();
		this.createMessagesArea();
		this.createInputArea();
		this.setupEventListeners();
		this.addWelcomeMessage();
	}

	private createHeader(): void {
		this.header = $('.chat-header');
		this.header.textContent = localize('aiApp.chatTitle', 'AI Assistant');
		this.container.appendChild(this.header);

		this.header.style.padding = '12px';
		this.header.style.fontWeight = 'bold';
		this.header.style.borderBottom = '1px solid var(--vscode-widget-border)';
		this.header.style.backgroundColor = 'var(--vscode-editor-background)';
		this.header.style.color = 'var(--vscode-editor-foreground)';
	}

	private createApiKeyInput(): void {
		this.apiKeyContainer = $('.api-key-container');
		this.container.appendChild(this.apiKeyContainer);

		const label = document.createElement('label');
		label.textContent = localize('aiApp.apiKeyLabel', 'Gemini API Key:');
		label.style.display = 'block';
		label.style.marginBottom = '4px';
		label.style.fontSize = '11px';
		label.style.color = 'var(--vscode-descriptionForeground)';

		this.apiKeyInput = document.createElement('input');
		this.apiKeyInput.type = 'password';
		this.apiKeyInput.placeholder = localize('aiApp.apiKeyPlaceholder', 'Enter your Gemini API key');
		this.apiKeyInput.style.width = '100%';
		this.apiKeyInput.style.padding = '4px';
		this.apiKeyInput.style.border = '1px solid var(--vscode-input-border)';
		this.apiKeyInput.style.borderRadius = '4px';
		this.apiKeyInput.style.backgroundColor = 'var(--vscode-input-background)';
		this.apiKeyInput.style.color = 'var(--vscode-input-foreground)';
		this.apiKeyInput.style.fontSize = '11px';

		this.apiKeyContainer.appendChild(label);
		this.apiKeyContainer.appendChild(this.apiKeyInput);

		this.apiKeyContainer.style.padding = '8px';
		this.apiKeyContainer.style.borderBottom = '1px solid var(--vscode-widget-border)';
	}

	private createMessagesArea(): void {
		this.messagesContainer = $('.messages-container');
		this.container.appendChild(this.messagesContainer);

		this.messagesContainer.style.flex = '1';
		this.messagesContainer.style.overflowY = 'auto';
		this.messagesContainer.style.padding = '8px';
		this.messagesContainer.style.backgroundColor = 'var(--vscode-editor-background)';
	}

	private createInputArea(): void {
		this.inputContainer = $('.input-container');
		this.container.appendChild(this.inputContainer);

		this.messageInput = document.createElement('textarea');
		this.messageInput.placeholder = localize('aiApp.messagePlaceholder', 'Ask about the website...');
		this.messageInput.rows = 3;
		this.messageInput.style.width = '100%';
		this.messageInput.style.padding = '8px';
		this.messageInput.style.border = '1px solid var(--vscode-input-border)';
		this.messageInput.style.borderRadius = '4px';
		this.messageInput.style.backgroundColor = 'var(--vscode-input-background)';
		this.messageInput.style.color = 'var(--vscode-input-foreground)';
		this.messageInput.style.resize = 'none';
		this.messageInput.style.fontFamily = 'inherit';
		this.messageInput.style.fontSize = '12px';

		this.sendButton = $('.send-button');
		this.sendButton.textContent = localize('aiApp.sendButton', 'Send');
		this.sendButton.style.marginTop = '8px';
		this.sendButton.style.padding = '6px 12px';
		this.sendButton.style.border = '1px solid var(--vscode-button-border)';
		this.sendButton.style.borderRadius = '4px';
		this.sendButton.style.backgroundColor = 'var(--vscode-button-background)';
		this.sendButton.style.color = 'var(--vscode-button-foreground)';
		this.sendButton.style.cursor = 'pointer';
		this.sendButton.style.width = '100%';

		this.inputContainer.appendChild(this.messageInput);
		this.inputContainer.appendChild(this.sendButton);

		this.inputContainer.style.padding = '8px';
		this.inputContainer.style.borderTop = '1px solid var(--vscode-widget-border)';
		this.inputContainer.style.backgroundColor = 'var(--vscode-editor-background)';

		// Setup container layout
		this.container.style.display = 'flex';
		this.container.style.flexDirection = 'column';
		this.container.style.height = '100%';
	}

	private setupEventListeners(): void {
		// Send button click
		this._register(addDisposableListener(this.sendButton, 'click', () => {
			this.sendMessage();
		}));

		// Enter key in message input (Ctrl+Enter to send)
		this._register(addDisposableListener(this.messageInput, 'keydown', (e) => {
			if (e.key === 'Enter' && e.ctrlKey) {
				e.preventDefault();
				this.sendMessage();
			}
		}));

		// API key change
		this._register(addDisposableListener(this.apiKeyInput, 'input', () => {
			this.apiKey = this.apiKeyInput.value;
		}));

		// Send button hover effects
		this._register(addDisposableListener(this.sendButton, 'mouseenter', () => {
			this.sendButton.style.backgroundColor = 'var(--vscode-button-hoverBackground)';
		}));

		this._register(addDisposableListener(this.sendButton, 'mouseleave', () => {
			this.sendButton.style.backgroundColor = 'var(--vscode-button-background)';
		}));
	}

	private addWelcomeMessage(): void {
		const welcomeMessage: IChatMessage = {
			role: 'assistant',
			content: localize('aiApp.welcomeMessage', "Hello! I'm your AI assistant. I can help you analyze and ask questions about websites. Please enter your Gemini API key above and load a website in the browser to get started."),
			timestamp: new Date()
		};
		this.messages.push(welcomeMessage);
		this.renderMessage(welcomeMessage);
	}

	private async sendMessage(): Promise<void> {
		const messageText = this.messageInput.value.trim();
		if (!messageText) {
			return;
		}

		if (!this.apiKey) {
			this.notificationService.warn(localize('aiApp.noApiKey', 'Please enter your Gemini API key first'));
			return;
		}

		// Clear input
		this.messageInput.value = '';

		// Add user message
		const userMessage: IChatMessage = {
			role: 'user',
			content: messageText,
			timestamp: new Date()
		};
		this.messages.push(userMessage);
		this.renderMessage(userMessage);

		// Show loading
		const loadingMessage = this.showLoadingMessage();

		try {
			// Get website content
			this._onRequestWebsiteContent.fire();
			const websiteContent = `Current website: ${this.currentWebsiteUrl}`;

			// Create prompt with website context
			const prompt = this.createPrompt(messageText, websiteContent);

			// Call Gemini API
			const response = await this.callGemini(prompt);

			// Remove loading message
			this.removeLoadingMessage(loadingMessage);

			// Add assistant response
			const assistantMessage: IChatMessage = {
				role: 'assistant',
				content: response,
				timestamp: new Date()
			};
			this.messages.push(assistantMessage);
			this.renderMessage(assistantMessage);

		} catch (error) {
			this.removeLoadingMessage(loadingMessage);

			const errorMessage: IChatMessage = {
				role: 'assistant',
				content: localize('aiApp.errorMessage', 'Sorry, I encountered an error: {0}', String(error)),
				timestamp: new Date()
			};
			this.messages.push(errorMessage);
			this.renderMessage(errorMessage);
		}

		// Scroll to bottom
		this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
	}

	private createPrompt(userQuestion: string, websiteContent: string): string {
		// Limit content length to avoid token limits
		const truncatedContent = websiteContent.length > 2000 ?
			websiteContent.substring(0, 2000) + '...' :
			websiteContent;

		return `You are an AI assistant helping users analyze websites.

Current website: ${this.currentWebsiteUrl}
Website context: ${truncatedContent}

User question: ${userQuestion}

Please provide a helpful and concise response based on the website context.`;
	}

	private async callGemini(prompt: string): Promise<string> {
		const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${this.apiKey}`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				contents: [{
					parts: [{
						text: prompt
					}]
				}],
				generationConfig: {
					temperature: 0.7,
					maxOutputTokens: 2048,
					candidateCount: 1
				}
			})
		});

		if (!response.ok) {
			throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
		}

		const data = await response.json();

		if (data.candidates && data.candidates[0]) {
			const candidate = data.candidates[0];

			// Check finish reason
			if (candidate.finishReason === 'SAFETY' || candidate.finishReason === 'RECITATION') {
				throw new Error('Response blocked by safety filters');
			}

			if (candidate.finishReason === 'MAX_TOKENS') {
				throw new Error('Response truncated due to token limit');
			}

			// Check content structure
			if (candidate.content && candidate.content.parts && candidate.content.parts[0] && candidate.content.parts[0].text) {
				return candidate.content.parts[0].text;
			} else {
				throw new Error('Empty or malformed response content');
			}
		} else {
			throw new Error('No valid response from Gemini API');
		}
	}

	private renderMessage(message: IChatMessage): void {
		const messageElement = $('.message');
		messageElement.style.marginBottom = '12px';
		messageElement.style.padding = '8px';
		messageElement.style.borderRadius = '4px';
		messageElement.style.backgroundColor = message.role === 'user'
			? 'var(--vscode-textCodeBlock-background)'
			: 'var(--vscode-editor-background)';
		messageElement.style.border = '1px solid var(--vscode-widget-border)';

		const roleElement = $('.message-role');
		roleElement.textContent = message.role === 'user' ? 'You' : 'AI Assistant';
		roleElement.style.fontWeight = 'bold';
		roleElement.style.marginBottom = '4px';
		roleElement.style.fontSize = '11px';
		roleElement.style.color = 'var(--vscode-descriptionForeground)';

		const contentElement = $('.message-content');
		contentElement.textContent = message.content;
		contentElement.style.fontSize = '12px';
		contentElement.style.lineHeight = '1.4';
		contentElement.style.color = 'var(--vscode-editor-foreground)';
		contentElement.style.whiteSpace = 'pre-wrap';

		messageElement.appendChild(roleElement);
		messageElement.appendChild(contentElement);
		this.messagesContainer.appendChild(messageElement);
	}

	private showLoadingMessage(): HTMLElement {
		const loadingElement = $('.loading-message');
		loadingElement.style.padding = '8px';
		loadingElement.style.fontStyle = 'italic';
		loadingElement.style.color = 'var(--vscode-descriptionForeground)';
		loadingElement.style.fontSize = '12px';
		loadingElement.textContent = localize('aiApp.thinking', 'AI is thinking...');

		this.messagesContainer.appendChild(loadingElement);
		this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;

		return loadingElement;
	}

	private removeLoadingMessage(loadingElement: HTMLElement): void {
		if (loadingElement.parentNode) {
			loadingElement.parentNode.removeChild(loadingElement);
		}
	}

	setCurrentWebsite(url: string): void {
		this.currentWebsiteUrl = url;

		// Add a system message about the new website
		const systemMessage: IChatMessage = {
			role: 'assistant',
			content: localize('aiApp.websiteLoaded', 'Website loaded: {0}. You can now ask me questions about this page!', url),
			timestamp: new Date()
		};
		this.messages.push(systemMessage);
		this.renderMessage(systemMessage);

		this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
	}

	layout(dimension: Dimension): void {
		this.container.style.width = `${dimension.width}px`;
		this.container.style.height = `${dimension.height}px`;
	}
}
