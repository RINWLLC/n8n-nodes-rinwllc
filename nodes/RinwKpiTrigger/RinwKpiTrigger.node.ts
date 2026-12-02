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
		const state = this.getWorkflowStaticData('node') as { since?: number; after?: string; formId?: string };

		// Test run: show the latest response so the user can map its fields.
		if (this.getMode() === 'manual') {
			const rows: IDataObject[] = [];
			let after: string | undefined;
			for (;;) {
				const { data } = await kpiRequest.call(this, 'GET', `/forms/${formId}/responses`, after ? { after, limit: 100 } : { since: 0, limit: 100 });
				if (!data.length) break;
				rows.splice(0, rows.length, data[data.length - 1]);
				if (data.length < 100) break;
				after = data[data.length - 1].id as string;
			}
			return rows.length ? [this.helpers.returnJsonArray(rows)] : null;
		}

		// First activation (or a different form): start from now, so old responses do not flood the workflow.
		if (state.since === undefined || state.formId !== formId) {
			state.since = Date.now();
			state.after = undefined;
			state.formId = formId;
			return null;
		}

		const rows: IDataObject[] = [];
		for (;;) {
			// After the first response is seen, continue by its id: responses that share a timestamp are never skipped.
			const { data } = await kpiRequest.call(this, 'GET', `/forms/${formId}/responses`, state.after ? { after: state.after, limit: 100 } : { since: state.since, limit: 100 });
			if (!data.length) break;
			rows.push(...data);
			state.after = data[data.length - 1].id as string;
			if (data.length < 100) break;
		}
		return rows.length ? [this.helpers.returnJsonArray(rows)] : null;
	}
}
