import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	ISupplyDataFunctions,
} from 'n8n-workflow';

export const DEFAULT_BASE_URL = 'https://api.uttapen.ir/v1';

export async function getBaseUrl(
	this: IExecuteFunctions | ILoadOptionsFunctions | ISupplyDataFunctions,
): Promise<string> {
	const credentials = await this.getCredentials('uttapenApi');
	const url = ((credentials.url as string) || DEFAULT_BASE_URL).trim();
	return url.replace(/\/+$/, '');
}

export async function uttapenApiRequest(
	this: IExecuteFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	path: string,
	body?: IDataObject,
) {
	const baseUrl = await getBaseUrl.call(this);

	const options: IHttpRequestOptions = {
		method,
		url: `${baseUrl}${path}`,
		body,
		json: true,
	};

	return await this.helpers.httpRequestWithAuthentication.call(this, 'uttapenApi', options);
}
