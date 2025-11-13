/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { EditorPane } from '../../../browser/parts/editor/editorPane.js';
import { AIAppEditorInput } from './aiAppEditorInput.js';
import { ITelemetryService } from '../../../../platform/telemetry/common/telemetry.js';
import { IStorageService } from '../../../../platform/storage/common/storage.js';
import { IThemeService } from '../../../../platform/theme/common/themeService.js';
import { CancellationToken } from '../../../../base/common/cancellation.js';
import { Dimension } from '../../../../base/browser/dom.js';
import { AIAppWidget } from './aiAppWidget.js';
import { IInstantiationService } from '../../../../platform/instantiation/common/instantiation.js';
import { IEditorOptions } from '../../../../platform/editor/common/editor.js';
import { IEditorGroup } from '../../../services/editor/common/editorGroupsService.js';

export class AIAppEditorPane extends EditorPane {

	static readonly ID = 'workbench.editor.aiApp';

	private aiAppWidget: AIAppWidget | undefined;

	constructor(
		group: IEditorGroup,
		@ITelemetryService telemetryService: ITelemetryService,
		@IThemeService themeService: IThemeService,
		@IStorageService storageService: IStorageService,
		@IInstantiationService private readonly instantiationService: IInstantiationService
	) {
		super(AIAppEditorPane.ID, group, telemetryService, themeService, storageService);
	}

	protected createEditor(parent: HTMLElement): void {
		this.aiAppWidget = this.instantiationService.createInstance(AIAppWidget, parent);
	}

	override async setInput(input: AIAppEditorInput, options: IEditorOptions | undefined, context: object, token: CancellationToken): Promise<void> {
		await super.setInput(input, options, context, token);

		if (this.aiAppWidget) {
			this.aiAppWidget.focus();
		}
	}

	override layout(dimension: Dimension): void {
		if (this.aiAppWidget) {
			this.aiAppWidget.layout(dimension);
		}
	}

	override focus(): void {
		if (this.aiAppWidget) {
			this.aiAppWidget.focus();
		}
	}

	override dispose(): void {
		this.aiAppWidget?.dispose();
		super.dispose();
	}
}
