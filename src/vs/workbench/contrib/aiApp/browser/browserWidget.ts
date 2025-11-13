/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { Disposable } from '../../../../base/common/lifecycle.js';
import { Event, Emitter } from '../../../../base/common/event.js';
import { $, addDisposableListener, Dimension } from '../../../../base/browser/dom.js';
import { INotificationService } from '../../../../platform/notification/common/notification.js';
import { localize } from '../../../../nls.js';

export class BrowserWidget extends Disposable {

	private readonly _onDidNavigate = this._register(new Emitter<string>());
	readonly onDidNavigate: Event<string> = this._onDidNavigate.event;

	private readonly container: HTMLElement;
	private toolbar!: HTMLElement;
	private urlInput!: HTMLInputElement;
	private loadButton!: HTMLElement;
	private browserFrame!: HTMLIFrameElement;

	private currentUrl = '';

	constructor(
		parent: HTMLElement,
		@INotificationService private readonly notificationService: INotificationService
	) {
		super();

		this.container = $('.browser-widget');
		parent.appendChild(this.container);

		this.createToolbar();
		this.createBrowserFrame();
		this.setupEventListeners();
	}

	private createToolbar(): void {
		this.toolbar = $('.browser-toolbar');
		this.container.appendChild(this.toolbar);

		// URL input
		this.urlInput = document.createElement('input');
		this.urlInput.type = 'text';
		this.urlInput.className = 'url-input';
		this.urlInput.placeholder = localize('aiApp.urlPlaceholder', 'Enter website URL (e.g., https://vnexpress.net)');
		this.urlInput.value = 'https://vnexpress.net';
		this.toolbar.appendChild(this.urlInput);

		// Load button
		this.loadButton = $('.load-button');
		this.loadButton.textContent = localize('aiApp.loadButton', 'Load');
		this.loadButton.setAttribute('role', 'button');
		this.loadButton.setAttribute('aria-label', localize('aiApp.loadButtonAriaLabel', 'Load website'));
		this.toolbar.appendChild(this.loadButton);

		// Styling
		this.toolbar.style.display = 'flex';
		this.toolbar.style.padding = '8px';
		this.toolbar.style.borderBottom = '1px solid var(--vscode-widget-border)';
		this.toolbar.style.backgroundColor = 'var(--vscode-editor-background)';

		this.urlInput.style.flex = '1';
		this.urlInput.style.marginRight = '8px';
		this.urlInput.style.padding = '4px 8px';
		this.urlInput.style.border = '1px solid var(--vscode-input-border)';
		this.urlInput.style.borderRadius = '4px';
		this.urlInput.style.backgroundColor = 'var(--vscode-input-background)';
		this.urlInput.style.color = 'var(--vscode-input-foreground)';

		this.loadButton.style.padding = '4px 12px';
		this.loadButton.style.border = '1px solid var(--vscode-button-border)';
		this.loadButton.style.borderRadius = '4px';
		this.loadButton.style.backgroundColor = 'var(--vscode-button-background)';
		this.loadButton.style.color = 'var(--vscode-button-foreground)';
		this.loadButton.style.cursor = 'pointer';
	}

	private createBrowserFrame(): void {
		this.browserFrame = document.createElement('iframe');
		this.browserFrame.className = 'browser-frame';
		this.browserFrame.style.width = '100%';
		this.browserFrame.style.height = 'calc(100% - 40px)'; // Subtract toolbar height
		this.browserFrame.style.border = 'none';
		this.browserFrame.style.backgroundColor = 'white';

		// Set sandbox attributes for security while allowing forms and scripts for functionality
		this.browserFrame.sandbox.add('allow-same-origin', 'allow-scripts', 'allow-forms', 'allow-popups');

		this.container.appendChild(this.browserFrame);
	}

	private setupEventListeners(): void {
		// Load button click
		this._register(addDisposableListener(this.loadButton, 'click', () => {
			this.loadUrl(this.urlInput.value);
		}));

		// Enter key in URL input
		this._register(addDisposableListener(this.urlInput, 'keydown', (e) => {
			if (e.key === 'Enter') {
				this.loadUrl(this.urlInput.value);
			}
		}));

		// Load button hover effects
		this._register(addDisposableListener(this.loadButton, 'mouseenter', () => {
			this.loadButton.style.backgroundColor = 'var(--vscode-button-hoverBackground)';
		}));

		this._register(addDisposableListener(this.loadButton, 'mouseleave', () => {
			this.loadButton.style.backgroundColor = 'var(--vscode-button-background)';
		}));
	}

	private loadUrl(url: string): void {
		if (!url) {
			this.notificationService.warn(localize('aiApp.emptyUrl', 'Please enter a URL'));
			return;
		}

		// Ensure URL has protocol
		if (!url.match(/^https?:\/\//)) {
			url = 'https://' + url;
			this.urlInput.value = url;
		}

		try {
			this.browserFrame.src = url;
			this.currentUrl = url;
			this._onDidNavigate.fire(url);
		} catch (error) {
			this.notificationService.error(localize('aiApp.loadError', 'Failed to load URL: {0}', url));
		}
	}

	getPageContent(): string {
		// Note: Due to CORS restrictions, we can't directly access iframe content
		// In a real implementation, this would need to use a proxy server or other method
		// For now, return the current URL as the "content"
		return `Current page: ${this.currentUrl}`;
	}

	layout(dimension: Dimension): void {
		this.container.style.width = `${dimension.width}px`;
		this.container.style.height = `${dimension.height}px`;
	}

	focus(): void {
		this.urlInput.focus();
	}
}
