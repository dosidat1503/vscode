/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { Disposable } from '../../../../base/common/lifecycle.js';
import { IWorkbenchContribution } from '../../../common/contributions.js';
import { IInstantiationService } from '../../../../platform/instantiation/common/instantiation.js';
import { IEditorGroupsService } from '../../../services/editor/common/editorGroupsService.js';
import { AIAppEditorInput } from './aiAppEditorInput.js';
import { IEditorService } from '../../../services/editor/common/editorService.js';

export class AIAppContribution extends Disposable implements IWorkbenchContribution {
	static readonly ID = 'workbench.contrib.aiApp';

	constructor(
		@IInstantiationService private readonly instantiationService: IInstantiationService,
		@IEditorGroupsService private readonly editorGroupsService: IEditorGroupsService,
		@IEditorService private readonly editorService: IEditorService
	) {
		super();
		this.init();
	}

	private async init(): Promise<void> {
		// Wait for the workbench to be fully restored
		await this.editorGroupsService.whenReady;

		// Create and open the AI App editor
		const aiAppInput = this.instantiationService.createInstance(AIAppEditorInput);
		await this.editorService.openEditor(aiAppInput);
	}
}
