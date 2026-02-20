param(
  [Parameter(Mandatory=$true)][string]$Name,
  [Parameter(Mandatory=$true)][string]$Email,
  [ValidateSet('local','global')][string]$Scope='local',
  [string]$DefaultBranch='main',
  [switch]$InitRepo=$true,
  [switch]$InitCommit=$false,
  [string]$Remote,
  [switch]$Push=$false
)
$git=Get-Command git -ErrorAction SilentlyContinue
if(-not $git){
  Write-Host '未检测到 Git，请先安装后再运行本脚本。'
  Write-Host '安装方式: winget install --id Git.Git -e'
  exit 1
}
$repoPath=Resolve-Path -LiteralPath (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $repoPath
if($Scope -eq 'global'){
  git config --global user.name "$Name"
  git config --global user.email "$Email"
  git config --global init.defaultBranch "$DefaultBranch"
  git config --global core.autocrlf true
} else {
  if($InitRepo){
    try{
      git init -b "$DefaultBranch" 2>$null
    }catch{
      git init
      git branch -M "$DefaultBranch"
    }
  }
  git config user.name "$Name"
  git config user.email "$Email"
  git config init.defaultBranch "$DefaultBranch"
  git config core.autocrlf true
  if($InitCommit){
    $readmePath=Join-Path $repoPath 'README.md'
    if(-not (Test-Path $readmePath)){
      "# test" | Out-File -Encoding utf8 -FilePath $readmePath -Append:$false
    }
    git add -A
    git commit -m "first commit" 2>$null
    git branch -M "$DefaultBranch"
  }
  if($Remote){
    $hasRemote = git remote 2>$null | Select-String -Pattern '^origin$' -SimpleMatch
    if($hasRemote){ git remote remove origin }
    git remote add origin "$Remote"
    if($Push){
      git push -u origin "$DefaultBranch"
    }
  }
}
Write-Host '当前 Git 配置:'
if($Scope -eq 'global'){
  git config --global --list --show-origin
} else {
  git config --list --show-origin
}
