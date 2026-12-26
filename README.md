# waw-llm-qwen

A small local coding assistant by waw, based on Qwen3.5-4B by Alibaba Cloud. It runs with
[Ollama](https://ollama.com/download).

This is an independent project, not an official Alibaba Cloud release.

## Versions

| Version | Based on | Download |
|---|---|---|
| `3.5-4b` (default) | Qwen3.5-4B | about 3.3 GB |

The weights are not stored here. Setup downloads them from the Ollama library and checks that they
match the fingerprint in `version.json`.

## Setup on Windows

Install Ollama, then run this in the repository folder:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup.ps1
```

```powershell
ollama run waw-llm-qwen:3.5-4b
```

## Setup on macOS or Linux

This skips the fingerprint check.

```sh
ollama create waw-llm-qwen:3.5-4b -f versions/3.5-4b/Modelfile
```

## Adding a version

Copy a folder in `versions`, name it after the new base model version, then update its `Modelfile`
and `version.json`. Take the fingerprint from the model's `FROM` line in
`ollama show --modelfile <base>`. Check the new model's license and add it to the notices.

## License

The files made by waw are under the [MIT License](LICENSE). The base model keeps its own license: see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
