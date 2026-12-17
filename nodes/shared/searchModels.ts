import type {
	ILoadOptionsFunctions,
	INodeListSearchItems,
	INodeListSearchResult,
} from 'n8n-workflow';
import { uttapenApiRequest } from './transport';

type UttapenModel = {
	id: string;
	name?: string;
	output_modalities?: string[];
};

type UttapenModelsResponse = {
	data?: UttapenModel[];
};

/**
 * Lists the text-generation models available on Uttapen, optionally filtered
 * by a search term typed in the model picker.
 */
export async function searchModels(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	const response = (await uttapenApiRequest.call(this, 'GET', '/models')) as UttapenModelsResponse;
	const term = filter?.trim().toLowerCase();

	const results: INodeListSearchItems[] = (response.data ?? [])
		.filter((model) => !model.output_modalities || model.output_modalities.includes('text'))
		.filter(
			(model) =>
				!term ||
				model.id.toLowerCase().includes(term) ||
				(model.name ?? '').toLowerCase().includes(term),
		)
		.map((model) => ({
			name: model.name ? `${model.name} (${model.id})` : model.id,
			value: model.id,
		}));

	return { results };
}
