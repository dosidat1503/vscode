/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { EditorInput } from '../../../common/editor/editorInput.js';
import { URI } from '../../../../base/common/uri.js';
import { ThemeIcon } from '../../../../base/common/themables.js';
import { Codicon } from '../../../../base/common/codicons.js';

export class AIAppEditorInput extends EditorInput {

	static readonly ID = 'workbench.input.aiApp';

	static readonly resource = URI.from({
		scheme: 'aiapp',
		path: '/aiapp'
	});

	override get typeId(): string {
		return AIAppEditorInput.ID;
	}

	override get resource(): URI {
		return AIAppEditorInput.resource;
	}

	override getName(): string {
		return 'AI Website Assistant';
	}

	override getIcon(): ThemeIcon | undefined {
		return Codicon.globe;
	}

	override matches(otherInput: EditorInput): boolean {
		return otherInput instanceof AIAppEditorInput;
	}
}
