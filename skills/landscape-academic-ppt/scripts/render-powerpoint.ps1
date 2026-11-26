param(
    [Parameter(Mandatory)][string]$Pptx,
    [Parameter(Mandatory)][string]$OutputDir
)

$ErrorActionPreference = 'Stop'
$source = (Get-Item -LiteralPath $Pptx).FullName
$destination = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputDir)
[void][System.IO.Directory]::CreateDirectory($destination)
$app = New-Object -ComObject PowerPoint.Application
$deck = $null
try {
    # Read only, with a window hidden. Disable macros while opening the deck.
    $previousSecurity = $app.AutomationSecurity
    try {
        $app.AutomationSecurity = 3
        $deck = $app.Presentations.Open($source, -1, 0, 0)
    } finally {
        $app.AutomationSecurity = $previousSecurity
    }
    $renderWidth = 1600
    $renderHeight = [int][math]::Round($renderWidth * $deck.PageSetup.SlideHeight / $deck.PageSetup.SlideWidth)
    for ($index = 1; $index -le $deck.Slides.Count; $index++) {
        $slide = $deck.Slides.Item($index)
        try {
            $file = Join-Path $destination ('slide-{0:d3}.png' -f $index)
            $slide.Export($file, 'PNG', $renderWidth, $renderHeight)
        } finally {
            [void][Runtime.InteropServices.Marshal]::ReleaseComObject($slide)
        }
    }
    "Rendered $($deck.Slides.Count) slides to $destination"
} finally {
    try {
        if ($null -ne $deck) {
            $deck.Close()
            [void][Runtime.InteropServices.Marshal]::ReleaseComObject($deck)
        }
    } finally {
        [void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)
    }
}
