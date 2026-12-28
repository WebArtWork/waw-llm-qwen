# Downloads the pinned base model and creates waw-llm-qwen in Ollama.
# Usage: setup.ps1 [-Version 3.5-4b] [-AllowOtherWeights]
param(
    [string]$Version = '3.5-4b',
    [switch]$AllowOtherWeights
)

$name = "waw-llm-qwen:$Version"
$folder = Join-Path $PSScriptRoot "versions\$Version"

if (-not (Test-Path (Join-Path $folder 'version.json'))) {
    $known = (Get-ChildItem (Join-Path $PSScriptRoot 'versions') -Directory).Name -join ', '
    Write-Host "Unknown version $Version. Available: $known"
    exit 1
}
if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
    Write-Host 'Ollama is not installed. See the install steps in README.md, then run this again.'
    exit 1
}

$info = Get-Content (Join-Path $folder 'version.json') -Raw | ConvertFrom-Json

Write-Host "Downloading $($info.base), about $($info.download)"
ollama pull $info.base
if ($LASTEXITCODE -ne 0) { Write-Host 'Download failed.'; exit 1 }

# Ollama tags can be updated later, so check that these are the weights this version was made for.
$modelfile = (ollama show --modelfile $info.base) -join "`n"
if ($LASTEXITCODE -ne 0) { Write-Host 'Could not read the downloaded model.'; exit 1 }
if ($modelfile.Contains($info.weights)) {
    Write-Host 'Weights match the pinned version.'
} elseif ($AllowOtherWeights) {
    Write-Host 'Warning: the weights differ from the pinned version.'
} else {
    Write-Host "The weights differ from the pinned version ($($info.weights))."
    Write-Host 'Run again with -AllowOtherWeights to use them anyway.'
    exit 1
}

# The notes about this version's weaknesses go to the end of its system prompt, after a line that wawCode looks for.
# Read and written as UTF-8 by .NET: Windows PowerShell would take another encoding.
$settings = [IO.File]::ReadAllText((Join-Path $folder 'Modelfile')).Replace("`r`n", "`n").TrimEnd()
$notesFile = Join-Path $folder 'notes.md'
$notes = @()
if (Test-Path $notesFile) { $notes = @([IO.File]::ReadAllText($notesFile) -split "`r?`n" | Where-Object { $_.StartsWith('- ') }) }
if ($notes.Count -gt 0 -and $settings.EndsWith('"""')) {
    $settings = $settings.Substring(0, $settings.Length - 3) + "`n`nKnown weaknesses of this version:`n" + ($notes -join "`n") + '"""'
}
$settingsFile = [IO.Path]::GetTempFileName()
try {
    [IO.File]::WriteAllText($settingsFile, $settings + "`n")
    ollama create $name -f $settingsFile
    $created = $LASTEXITCODE -eq 0
} finally {
    Remove-Item $settingsFile -Force
}
if (-not $created) { Write-Host "Could not create $name."; exit 1 }

Write-Host "Done. Start with: ollama run $name"
