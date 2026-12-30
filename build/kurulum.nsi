Unicode true
!include LogicLib.nsh
!include FileFunc.nsh
!define AD "OG Tarayıcı"
!define EXE "OG Tarayici.exe"
!define KALDIR "Software\Microsoft\Windows\CurrentVersion\Uninstall\OGTarayici"
!define ISTEMCI "Software\Clients\StartMenuInternet\OGTarayici"
Name "${AD}"
OutFile "${CIKTI}"
InstallDir "$LOCALAPPDATA\Programs\og-tarayici"
RequestExecutionLevel user
SetCompressor /SOLID lzma
Icon "icon.ico"
UninstallIcon "icon.ico"
ShowInstDetails nevershow
AutoCloseWindow true
BrandingText "OG Tarayıcı ${SURUM}"
VIProductVersion "${SURUM}.0"
VIAddVersionKey /LANG=1055 "ProductName" "${AD}"
VIAddVersionKey /LANG=1055 "FileDescription" "${AD} kurulumu"
VIAddVersionKey /LANG=1055 "FileVersion" "${SURUM}"
VIAddVersionKey /LANG=1055 "LegalCopyright" "Onur Görgülü"
LoadLanguageFile "${NSISDIR}\Contrib\Language files\Turkish.nlf"
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles

Section
  nsExec::Exec 'taskkill /IM "${EXE}" /F'
  Pop $0
  Sleep 900
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\og-tarayici"
  RMDir /r "$INSTDIR"
  SetOutPath "$INSTDIR"
  File /r "${KAYNAK}${AYRAC}*.*"
  WriteUninstaller "$INSTDIR\Kaldir.exe"
  CreateShortCut "$DESKTOP\${AD}.lnk" "$INSTDIR\${EXE}"
  CreateShortCut "$SMPROGRAMS\${AD}.lnk" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${KALDIR}" "DisplayName" "${AD}"
  WriteRegStr HKCU "${KALDIR}" "DisplayVersion" "${SURUM}"
  WriteRegStr HKCU "${KALDIR}" "DisplayIcon" "$INSTDIR\${EXE},0"
  WriteRegStr HKCU "${KALDIR}" "Publisher" "Onur Görgülü"
  WriteRegStr HKCU "${KALDIR}" "UninstallString" '"$INSTDIR\Kaldir.exe"'
  WriteRegStr HKCU "${KALDIR}" "InstallLocation" "$INSTDIR"
  WriteRegDWORD HKCU "${KALDIR}" "NoModify" 1
  WriteRegDWORD HKCU "${KALDIR}" "NoRepair" 1
  WriteRegStr HKCU "Software\Classes\OGTarayiciHTML" "" "OG Tarayıcı belgesi"
  WriteRegStr HKCU "Software\Classes\OGTarayiciHTML\DefaultIcon" "" "$INSTDIR\${EXE},0"
  WriteRegStr HKCU "Software\Classes\OGTarayiciHTML\shell\open\command" "" '"$INSTDIR\${EXE}" "%1"'
  WriteRegStr HKCU "${ISTEMCI}" "" "${AD}"
  WriteRegStr HKCU "${ISTEMCI}\DefaultIcon" "" "$INSTDIR\${EXE},0"
  WriteRegStr HKCU "${ISTEMCI}\shell\open\command" "" '"$INSTDIR\${EXE}"'
  WriteRegStr HKCU "${ISTEMCI}\Capabilities" "ApplicationName" "${AD}"
  WriteRegStr HKCU "${ISTEMCI}\Capabilities" "ApplicationIcon" "$INSTDIR\${EXE},0"
  WriteRegStr HKCU "${ISTEMCI}\Capabilities" "ApplicationDescription" "Onur Görgülü'nün tarayıcısı"
  WriteRegStr HKCU "${ISTEMCI}\Capabilities\URLAssociations" "http" "OGTarayiciHTML"
  WriteRegStr HKCU "${ISTEMCI}\Capabilities\URLAssociations" "https" "OGTarayiciHTML"
  WriteRegStr HKCU "${ISTEMCI}\Capabilities\FileAssociations" ".html" "OGTarayiciHTML"
  WriteRegStr HKCU "${ISTEMCI}\Capabilities\FileAssociations" ".htm" "OGTarayiciHTML"
  WriteRegStr HKCU "Software\RegisteredApplications" "OG Tarayici" "${ISTEMCI}\Capabilities"
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
SectionEnd
Function .onInstSuccess
  ${If} ${Silent}
    ${GetParameters} $0
    ClearErrors
    ${GetOptions} $0 "--force-run" $1
    IfErrors 0 +2
      Return
  ${EndIf}
  Exec '"$INSTDIR\${EXE}"'
FunctionEnd
Section Uninstall
  nsExec::Exec 'taskkill /IM "${EXE}" /F'
  Pop $0
  Sleep 900
  Delete "$DESKTOP\${AD}.lnk"
  Delete "$SMPROGRAMS\${AD}.lnk"
  DeleteRegKey HKCU "${KALDIR}"
  DeleteRegKey HKCU "${ISTEMCI}"
  DeleteRegKey HKCU "Software\Classes\OGTarayiciHTML"
  DeleteRegValue HKCU "Software\RegisteredApplications" "OG Tarayici"
  SetOutPath "$TEMP"
  RMDir /r "$LOCALAPPDATA\Programs\og-tarayici"
SectionEnd
