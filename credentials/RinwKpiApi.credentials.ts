import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	INodeProperties,
} from 'n8n-workflow';

/** API key for the KPI platform by RINW Company (create it in the platform: My forms → API keys). */
export class RinwKpiApi implements ICredentialType {
	name = 'rinwKpiApi';
	displayName = 'RINW KPI API';
	icon: Icon = { light: 'file:rinwKpiApi.svg', dark: 'file:rinwKpiApi.dark.svg' };
	documentationUrl = 'https://github.com/RINWLLC/n8n-nodes-rinwllc#rinw-kpi';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Create a key in the KPI platform (https://m.rinw.sa): My forms → API keys',
		},
		{
			displayName: 'API Address',
			name: 'baseUrl',
			type: 'string',
			default: 'https://api.rinw.sa/v1',
			description: 'Keep the default unless RINW gave you another address',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: { headers: { Authorization: '=Bearer {{$credentials.apiKey}}' } },
	};

	test: ICredentialTestRequest = {
		request: { baseURL: '={{$credentials.baseUrl}}', url: '/me' },
	};
}
