import type { IDataObject, INodeExecutionData, INodeType, INodeTypeDescription, IPollFunctions } from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

import { getForms, kpiRequest } from '../RinwKpi/shared';

/** Starts a workflow for every new response to a form in the KPI platform by RINW Company. */
export class RinwKpiTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'RINW KPI Trigger',
		name: 'rinwKpiTrigger',
		icon: { light: 'file:rinwKpiTrigger.svg', dark: 'file:rinwKpiTrigger.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: 'New response',
		description: 'Starts the workflow when a form in the KPI platform by RINW Company receives a new response',
		defaults: { name: 'RINW KPI Trigger' },
		polling: true,
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'rinwKpiApi', required: true }],
		properties: [
			{
				displayName: 'Form Name or ID',
				name: 'formId',
				type: 'options',
				typeOptions: { loadOptionsMethod: 'getForms' },
				required: true,
				default: '',
				description: 'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
			},
		],
	};

	methods = { loadOptions: { getForms } };

	async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
		const formId = encodeURIComponent(this.getNodeParameter('formId') as string);
		const state = this.getWorkflowStaticData('node') as { since?: number; formId?: string };

		// Test run: show the latest response so the user can map its fields.
		if (this.getMode() === 'manual') {
			const rows: IDataObject[] = [];
			let since = 0;
			for (;;) {
				const { data } = await kpiRequest.call(this, 'GET', `/forms/${formId}/responses`, { since, limit: 100 });
				if (!data.length) break;
				rows.splice(0, rows.length, data[data.length - 1]);
				if (data.length < 100) break;
				since = data[data.length - 1].receivedAt as number;
			}
			return rows.length ? [this.helpers.returnJsonArray(rows)] : null;
		}

		// First activation (or a different form): start from now, so old responses do not flood the workflow.
		if (state.since === undefined || state.formId !== formId) {
			state.since = Date.now();
			state.formId = formId;
			return null;
		}

		const rows: IDataObject[] = [];
		for (;;) {
			const { data } = await kpiRequest.call(this, 'GET', `/forms/${formId}/responses`, { since: state.since, limit: 100 });
			if (!data.length) break;
			rows.push(...data);
			state.since = data[data.length - 1].receivedAt as number;
			if (data.length < 100) break;
		}
		return rows.length ? [this.helpers.returnJsonArray(rows)] : null;
	}
}
