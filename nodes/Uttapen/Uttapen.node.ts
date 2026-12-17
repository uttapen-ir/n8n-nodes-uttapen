import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';
import { modelProperty } from '../shared/descriptions';
import { searchModels } from '../shared/searchModels';
import { uttapenApiRequest } from '../shared/transport';

type ChatMessage = {
	role: string;
	content: string;
};

type ChatOptions = {
	temperature?: number;
	maxTokens?: number;
	topP?: number;
	frequencyPenalty?: number;
	presencePenalty?: number;
	reasoningEffort?: string;
	responseFormat?: string;
};

export class Uttapen implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Uttapen',
		name: 'uttapen',
		icon: { light: 'file:../../icons/uttapen.svg', dark: 'file:../../icons/uttapen.dark.svg' },
		group: ['transform'],
		version: [1],
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Message 400+ AI models through the Uttapen API',
		defaults: {
			name: 'Uttapen',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'uttapenApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [{ name: 'Chat', value: 'chat' }],
				default: 'chat',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['chat'] } },
				options: [
					{
						name: 'Message a Model',
						value: 'message',
						action: 'Message a model',
						description: 'Send messages to a model and get its reply',
					},
				],
				default: 'message',
			},
			{
				...modelProperty,
				displayOptions: { show: { resource: ['chat'], operation: ['message'] } },
			},
			{
				displayName: 'Messages',
				name: 'messages',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true, sortable: true },
				placeholder: 'Add Message',
				default: { values: [{ role: 'user', content: '' }] },
				displayOptions: { show: { resource: ['chat'], operation: ['message'] } },
				options: [
					{
						displayName: 'Message',
						name: 'values',
						values: [
							{
								displayName: 'Role',
								name: 'role',
								type: 'options',
								options: [
									{ name: 'Assistant', value: 'assistant' },
									{ name: 'System', value: 'system' },
									{ name: 'User', value: 'user' },
								],
								default: 'user',
							},
							{
								displayName: 'Content',
								name: 'content',
								type: 'string',
								typeOptions: { rows: 3 },
								default: '',
							},
						],
					},
				],
			},
			{
				displayName: 'Simplify Output',
				name: 'simplify',
				type: 'boolean',
				default: true,
				displayOptions: { show: { resource: ['chat'], operation: ['message'] } },
				description: 'Whether to return a simplified version of the response instead of the raw data',
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: { show: { resource: ['chat'], operation: ['message'] } },
				options: [
					{
						displayName: 'Frequency Penalty',
						name: 'frequencyPenalty',
						type: 'number',
						default: 0,
						typeOptions: { maxValue: 2, minValue: -2, numberPrecision: 1 },
						description:
							"Positive values penalize new tokens based on their existing frequency in the text so far, decreasing the model's likelihood to repeat the same line verbatim",
					},
					{
						displayName: 'Maximum Number of Tokens',
						name: 'maxTokens',
						type: 'number',
						default: 1024,
						typeOptions: { minValue: 1 },
						description: 'The maximum number of tokens to generate in the completion',
					},
					{
						displayName: 'Presence Penalty',
						name: 'presencePenalty',
						type: 'number',
						default: 0,
						typeOptions: { maxValue: 2, minValue: -2, numberPrecision: 1 },
						description:
							"Positive values penalize new tokens based on whether they appear in the text so far, increasing the model's likelihood to talk about new topics",
					},
					{
						displayName: 'Reasoning Effort',
						name: 'reasoningEffort',
						type: 'options',
						options: [
							{ name: 'Low', value: 'low' },
							{ name: 'Medium', value: 'medium' },
							{ name: 'High', value: 'high' },
						],
						default: 'medium',
						description: 'How much effort reasoning models spend thinking before they answer',
					},
					{
						displayName: 'Response Format',
						name: 'responseFormat',
						type: 'options',
						options: [
							{ name: 'Text', value: 'text' },
							{ name: 'JSON', value: 'json_object' },
						],
						default: 'text',
						description:
							'The format of the reply. When using JSON, also ask for JSON in one of your messages.',
					},
					{
						displayName: 'Sampling Temperature',
						name: 'temperature',
						type: 'number',
						default: 0.7,
						typeOptions: { maxValue: 2, minValue: 0, numberPrecision: 1 },
						description:
							'Controls randomness: Lowering results in less random completions. As the temperature approaches zero, the model will become deterministic and repetitive.',
					},
					{
						displayName: 'Top P',
						name: 'topP',
						type: 'number',
						default: 1,
						typeOptions: { maxValue: 1, minValue: 0, numberPrecision: 1 },
						description:
							'Controls diversity via nucleus sampling: 0.5 means half of all likelihood-weighted options are considered. We generally recommend altering this or temperature but not both.',
					},
				],
			},
		],
	};

	methods = {
		listSearch: {
			searchModels,
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const model = this.getNodeParameter('model', i, '', { extractValue: true }) as string;
				const messages = this.getNodeParameter('messages.values', i, []) as ChatMessage[];
				const simplify = this.getNodeParameter('simplify', i, true) as boolean;
				const options = this.getNodeParameter('options', i, {}) as ChatOptions;

				if (!model) {
					throw new NodeOperationError(this.getNode(), 'Select a model', { itemIndex: i });
				}
				if (messages.length === 0) {
					throw new NodeOperationError(this.getNode(), 'Add at least one message', {
						itemIndex: i,
					});
				}

				const body: IDataObject = {
					model,
					messages: messages.map(({ role, content }) => ({ role, content })),
				};
				if (options.temperature !== undefined) body.temperature = options.temperature;
				if (options.maxTokens !== undefined) body.max_tokens = options.maxTokens;
				if (options.topP !== undefined) body.top_p = options.topP;
				if (options.frequencyPenalty !== undefined) {
					body.frequency_penalty = options.frequencyPenalty;
				}
				if (options.presencePenalty !== undefined) {
					body.presence_penalty = options.presencePenalty;
				}
				if (options.reasoningEffort) body.reasoning_effort = options.reasoningEffort;
				if (options.responseFormat === 'json_object') {
					body.response_format = { type: 'json_object' };
				}

				let response: IDataObject;
				try {
					response = (await uttapenApiRequest.call(
						this,
						'POST',
						'/chat/completions',
						body,
					)) as IDataObject;
				} catch (error) {
					throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
				}

				let json: IDataObject = response;
				if (simplify) {
					const choice = ((response.choices as IDataObject[] | undefined) ?? [])[0] ?? {};
					const message = (choice.message as IDataObject | undefined) ?? {};
					json = {
						content: message.content ?? '',
						role: message.role ?? 'assistant',
						finish_reason: choice.finish_reason ?? null,
						model: response.model ?? model,
						usage: response.usage ?? {},
					};
					if (message.tool_calls) json.tool_calls = message.tool_calls;
					if (message.reasoning) json.reasoning = message.reasoning;
				}

				returnData.push({ json, pairedItem: { item: i } });
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
