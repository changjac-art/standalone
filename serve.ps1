param([int]$Port = 8765)
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$VoiceCacheDir = Join-Path $Root "assets\audio\voices"
if (!(Test-Path $VoiceCacheDir)) { New-Item -ItemType Directory -Force -Path $VoiceCacheDir | Out-Null }

$Listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
$Listener.Start()
Write-Output "PAX TERRA Server + 99% Neural Human Voice + Choral Audio listening on http://localhost:$Port"

$MimeTypes = @{
  '.html' = 'text/html; charset=utf-8'
  '.js'   = 'text/javascript; charset=utf-8'
  '.mjs'  = 'text/javascript; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.svg'  = 'image/svg+xml'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.mp3'  = 'audio/mpeg'
  '.wav'  = 'audio/wav'
  '.mp4'  = 'video/mp4'
  '.webm' = 'video/webm'
}

function Parse-QueryString([string]$qs) {
  $map = @{}
  if ([string]::IsNullOrEmpty($qs)) { return $map }
  foreach ($pair in $qs.Split([char[]]@('&'), [System.StringSplitOptions]::RemoveEmptyEntries)) {
    $idx = $pair.IndexOf('=')
    if ($idx -gt 0) {
      $k = [System.Uri]::UnescapeDataString($pair.Substring(0, $idx))
      $v = [System.Uri]::UnescapeDataString($pair.Substring($idx + 1).Replace('+', ' '))
      $map[$k] = $v
    }
  }
  return $map
}

while ($true) {
  $Client = $null
  try {
    $Client = $Listener.AcceptTcpClient()
    $Stream = $Client.GetStream()
    $Reader = New-Object System.IO.StreamReader($Stream, [System.Text.Encoding]::ASCII, $false, 4096, $true)
    $ReqLine = $Reader.ReadLine()
    while ($true) {
      $HeaderLine = $Reader.ReadLine()
      if ([string]::IsNullOrEmpty($HeaderLine)) { break }
    }
    if ($ReqLine) {
      $Parts = $ReqLine.Split(' ')
      $FullUri = if ($Parts.Length -ge 2) { $Parts[1] } else { '/' }
      $qIdx = $FullUri.IndexOf('?')
      $RawUrl = if ($qIdx -ge 0) { $FullUri.Substring(0, $qIdx) } else { $FullUri }
      $QueryStr = if ($qIdx -ge 0) { $FullUri.Substring($qIdx + 1) } else { '' }

      if ($RawUrl -eq '/music') {
        $q = Parse-QueryString $QueryStr
        $track = if ($q.ContainsKey('track')) { $q['track'] } else { 'silent_night' }
        $srcUrl = if ($track -eq 'jingle_bells') {
          'https://upload.wikimedia.org/wikipedia/commons/transcoded/0/0c/JingleBells-Instrumental-.ogg/JingleBells-Instrumental-.ogg.mp3'
        } else {
          'https://upload.wikimedia.org/wikipedia/commons/transcoded/d/de/Silent_Night_%28choral%29.ogg/Silent_Night_%28choral%29.ogg.mp3'
        }
        $cacheFile = Join-Path $VoiceCacheDir "music_$track.mp3"
        if (!(Test-Path $cacheFile) -or (Get-Item $cacheFile).Length -lt 1024) {
          & curl.exe -sL -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0.0.0" $srcUrl -o $cacheFile
        }
        if ((Test-Path $cacheFile) -and (Get-Item $cacheFile).Length -gt 1024) {
          $Bytes = [System.IO.File]::ReadAllBytes($cacheFile)
          $Header = "HTTP/1.1 200 OK`r`nContent-Type: audio/mpeg`r`nContent-Length: $($Bytes.Length)`r`nAccess-Control-Allow-Origin: *`r`nCache-Control: public, max-age=86400`r`nConnection: close`r`n`r`n"
          $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
          $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
          $Stream.Write($Bytes, 0, $Bytes.Length)
        } else {
          $Header = "HTTP/1.1 204 No Content`r`nContent-Length: 0`r`nConnection: close`r`n`r`n"
          $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
          $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
        }
      } elseif ($RawUrl -eq '/tts') {
        $q = Parse-QueryString $QueryStr
        $lang = if ($q.ContainsKey('lang')) { $q['lang'] } else { 'en' }
        $text = if ($q.ContainsKey('text')) { $q['text'] } else { 'Merry Christmas' }

        $tl = switch -Regex ($lang) {
          '^zh'     { 'zh-TW' }
          '^pt'     { 'pt-BR' }
          '^nb|^no' { 'no' }
          default   { $lang.Split('-')[0] }
        }

        $hashInput = [System.Text.Encoding]::UTF8.GetBytes("$tl|$text")
        $sha = [System.Security.Cryptography.SHA256]::Create().ComputeHash($hashInput)
        $hashHex = ([System.BitConverter]::ToString($sha)).Replace('-', '').Substring(0, 20)
        $cacheFile = Join-Path $VoiceCacheDir "$tl`_$hashHex.mp3"

        if (!(Test-Path $cacheFile) -or (Get-Item $cacheFile).Length -lt 256) {
          $encText = [System.Uri]::EscapeDataString($text)
          $ttsUrl = "https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=$tl&q=$encText"
          & curl.exe -sL -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0.0.0" $ttsUrl -o $cacheFile
        }

        if ((Test-Path $cacheFile) -and (Get-Item $cacheFile).Length -gt 256) {
          $Bytes = [System.IO.File]::ReadAllBytes($cacheFile)
          $Header = "HTTP/1.1 200 OK`r`nContent-Type: audio/mpeg`r`nContent-Length: $($Bytes.Length)`r`nAccess-Control-Allow-Origin: *`r`nCache-Control: public, max-age=86400`r`nConnection: close`r`n`r`n"
          $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
          $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
          $Stream.Write($Bytes, 0, $Bytes.Length)
        } else {
          $Header = "HTTP/1.1 204 No Content`r`nContent-Length: 0`r`nConnection: close`r`n`r`n"
          $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
          $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
        }
      } else {
        if ($RawUrl -eq '/') { $RawUrl = '/index.html' }
        $RelPath = [System.Uri]::UnescapeDataString($RawUrl.TrimStart('/')).Replace('/', '\')
        $FilePath = Join-Path $Root $RelPath

        if ((Test-Path $FilePath -PathType Leaf)) {
          $Bytes = [System.IO.File]::ReadAllBytes($FilePath)
          $Ext = [System.IO.Path]::GetExtension($FilePath).ToLower()
          $Mime = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { 'application/octet-stream' }
          $Header = "HTTP/1.1 200 OK`r`nContent-Type: $Mime`r`nContent-Length: $($Bytes.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n"
          $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
          $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
          $Stream.Write($Bytes, 0, $Bytes.Length)
        } else {
          $Msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
          $Header = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain`r`nContent-Length: $($Msg.Length)`r`nConnection: close`r`n`r`n"
          $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
          $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
          $Stream.Write($Msg, 0, $Msg.Length)
        }
      }
    }
    $Stream.Flush()
    $Client.Close()
  } catch {
    if ($Client) { try { $Client.Close() } catch {} }
  }
}
