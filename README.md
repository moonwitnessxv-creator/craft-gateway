# Craft Gateway

[<img alt="English" src="docs/assets/flags/us.svg" width="24"> English](README.md) · [<img alt="Bahasa Indonesia" src="docs/assets/flags/id.svg" width="24"> Bahasa Indonesia](docs/i18n/id/README.md)

Craft Gateway routes AI requests across providers through one API. The server profile focuses on model selection, fallback, streaming, tool calls, and monitoring.

Slim mode keeps routing, streaming, tool calls, compression and provider management active. For the extended dashboard and optional services, set `CRAFT_PROFILE=full` in the production Compose environment and rebuild. Set `CRAFT_LOCAL_ML=1` separately to bundle local ML. Browser providers require the web image.

## Run locally

Build the base runtime for API providers. The first run creates local configuration in the data volume.

```sh
docker build --target runner-base -t craft-gateway:slim .
docker run --rm -p 127.0.0.1:20128:20128 -v craft-data:/app/data craft-gateway:slim
```

Open [the dashboard](http://127.0.0.1:20128), configure a provider with a valid API key and choose an available model. Start with a single model to measure its quality and cost before enabling a combo. Every additional planner, panel member or judge can incur another provider charge.

## Routing

- Use fallback when a provider is unavailable.
- Use a pipeline to pass results through a sequence of models.
- Use fusion to ask multiple providers for independent answers and have a judge combine them.

See the [documentation](docs/README.md), [routing guide](docs/routing/AUTO-COMBO.md), [API reference](docs/reference/API_REFERENCE.md) and [security policy](SECURITY.md). The inherited guides also cover optional features of the full upstream distribution.

## Credits and license

Craft Gateway builds on [OmniRoute 3.8.55](https://github.com/cheaper-inference/OmniRoute) by Diego Souza and contributors. OmniRoute began as a fork of [9Router](https://github.com/decolua/9router). See the [MIT license](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md).
