import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
	Icon,
} from 'n8n-workflow';

export class UttapenApi implements ICredentialType {
	name = 'uttapenApi';

	displayName = 'Uttapen API';

	icon: Icon = { light: 'file:../icons/uttapen.svg', dark: 'file:../icons/uttapen.dark.svg' };

	documentationUrl = 'https://uttapen.ir/en/docs';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			placeholder: 'sk-up-...',
			description: 'Your Uttapen API key. Create one in your Uttapen dashboard.',
		},
		{
			displayName: 'Base URL',
			name: 'url',
			type: 'string',
			default: 'https://api.uttapen.ir/v1',
			description: 'Base URL of the Uttapen API. Change it only if you were given a different endpoint.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.url}}',
			url: '/uttapen/me',
			method: 'GET',
		},
	};
}
