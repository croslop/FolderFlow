# FolderFlow Yerel Sunucu Betiği
# Bu betik, tarayıcının güvenlik gereksinimleri (localhost) nedeniyle projenin düzgün çalışabilmesi için
# harici hiçbir program (Node.js, Python vb.) olmadan Windows üzerinde yerel sunucu başlatır.

$port = 8080
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")

try {
    $listener.Start()
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host "  FolderFlow Yerel Sunucusu Başlatıldı!           " -ForegroundColor Green
    Write-Host "  Adres: http://localhost:$port/                   " -ForegroundColor Cyan
    Write-Host "  Durdurmak için bu pencerede Ctrl+C tuşlayın.    " -ForegroundColor Yellow
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host ""

    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        # İstek yapılan dosya yolunu belirle
        $urlPath = $request.RawUrl.Split('?')[0]
        if ($urlPath -eq "/" -or $urlPath -eq "") {
            $urlPath = "/index.html"
        }
        
        # Windows dosya yoluna dönüştür
        $cleanPath = $urlPath.Replace("/", "\").TrimStart("\")
        $localPath = Join-Path $PSScriptRoot $cleanPath
        
        if (Test-Path $localPath -PathType Leaf) {
            # İçerik tipini (MIME Type) ayarla
            $extension = [System.IO.Path]::GetExtension($localPath)
            switch ($extension) {
                ".html" { $response.ContentType = "text/html; charset=utf-8" }
                ".css"  { $response.ContentType = "text/css; charset=utf-8" }
                ".js"   { $response.ContentType = "application/javascript; charset=utf-8" }
                default { $response.ContentType = "application/octet-stream" }
            }
            
            # Dosyayı oku ve gönder
            $bytes = [System.IO.File]::ReadAllBytes($localPath)
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            # Bulunamadı hatası
            $response.StatusCode = 404
            $bytes = [System.Text.Encoding]::UTF8.GetBytes("Dosya Bulunamadı: $urlPath")
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        }
        $response.Close()
    }
} catch {
    Write-Host "Sunucu hatası: $_" -ForegroundColor Red
} finally {
    if ($listener.IsListening) {
        $listener.Stop()
    }
}
