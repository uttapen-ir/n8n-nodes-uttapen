# n8n-nodes-uttapen

This is an n8n community node package. It lets you use [Uttapen](https://uttapen.ir/en) in your n8n workflows.

Uttapen is an OpenAI-compatible gateway to 400+ models from OpenAI, Anthropic, Google, DeepSeek and more, with one API key and a prepaid wallet.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

[Installation](#installation) ·
[Nodes](#nodes) ·
[Credentials](#credentials) ·
[Usage](#usage) ·
[Compatibility](#compatibility) ·
[Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

In short: open **Settings → Community Nodes → Install**, enter `n8n-nodes-uttapen` and confirm.

## Nodes

### Uttapen Chat Model

A chat model sub-node. Connect it to the **Chat Model** input of an **AI Agent**, **Basic LLM Chain** or any other node that accepts a language model.

- **Model**: pick one from the searchable list (loaded live from the Uttapen API) or enter a model ID such as `openai/gpt-5`.
- **Options**: sampling temperature, maximum number of tokens, top P, frequency penalty, presence penalty, timeout and max retries.

Streaming and tool calling are supported, so the model works with agents that use tools.

### Uttapen

A regular action node for workflows that do not need an agent.

- **Chat → Message a Model**: send one or more system, user and assistant messages and get the reply.
- **Simplify Output**: on by default. Returns `content`, `role`, `finish_reason`, `model` and `usage`. Turn it off to get the raw API response.
- **Options**: sampling temperature, maximum number of tokens, top P, frequency penalty, presence penalty, reasoning effort and response format (text or JSON).

This node can also be used as a tool by an AI Agent.

## Credentials

1. Sign up at [uttapen.ir](https://uttapen.ir/en) and create an API key in your dashboard. Keys start with `sk-up-`.
2. In n8n, create a new **Uttapen API** credential and paste the key into **API Key**.
3. Leave **Base URL** at its default, `https://api.uttapen.ir/v1`.
4. Save. n8n tests the key against the Uttapen API and tells you whether it works.

## Usage

### AI Agent with Uttapen

1. Add a **Chat Trigger** node and an **AI Agent** node.
2. Click the **Chat Model** connector under the agent and choose **Uttapen Chat Model**.
3. Select your **Uttapen API** credential and a model, for example `uttapen/tuta`.
4. Open the chat and send a message.

### One-off completion

1. Add the **Uttapen** node after any trigger.
2. Select a model and write your prompt in **Messages**. Expressions work, for example `Summarize this: {{ $json.text }}`.
3. Read the answer from `{{ $json.content }}` in the next node.

### Choosing a model

Model IDs follow the `provider/model` format, for example `openai/gpt-5`, `anthropic/claude-sonnet-5.5` or `google/gemini-3.1-pro-preview`. Uttapen also offers its own routed models: `uttapen/tuta`, `uttapen/rivan` and `uttapen/piko`.

The full list is public at <https://api.uttapen.ir/v1/models>.

## Compatibility

- The **Uttapen Chat Model** node is built with the n8n AI node SDK (`@n8n/ai-node-sdk`) and needs a recent n8n version that ships it.
- The **Uttapen** node only uses the core node API and works on older versions too.
- The package has no runtime dependencies.

## Resources

- [Uttapen documentation](https://uttapen.ir/en/docs)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)

## Support

Open an issue in this repository or write to dev@uttapen.ir.

## License

[MIT](LICENSE.md)
