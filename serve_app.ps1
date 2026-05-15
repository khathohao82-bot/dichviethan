param(
    [int]$Port = 4173,
    [switch]$NoOpen
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Url = "http://127.0.0.1:$Port/index.html"

function Find-HeaderEnd {
    param([byte[]]$Bytes)

    for ($i = 0; $i -le $Bytes.Length - 4; $i++) {
        if ($Bytes[$i] -eq 13 -and $Bytes[$i + 1] -eq 10 -and $Bytes[$i + 2] -eq 13 -and $Bytes[$i + 3] -eq 10) {
            return $i
        }
    }

    return -1
}

function Get-Request {
    param([System.Net.Sockets.NetworkStream]$Stream)

    $buffer = New-Object byte[] 8192
    $memory = [System.IO.MemoryStream]::new()
    $headerEnd = -1

    while ($headerEnd -lt 0) {
        $read = $Stream.Read($buffer, 0, $buffer.Length)
        if ($read -le 0) {
            return $null
        }

        $memory.Write($buffer, 0, $read)
        $bytes = $memory.ToArray()
        $headerEnd = Find-HeaderEnd -Bytes $bytes
    }

    $allBytes = $memory.ToArray()
    $headerText = [System.Text.Encoding]::ASCII.GetString($allBytes, 0, $headerEnd)
    $headerLines = $headerText -split "`r`n"
    $requestLine = $headerLines[0]
    $headers = @{}

    for ($i = 1; $i -lt $headerLines.Length; $i++) {
        $separator = $headerLines[$i].IndexOf(":")
        if ($separator -gt 0) {
            $name = $headerLines[$i].Substring(0, $separator).Trim().ToLowerInvariant()
            $value = $headerLines[$i].Substring($separator + 1).Trim()
            $headers[$name] = $value
        }
    }

    $contentLength = 0
    if ($headers.ContainsKey("content-length")) {
        [void][int]::TryParse($headers["content-length"], [ref]$contentLength)
    }

    $bodyStart = $headerEnd + 4
    while (($allBytes.Length - $bodyStart) -lt $contentLength) {
        $read = $Stream.Read($buffer, 0, $buffer.Length)
        if ($read -le 0) {
            break
        }

        $memory.Write($buffer, 0, $read)
        $allBytes = $memory.ToArray()
    }

    $body = ""
    if ($contentLength -gt 0 -and $allBytes.Length -ge ($bodyStart + $contentLength)) {
        $body = [System.Text.Encoding]::UTF8.GetString($allBytes, $bodyStart, $contentLength)
    }

    return @{
        RequestLine = $requestLine
        Headers = $headers
        Body = $body
    }
}

function Send-Response {
    param(
        [System.Net.Sockets.NetworkStream]$Stream,
        [string]$Status,
        [string]$ContentType,
        [byte[]]$Body
    )

    $header = "HTTP/1.1 $Status`r`nContent-Type: $ContentType`r`nContent-Length: $($Body.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
    $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
    $Stream.Write($headerBytes, 0, $headerBytes.Length)
    $Stream.Write($Body, 0, $Body.Length)
}

function Send-Text {
    param(
        [System.Net.Sockets.NetworkStream]$Stream,
        [string]$Status,
        [string]$Text
    )

    Send-Response -Stream $Stream -Status $Status -ContentType "text/plain; charset=utf-8" -Body ([System.Text.Encoding]::UTF8.GetBytes($Text))
}

function Send-Json {
    param(
        [System.Net.Sockets.NetworkStream]$Stream,
        [string]$Status,
        [hashtable]$Data
    )

    $json = $Data | ConvertTo-Json -Compress
    Send-Response -Stream $Stream -Status $Status -ContentType "application/json; charset=utf-8" -Body ([System.Text.Encoding]::UTF8.GetBytes($json))
}

function Get-MimeType {
    param([string]$File)

    switch ([System.IO.Path]::GetExtension($File).ToLowerInvariant()) {
        ".html" { return "text/html; charset=utf-8" }
        ".css" { return "text/css; charset=utf-8" }
        ".js" { return "application/javascript; charset=utf-8" }
        default { return "application/octet-stream" }
    }
}

function Invoke-OnlineTranslate {
    param(
        [string]$Text,
        [string]$Source,
        [string]$Target
    )

    $encodedText = [Uri]::EscapeDataString($Text)
    $googleUrl = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=$Source&tl=$Target&dt=t&q=$encodedText"

    try {
        $google = Invoke-RestMethod -Uri $googleUrl -Method Get -TimeoutSec 15 -Headers @{ "User-Agent" = "Mozilla/5.0" }
        $pieces = @()
        foreach ($segment in $google[0]) {
            if ($segment[0]) {
                $pieces += [string]$segment[0]
            }
        }

        $translation = ($pieces -join "").Trim()
        if ($translation) {
            return @{
                Translation = $translation
                Engine = "Google"
            }
        }
    } catch {
    }

    $myMemoryUrl = "https://api.mymemory.translated.net/get?q=$encodedText&langpair=$Source|$Target"
    $myMemory = Invoke-RestMethod -Uri $myMemoryUrl -Method Get -TimeoutSec 15 -Headers @{ "User-Agent" = "Mozilla/5.0" }
    $fallbackTranslation = [string]$myMemory.responseData.translatedText

    if (-not $fallbackTranslation) {
        throw "No translation returned"
    }

    return @{
        Translation = $fallbackTranslation.Trim()
        Engine = "MyMemory"
    }
}

function Handle-Translate {
    param(
        [System.Net.Sockets.NetworkStream]$Stream,
        [string]$Body
    )

    try {
        $payload = $Body | ConvertFrom-Json
        $text = ([string]$payload.text).Trim()
        $source = ([string]$payload.source).Trim()
        $target = ([string]$payload.target).Trim()

        if (-not $text -or -not $source -or -not $target) {
            Send-Json -Stream $Stream -Status "400 Bad Request" -Data @{ error = "Missing text/source/target" }
            return
        }

        $result = Invoke-OnlineTranslate -Text $text -Source $source -Target $target
        Send-Json -Stream $Stream -Status "200 OK" -Data @{
            translation = $result.Translation
            engine = $result.Engine
        }
    } catch {
        Send-Json -Stream $Stream -Status "502 Bad Gateway" -Data @{
            error = "Translation service unavailable"
        }
    }
}

function Handle-StaticFile {
    param(
        [System.Net.Sockets.NetworkStream]$Stream,
        [string]$RequestPath
    )

    if ($RequestPath -eq "/") {
        $RequestPath = "/index.html"
    }

    $relative = [Uri]::UnescapeDataString($RequestPath.TrimStart("/")).Replace("/", "\")
    $file = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($Root, $relative))

    if (-not $file.StartsWith($Root)) {
        Send-Text -Stream $Stream -Status "403 Forbidden" -Text "Forbidden"
        return
    }

    if (-not [System.IO.File]::Exists($file)) {
        Send-Text -Stream $Stream -Status "404 Not Found" -Text "Not found"
        return
    }

    $bytes = [System.IO.File]::ReadAllBytes($file)
    Send-Response -Stream $Stream -Status "200 OK" -ContentType (Get-MimeType -File $file) -Body $bytes
}

$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)

try {
    $listener.Start()
} catch {
    Write-Host "Khong the mo cong $Port. Hay dong app dang chay roi thu lai."
    Read-Host "Nhan Enter de thoat"
    exit 1
}

if (-not $NoOpen) {
    Start-Process $Url
}

Write-Host "App dang chay tai $Url"
Write-Host "Dong cua so nay hoac bam Ctrl+C de tat app."

while ($true) {
    $client = $listener.AcceptTcpClient()

    try {
        $stream = $client.GetStream()
        $stream.ReadTimeout = 5000
        $request = Get-Request -Stream $stream

        if (-not $request) {
            continue
        }

        $parts = $request.RequestLine.Split(" ")
        $method = if ($parts.Length -ge 1) { $parts[0] } else { "GET" }
        $requestPath = if ($parts.Length -ge 2) { $parts[1].Split("?")[0] } else { "/" }

        if ($method -eq "POST" -and $requestPath -eq "/translate") {
            Handle-Translate -Stream $stream -Body $request.Body
        } elseif ($method -eq "GET") {
            Handle-StaticFile -Stream $stream -RequestPath $requestPath
        } else {
            Send-Text -Stream $stream -Status "405 Method Not Allowed" -Text "Method not allowed"
        }
    } catch {
        try {
            Send-Text -Stream $stream -Status "500 Internal Server Error" -Text "Internal server error"
        } catch {
        }
    } finally {
        $client.Close()
    }
}
