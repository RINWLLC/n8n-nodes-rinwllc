import type { IDataObject, IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription, JsonObject } from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes } from 'n8n-workflow';

import { getForms, kpiRequest } from './shared';

/** Read forms and responses from the KPI platform by RINW Company, and review applications. */
export class RinwKpi implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'RINW KPI',
		name: 'rinwKpi',
		icon: { light: 'file:rinwKpi.svg', dark: 'file:rinwKpi.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Forms and responses from the KPI platform by RINW Company (WhatsApp forms)',
		defaults: { name: 'RINW KPI' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [{ name: 'rinwKpiApi', required: true }],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Form', value: 'form' },
					{ name: 'Response', value: 'response' },
				],
				default: 'response',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['form'] } },
				options: [
					{ name: 'Get', value: 'get', action: 'Get a form', description: 'Get one form' },
					{ name: 'Get Many', value: 'getAll', action: 'Get many forms', description: 'Get many your forms' },
				],
				default: 'getAll',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['response'] } },
				options: [
					{ name: 'Get', value: 'get', action: 'Get a response', description: 'Get one response' },
					{ name: 'Get Many', value: 'getAll', action: 'Get many responses', description: 'Get the responses of a form' },
					{ name: 'Review Application', value: 'review', action: 'Review an application', description: 'Set the status and note of an application, and optionally notify the applicant on WhatsApp' },
				],
				default: 'getAll',
			},
			{
				displayName: 'Form Name or ID',
				name: 'formId',
				type: 'options',
				typeOptions: { loadOptionsMethod: 'getForms' },
				required: true,
				default: '',
				description: 'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
				displayOptions: { show: { resource: ['form'], operation: ['get'] } },
			},
			{
				displayName: 'Form Name or ID',
				name: 'formId',
				type: 'options',
				typeOptions: { loadOptionsMethod: 'getForms' },
				required: true,
				default: '',
				description: 'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
				displayOptions: { show: { resource: ['response'], operation: ['getAll'] } },
			},
			{
				displayName: 'Return All',
				name: 'returnAll',
				type: 'boolean',
				default: false,
				description: 'Whether to return all results or only up to a given limit',
				displayOptions: { show: { resource: ['response'], operation: ['getAll'] } },
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 50,
				description: 'Max number of results to return',
				displayOptions: { show: { resource: ['response'], operation: ['getAll'], returnAll: [false] } },
			},
			{
				displayName: 'Received After',
				name: 'since',
				type: 'dateTime',
				default: '',
				description: 'Only responses received after this time',
				displayOptions: { show: { resource: ['response'], operation: ['getAll'] } },
			},
			{
				displayName: 'Response ID',
				name: 'responseId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: { show: { resource: ['response'], operation: ['get', 'review'] } },
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Accepted', value: 'accepted' },
					{ name: 'New', value: 'new' },
					{ name: 'Rejected', value: 'rejected' },
					{ name: 'Shortlisted', value: 'shortlisted' },
					{ name: 'Under Review', value: 'review' },
				],
				default: 'review',
				displayOptions: { show: { resource: ['response'], operation: ['review'] } },
			},
			{
				displayName: 'Note',
				name: 'note',
				type: 'string',
				typeOptions: { rows: 2 },
				default: '',
				displayOptions: { show: { resource: ['response'], operation: ['review'] } },
			},
			{
				displayName: 'Notify Applicant on WhatsApp',
				name: 'notify',
				type: 'boolean',
				default: false,
				description: 'Whether to send the applicant the new status on WhatsApp (works within 24 hours of their last message)',
				displayOptions: { show: { resource: ['response'], operation: ['review'] } },
			},
		],
	};

	methods = { loadOptions: { getForms } };

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const out: INodeExecutionData[] = [];
		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;
				let result: IDataObject | IDataObject[];
				if (resource === 'form' && operation === 'getAll') {
					result = (await kpiRequest.call(this, 'GET', '/forms')).data;
				} else if (resource === 'form') {
					result = await kpiRequest.call(this, 'GET', `/forms/${encodeURIComponent(this.getNodeParameter('formId', i) as string)}`);
				} else if (operation === 'getAll') {
					const formId = encodeURIComponent(this.getNodeParameter('formId', i) as string);
					const returnAll = this.getNodeParameter('returnAll', i) as boolean;
					const limit = returnAll ? Infinity : (this.getNodeParameter('limit', i) as number);
					const sinceParam = this.getNodeParameter('since', i) as string;
					const since = sinceParam ? new Date(sinceParam).getTime() : 0;
					const rows: IDataObject[] = [];
					// Continue after the last response id, so responses that share a timestamp are never skipped.
					let after: string | undefined;
					while (rows.length < limit) {
						const size = Math.min(100, limit - rows.length);
						const { data } = await kpiRequest.call(this, 'GET', `/forms/${formId}/responses`, after ? { after, limit: size } : { since, limit: size });
						rows.push(...data);
						if (data.length < size) break;
						after = data[data.length - 1].id as string;
					}
					result = rows;
				} else if (operation === 'get') {
					result = await kpiRequest.call(this, 'GET', `/responses/${encodeURIComponent(this.getNodeParameter('responseId', i) as string)}`);
				} else {
					const note = this.getNodeParameter('note', i) as string;
					result = await kpiRequest.call(this, 'POST', `/responses/${encodeURIComponent(this.getNodeParameter('responseId', i) as string)}/review`, undefined, {
						status: this.getNodeParameter('status', i) as string,
						...(note ? { note } : {}),
						notify: this.getNodeParameter('notify', i) as boolean,
					});
				}
				const list = Array.isArray(result) ? result : [result];
				out.push(...list.map((json) => ({ json, pairedItem: { item: i } })));
			} catch (error) {
				if (this.continueOnFail()) {
					out.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}
		return [out];
	}
}
