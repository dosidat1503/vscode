/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { Disposable } from '../../../../base/common/lifecycle.js';
import { $, Dimension } from '../../../../base/browser/dom.js';
import { IInstantiationService } from '../../../../platform/instantiation/common/instantiation.js';
import { BrowserWidget } from './browserWidget.js';
import { ChatWidget } from './chatWidget.js';

export class AIAppWidget extends Disposable {

	private readonly container: HTMLElement;
	private readonly browserContainer: HTMLElement;
	private readonly chatContainer: HTMLElement;
	private browserWidget: BrowserWidget | undefined;
	private chatWidget: ChatWidget | undefined;

	constructor(
		parent: HTMLElement,
		@IInstantiationService private readonly instantiationService: IInstantiationService
	) {
		super();

		this.container = $('.ai-app-container');
		parent.appendChild(this.container);

		// Create the layout: 80% for browser (left), 20% for chat (right)
		this.browserContainer = $('.browser-container');
		this.chatContainer = $('.chat-container');

		this.container.appendChild(this.browserContainer);
		this.container.appendChild(this.chatContainer);

		this.setupLayout();
		this.createWidgets();
	}

	private setupLayout(): void {
		// Set up CSS for the container
		this.container.style.display = 'flex';
		this.container.style.width = '100%';
		this.container.style.height = '100%';
		this.container.style.overflow = 'hidden';

		// Browser takes 80% width
		this.browserContainer.style.width = '80%';
		this.browserContainer.style.height = '100%';
		this.browserContainer.style.borderRight = '1px solid var(--vscode-widget-border)';

		// Chat takes 20% width
		this.chatContainer.style.width = '20%';
		this.chatContainer.style.height = '100%';
		this.chatContainer.style.backgroundColor = 'var(--vscode-sideBar-background)';
	}

	private createWidgets(): void {
		this.browserWidget = this.instantiationService.createInstance(BrowserWidget, this.browserContainer);
		this.chatWidget = this.instantiationService.createInstance(ChatWidget, this.chatContainer);

		// Connect browser and chat widgets for communication
		this.setupWidgetCommunication();
	}

	private setupWidgetCommunication(): void {
		if (this.browserWidget && this.chatWidget) {
			// When browser navigates to a page, inform the chat widget
			this._register(this.browserWidget.onDidNavigate(url => {
				this.chatWidget?.setCurrentWebsite(url);
			}));

			// When chat needs website content, get it from browser
			this._register(this.chatWidget.onRequestWebsiteContent(() => {
				return this.browserWidget?.getPageContent() || '';
			}));
		}
	}

	layout(dimension: Dimension): void {
		this.container.style.width = `${dimension.width}px`;
		this.container.style.height = `${dimension.height}px`;

		if (this.browserWidget) {
			this.browserWidget.layout(new Dimension(dimension.width * 0.8, dimension.height));
		}

		if (this.chatWidget) {
			this.chatWidget.layout(new Dimension(dimension.width * 0.2, dimension.height));
		}
	}

	focus(): void {
		if (this.browserWidget) {
			this.browserWidget.focus();
		}
	}

	override dispose(): void {
		this.browserWidget?.dispose();
		this.chatWidget?.dispose();
		super.dispose();
	}
}
