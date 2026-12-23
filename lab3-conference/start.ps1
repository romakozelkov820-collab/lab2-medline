$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$localData = Join-Path $PSScriptRoot '.lab-data'
New-Item -ItemType Directory -Force $localData | Out-Null
if (-not $env:PYTHON_EXE) {
    $bundled = 'C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt\dependencies\python\python.exe'
    if (Test-Path -LiteralPath $bundled) { $env:PYTHON_EXE = $bundled }
    else { $env:PYTHON_EXE = (Get-Command python.exe).Source }
}
$packages = Join-Path $localData 'packages'
if (-not (Test-Path -LiteralPath (Join-Path $packages 'django'))) {
    & $env:PYTHON_EXE -m pip install --target $packages -r requirements.txt
    if ($LASTEXITCODE -ne 0) { throw 'Не удалось установить зависимости Python.' }
}
$env:PYTHONPATH = $packages
if (-not $env:PG_BIN) {
    $candidates = @('C:\Program Files\ASCON\KOMPAS-3D v25 Study\Libs\PolynomLib\Templates\LocalBase\bin', 'C:\Program Files\PostgreSQL\16\bin', 'C:\Program Files\PostgreSQL\17\bin', 'C:\Program Files\PostgreSQL\18\bin')
    $env:PG_BIN = $candidates | Where-Object { Test-Path -LiteralPath (Join-Path $_ 'initdb.exe') } | Select-Object -First 1
}
if (-not $env:PG_BIN) { throw 'Укажите PG_BIN — каталог bin PostgreSQL.' }
$env:PGHOST='127.0.0.1'
$env:PGPORT='55435'
$env:PGUSER='medline'
$env:PGDATABASE='conference15'
$passwordFile = Join-Path $localData 'pg-password.txt'
if (-not (Test-Path -LiteralPath $passwordFile)) {
    [Guid]::NewGuid().ToString('N') | Set-Content -LiteralPath $passwordFile -Encoding ascii
}
$env:PGPASSWORD = (Get-Content -LiteralPath $passwordFile -Raw).Trim()
$data=Join-Path $localData 'postgres'
if (-not (Test-Path -LiteralPath (Join-Path $data 'PG_VERSION'))) {
    & "$env:PG_BIN\initdb.exe" -D $data -U medline --auth=scram-sha-256 --pwfile=$passwordFile --encoding=UTF8 --locale=C
    if ($LASTEXITCODE -ne 0) { throw 'Не удалось подготовить PostgreSQL.' }
}
& "$env:PG_BIN\pg_ctl.exe" -D $data status | Out-Null
if ($LASTEXITCODE -ne 0) {
    & "$env:PG_BIN\pg_ctl.exe" -D $data -l "$localData\postgres.log" -o "-h 127.0.0.1 -p $env:PGPORT" -w start
    if ($LASTEXITCODE -ne 0) { throw 'Не удалось запустить PostgreSQL.' }
}
$exists = & "$env:PG_BIN\psql.exe" -d postgres -tA -c "SELECT 1 FROM pg_database WHERE datname='conference15'"
if ($LASTEXITCODE -ne 0) { throw 'Нет соединения с PostgreSQL.' }
if ($exists -ne '1') { & "$env:PG_BIN\createdb.exe" conference15; if ($LASTEXITCODE -ne 0) { throw 'Не удалось создать БД.' } }
& $env:PYTHON_EXE manage.py check_db
& $env:PYTHON_EXE manage.py migrate
if ($LASTEXITCODE -ne 0) { throw 'Ошибка миграций.' }
& $env:PYTHON_EXE manage.py seed
$adminFile = Join-Path $localData 'admin-password.txt'
if (-not (Test-Path -LiteralPath $adminFile)) { [Guid]::NewGuid().ToString('N').Substring(0,16) | Set-Content -LiteralPath $adminFile -Encoding ascii }
$env:MEDLINE_ADMIN_PASSWORD=(Get-Content -LiteralPath $adminFile -Raw).Trim()
& $env:PYTHON_EXE manage.py demo_admin
Write-Host "Сайт: http://127.0.0.1:8015"
Write-Host "Администратор: admin@example.test"
Write-Host "Пароль: $env:MEDLINE_ADMIN_PASSWORD"
& $env:PYTHON_EXE manage.py runserver 127.0.0.1:8015
