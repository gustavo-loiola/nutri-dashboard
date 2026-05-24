@echo off
REM Cria o atalho "Diario Nutricional.lnk" no Desktop e no Menu Iniciar.
REM Use uma vez. Depois clique direito no atalho e "Fixar na barra de tarefas".

setlocal
set "HERE=%~dp0"
REM Remove barra final
if "%HERE:~-1%"=="\" set "HERE=%HERE:~0,-1%"

set "VBS=%HERE%\launch_nutri.vbs"
set "ICON=%HERE%\static\icons\favicon.ico"

if not exist "%VBS%" (
  echo ERRO: %VBS% nao encontrado.
  pause
  exit /b 1
)
if not exist "%ICON%" (
  echo ERRO: %ICON% nao encontrado.
  pause
  exit /b 1
)

REM Cria atalho no Desktop
set "DESKTOP=%USERPROFILE%\Desktop"
set "STARTMENU=%APPDATA%\Microsoft\Windows\Start Menu\Programs"

echo Criando atalhos...
powershell -ExecutionPolicy Bypass -NoProfile -Command ^
  "$w = New-Object -ComObject WScript.Shell;" ^
  "foreach ($dst in @('%DESKTOP%\Diario Nutricional.lnk', '%STARTMENU%\Diario Nutricional.lnk')) {" ^
  "  $s = $w.CreateShortcut($dst);" ^
  "  $s.TargetPath = 'wscript.exe';" ^
  "  $s.Arguments = '\"%VBS%\"';" ^
  "  $s.IconLocation = '%ICON%';" ^
  "  $s.WorkingDirectory = '%HERE%';" ^
  "  $s.Description = 'Diario Nutricional - Dashboard pessoal';" ^
  "  $s.WindowStyle = 7;" ^
  "  $s.Save();" ^
  "  Write-Host ('  ' + $dst);" ^
  "}"

echo.
echo Pronto! Atalhos criados em:
echo   - Desktop
echo   - Menu Iniciar
echo.
echo Para fixar na barra de tarefas:
echo   1. Clique 2x no atalho do Desktop para abrir o app
echo   2. Com a janela aberta, clique direito no icone na barra de tarefas
echo   3. "Fixar na barra de tarefas"
echo.
echo Alternativa: clique direito no atalho do Menu Iniciar e "Fixar na barra de tarefas".
echo.
pause
