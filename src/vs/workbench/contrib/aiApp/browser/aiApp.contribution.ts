/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { registerWorkbenchContribution2, WorkbenchPhase } from '../../../common/contributions.js';
import { AIAppContribution } from './aiAppContribution.js';
import { AIAppEditorPane } from './aiAppEditorPane.js';
import { AIAppEditorInput } from './aiAppEditorInput.js';
import { Registry } from '../../../../platform/registry/common/platform.js';
import { IEditorPaneRegistry, EditorPaneDescriptor } from '../../../browser/editor.js';
import { EditorExtensions } from '../../../common/editor.js';
import { SyncDescriptor } from '../../../../platform/instantiation/common/descriptors.js';

// Register the AI App editor pane
Registry.as<IEditorPaneRegistry>(EditorExtensions.EditorPane)
	.registerEditorPane(
		EditorPaneDescriptor.create(
			AIAppEditorPane,
			AIAppEditorPane.ID,
			'AI Website Assistant'
		),
		[new SyncDescriptor(AIAppEditorInput)]
	);

// Register the AI App contribution
registerWorkbenchContribution2(AIAppContribution.ID, AIAppContribution, WorkbenchPhase.AfterRestored);
