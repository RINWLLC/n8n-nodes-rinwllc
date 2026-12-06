import type { IDataObject, IExecuteFunctions, IHookFunctions, ILoadOptionsFunctions, INodePropertyOptions, IPollFunctions } from 'n8n-workflow';

type Ctx = IExecuteFunctions | ILoadOptionsFunctions | IPollFunctions | IHookFunctions;

/** One call to the RINW KPI API (api.rinw.sa/v1) with the node's credential. */
export async function kpiRequest(this: Ctx, method: 'GET' | 'POST', path: string, qs?: IDataObject, body?: IDataObject): Promise<IDataObject> {
	const { baseUrl } = await this.getCredentials('rinwKpiApi');
	return this.helpers.httpRequestWithAuthentication.call(this, 'rinwKpiApi', {
		method,
		url: `${String(baseUrl || 'https://api.rinw.sa/v1').replace(/\/+$/, '')}${path}`,
		qs,
		body,
		json: true,
	});
}

/** The account's forms, for the form picker. */
export async function getForms(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const { data } = await kpiRequest.call(this, 'GET', '/forms');
	return (data as IDataObject[]).map((f) => ({
		name: `${f.title}${f.status === 'published' ? '' : ' (draft)'}`,
		value: f.id as string,
	}));
}
