!macro customInstall
  ; Create startup shortcut
  CreateShortCut "$SMSTARTUP\RWAXVPN.lnk" "$INSTDIR\RWAXVPN.exe" "" "$INSTDIR\RWAXVPN.exe" 0

  ; Set registry values for auto-start
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Run" "RWAXVPN" "$INSTDIR\RWAXVPN.exe"

  ; Create app data directory
  CreateDirectory "$APPDATA\RWAXVPN"
!macroend

!macro customUninstall
  ; Remove startup shortcut
  Delete "$SMSTARTUP\RWAXVPN.lnk"

  ; Remove registry values
  DeleteRegValue HKLM "Software\Microsoft\Windows\CurrentVersion\Run" "RWAXVPN"

  ; Remove app data (ask user first)
  MessageBox MB_ICONQUESTION|MB_YESNO|MB_DEFBUTTON2 "Do you want to remove all RWAXVPN settings and data?" IDYES remove_appdata IDNO skip_appdata
  
  remove_appdata:
    RMDir /r "$APPDATA\RWAXVPN"
    Goto skip_appdata

  skip_appdata:
!macroend
