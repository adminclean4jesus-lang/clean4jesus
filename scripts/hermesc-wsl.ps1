$ErrorActionPreference = 'Stop'

$scriptDirectory = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptDirectory
$wsl = 'C:\Windows\System32\wsl.exe'

function Convert-ToWslPath([string]$windowsPath) {
  $absolute = [System.IO.Path]::GetFullPath($windowsPath)
  $mapping = & cmd.exe /c subst
  foreach ($line in $mapping) {
    if ($line -match '^([A-Za-z]):\\: => (.+)$' -and $absolute.StartsWith("$($Matches[1]):\", [System.StringComparison]::OrdinalIgnoreCase)) {
      $absolute = Join-Path $Matches[2] $absolute.Substring(3)
      break
    }
  }
  $drive = $absolute.Substring(0, 1).ToLowerInvariant()
  $suffix = $absolute.Substring(3).Replace('\', '/')
  return "/mnt/$drive/$suffix"
}

$hermesc = Convert-ToWslPath (Join-Path $projectRoot 'node_modules\hermes-compiler\hermesc\linux64-bin\hermesc')

$converted = foreach ($argument in $args) {
  if ($argument.StartsWith('-')) {
    $argument
    continue
  }

  $windowsPath = if ([System.IO.Path]::IsPathRooted($argument)) {
    $argument
  } else {
    Join-Path $projectRoot $argument
  }

  if (Test-Path -LiteralPath $windowsPath -PathType Leaf) {
    Convert-ToWslPath $windowsPath
    continue
  }

  $parent = Split-Path -Parent $windowsPath
  if ($parent -and (Test-Path -LiteralPath $parent -PathType Container)) {
    $linuxParent = Convert-ToWslPath $parent
    "$linuxParent/$(Split-Path -Leaf $windowsPath)"
    continue
  }

  $argument
}

& $wsl -d Ubuntu --cd (Convert-ToWslPath $projectRoot) -- $hermesc @converted
exit $LASTEXITCODE
