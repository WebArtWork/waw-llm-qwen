#!/bin/sh
# Downloads the pinned base model and creates waw-llm-qwen in Ollama.
# Usage: sh setup.sh [version] [--allow-other-weights]
name=waw-llm-qwen
version=3.5-4b
allow_other=no
for arg in "$@"; do
    case $arg in
        --allow-other-weights) allow_other=yes ;;
        -*) echo "Unknown option $arg"; exit 1 ;;
        *) version=$arg ;;
    esac
done

root=$(cd "$(dirname "$0")" && pwd)
folder=$root/versions/$version

if [ ! -f "$folder/version.json" ]; then
    echo "Unknown version $version. Available:"
    ls "$root/versions"
    exit 1
fi
if ! command -v ollama >/dev/null 2>&1; then
    echo "Ollama is not installed. See the install steps in README.md, then run this again."
    exit 1
fi

field() { sed -n 's/.*"'"$1"'": *"\([^"]*\)".*/\1/p' "$folder/version.json"; }
base=$(field base)
weights=$(field weights)
if [ -z "$base" ] || [ -z "$weights" ]; then
    echo "version.json is missing base or weights."
    exit 1
fi

echo "Downloading $base, about $(field download)"
ollama pull "$base" || { echo "Download failed."; exit 1; }

# Ollama tags can be updated later, so check that these are the weights this version was made for.
modelfile=$(ollama show --modelfile "$base") || { echo "Could not read the downloaded model."; exit 1; }
case $modelfile in
    *"$weights"*) echo "Weights match the pinned version." ;;
    *)
        if [ "$allow_other" = no ]; then
            echo "The weights differ from the pinned version ($weights)."
            echo "Run again with --allow-other-weights to use them anyway."
            exit 1
        fi
        echo "Warning: the weights differ from the pinned version."
        ;;
esac

# The notes about this version's weaknesses go to the end of its system prompt, after a line that wawCode looks for.
settings=$(mktemp) || exit 1
trap 'rm -f "$settings"' EXIT
notes=$(tr -d '\r' < "$folder/notes.md" 2>/dev/null | grep '^- ')
# Read by awk from the environment, so a backslash in a note stays as it is.
NOTES=$notes awk '
    { sub(/\r$/, "") }
    ENVIRON["NOTES"] != "" && /^SYSTEM """/ && /"""$/ {
        print substr($0, 1, length($0) - 3) "\n\nKnown weaknesses of this version:\n" ENVIRON["NOTES"] "\"\"\""
        next
    }
    { print }
' "$folder/Modelfile" > "$settings" || { echo "Could not write the settings of $name:$version."; exit 1; }

ollama create "$name:$version" -f "$settings" || { echo "Could not create $name:$version."; exit 1; }
echo "Done. Start with: ollama run $name:$version"
