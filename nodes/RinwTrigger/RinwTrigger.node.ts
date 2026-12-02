import type {
	IDataObject,
	IHookFunctions,
	INodeType,
	INodeTypeDescription,
	IWebhookFunctions,
	IWebhookResponseData,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import * as crypto from 'crypto';

import { kpiRequest } from '../RinwKpi/shared';

/** Events RINW can send. */
const EVENTS = [
	{ name: 'Response Created', value: 'response.created', description: 'A form received a response' },
	{ name: 'Response Reviewed', value: 'response.reviewed', description: "An application's status changed" },
	{ name: 'Message Status', value: 'message.status', description: 'WhatsApp delivery status (sent, delivered, read, failed) of a message your account sent' },
	{ name: 'Campaign Completed', value: 'campaign.completed', description: 'A campaign finished sending' },
	{ name: 'Reminder Confirmed', value: 'reminder.confirmed', description: 'A person confirmed a reminder' },
];

const TEST_EVENT = 'webhook.test';

type State = { webhookId?: string; secret?: string };

/** True when `signature` is `sha256=` and the hex HMAC-SHA256 of `raw` with `secret` (constant-time comparison). */
export function validSignature(raw: string | Buffer, signature: string | undefined, secret: string): boolean {
	if (!signature || !secret) return false;
	const expected = Buffer.from('sha256=' + crypto.createHmac('sha256', secret).update(raw).digest('hex'));
	const given = Buffer.from(signature);
	return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

const sameEvents = (a: string[], b: string[]) => a.length === b.length && a.every((e) => b.includes(e));

/**
 * Starts a workflow the moment RINW sends an event. On activation it registers this workflow's webhook address with the
 * RINW API (POST /v1/webhooks) and keeps the signing secret; on deactivation it deletes it. Every request is checked
 * against the X-RINW-Signature header before the workflow runs.
 */
export class RinwTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'RINW Trigger',
		name: 'rinwTrigger',
		icon: { light: 'file:rinwTrigger.svg', dark: 'file:rinwTrigger.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: '={{($parameter["events"] || []).join(", ")}}',
		description: 'Starts the workflow when RINW sends an event: new form responses, application reviews, WhatsApp message statuses',
		defaults: { name: 'RINW Trigger' },
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'rinwKpiApi', required: true }],
		webhooks: [{ name: 'default', httpMethod: 'POST', responseMode: 'onReceived', path: 'webhook' }],
		properties: [
			{
				displayName: 'Events',
				name: 'events',
				type: 'multiOptions',
				options: EVENTS,
				required: true,
				default: ['response.created'],
				description: 'The events that start the workflow',
			},
			{
				displayName: 'Include Test Events',
				name: 'includeTest',
				type: 'boolean',
				default: true,
				description: 'Whether a test sent from the KPI platform or the API (event webhook.test) also starts the workflow',
			},
		],
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const state = this.getWorkflowStaticData('node') as State;
				const url = this.getNodeWebhookUrl('default') as string;
				const events = this.getNodeParameter('events') as string[];
				const { data } = (await kpiRequest.call(this, 'GET', '/webhooks')) as { data: IDataObject[] };
				const mine = state.webhookId ? data.find((w) => w.id === state.webhookId) : undefined;
				if (mine && state.secret && mine.url === url && mine.active && sameEvents(mine.events as string[], events)) return true;
				// Out of date (other address or events, turned off, or the secret was lost): remove it and any copy for this
				// address, so create() registers a fresh one.
				for (const w of data) if (w.id === state.webhookId || w.url === url) await kpiRequest.call(this, 'POST', `/webhooks/${encodeURIComponent(w.id as string)}/delete`);
				delete state.webhookId;
				delete state.secret;
				return false;
			},

			async create(this: IHookFunctions): Promise<boolean> {
				const state = this.getWorkflowStaticData('node') as State;
				const url = this.getNodeWebhookUrl('default') as string;
				if (!url.startsWith('https://')) {
					throw new NodeOperationError(this.getNode(), 'RINW sends events only to https addresses. Set WEBHOOK_URL of this n8n instance to its public https address.');
				}
				const events = this.getNodeParameter('events') as string[];
				const workflow = this.getWorkflow();
				const created = (await kpiRequest.call(this, 'POST', '/webhooks', undefined, {
					url,
					events,
					description: `n8n: ${workflow.name ?? workflow.id ?? 'workflow'}`.slice(0, 120),
				})) as IDataObject;
				if (!created.id || !created.secret) throw new NodeOperationError(this.getNode(), 'RINW did not return the webhook id and secret');
				state.webhookId = created.id as string;
				state.secret = created.secret as string;
				return true;
			},

			async delete(this: IHookFunctions): Promise<boolean> {
				const state = this.getWorkflowStaticData('node') as State;
				if (state.webhookId) {
					try {
						// POST …/delete: the same as DELETE /v1/webhooks/{id}, and it passes proxies that refuse DELETE.
						await kpiRequest.call(this, 'POST', `/webhooks/${encodeURIComponent(state.webhookId)}/delete`);
					} catch (e) {
						// Already gone (deleted in the platform) is fine; anything else is reported.
						const status = (e as { httpCode?: string; response?: { status?: number } }).httpCode ?? String((e as { response?: { status?: number } }).response?.status ?? '');
						if (status !== '404') return false;
					}
				}
				delete state.webhookId;
				delete state.secret;
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const state = this.getWorkflowStaticData('node') as State;
		const req = this.getRequestObject() as unknown as { rawBody?: Buffer };
		const body = this.getBodyData() as IDataObject;
		// Verify the raw bytes RINW signed. n8n keeps them as rawBody; the JSON re-serialised is identical as a fallback.
		const raw = req.rawBody && req.rawBody.length ? req.rawBody : JSON.stringify(body);
		const signature = this.getHeaderData()['x-rinw-signature'] as string | undefined;
		if (!state.secret || !validSignature(raw, signature, state.secret)) {
			const res = this.getResponseObject();
			res.status(401).send('Invalid signature');
			return { noWebhookResponse: true };
		}
		const event = String(body.event ?? '');
		const events = this.getNodeParameter('events') as string[];
		const includeTest = this.getNodeParameter('includeTest', true) as boolean;
		// Acknowledge events this workflow does not use, so RINW does not retry them.
		if (!(events.includes(event) || (event === TEST_EVENT && includeTest))) return { webhookResponse: 'ok' };
		return {
			webhookResponse: 'ok',
			workflowData: [this.helpers.returnJsonArray([{ ...body, deliveryId: this.getHeaderData()['x-rinw-delivery'] ?? null }])],
		};
	}
}
