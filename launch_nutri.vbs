' Launcher do Diário Nutricional.
'   1) Sobe o servidor Flask escondido (pythonw, sem console) se ainda não estiver rodando.
'   2) Aguarda até o servidor responder em http://localhost:5000.
'   3) Abre o app em janela standalone (Edge --app, fallback Chrome, fallback navegador padrão).
'
' Usado pelo atalho "Diário Nutricional.lnk" (criado por setup_shortcut.bat).

Option Explicit

Const APP_URL = "http://localhost:5000"
Const MAX_WAIT_SECS = 20

Dim shell, fso, here
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
here = fso.GetParentFolderName(WScript.ScriptFullName)

Function ServerUp()
  On Error Resume Next
  Dim xhr
  Set xhr = CreateObject("MSXML2.XMLHTTP")
  xhr.Open "GET", APP_URL & "/api/data", False
  xhr.Send
  ServerUp = (Err.Number = 0 And xhr.Status = 200)
  On Error Goto 0
End Function

Function FirstExisting(paths)
  Dim p
  For Each p In paths
    If fso.FileExists(p) Then
      FirstExisting = p
      Exit Function
    End If
  Next
  FirstExisting = ""
End Function

' --- 1) Garantir servidor de pé ---
If Not ServerUp() Then
  shell.CurrentDirectory = here
  ' pythonw = sem console window. windowStyle=0 redundante mas explícito. WaitOnReturn=False = não bloquear.
  shell.Run "pythonw.exe """ & here & "\server.py""", 0, False

  ' Poll até MAX_WAIT_SECS segundos
  Dim i
  For i = 1 To MAX_WAIT_SECS * 2
    WScript.Sleep 500
    If ServerUp() Then Exit For
  Next

  If Not ServerUp() Then
    MsgBox "Não consegui iniciar o servidor em " & MAX_WAIT_SECS & "s." & vbCrLf & _
           "Verifique se Python e Flask estão instalados:" & vbCrLf & _
           "  pip install -r requirements.txt", vbCritical, "Diário Nutricional"
    WScript.Quit 1
  End If
End If

' --- 2) Abrir em modo app ---
Dim browser, args
browser = FirstExisting(Array( _
  "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", _
  "C:\Program Files\Microsoft\Edge\Application\msedge.exe", _
  "C:\Program Files\Google\Chrome\Application\chrome.exe", _
  "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" _
))

If browser <> "" Then
  ' --app= abre em janela própria (sem abas/barra de endereço)
  shell.Run """" & browser & """ --app=" & APP_URL, 1, False
Else
  ' Fallback: navegador padrão
  shell.Run APP_URL, 1, False
End If
