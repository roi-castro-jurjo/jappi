!include MUI2.nsh
!include nsDialogs.nsh
!include LogicLib.nsh

!define SPANISH_TRADITIONAL 1034
!define SPANISH_MODERN 3082

!ifndef BUILD_UNINSTALLER
  Var DesktopShortcutCheckbox
  Var CreateDesktopShortcut

  Function DesktopShortcutPage
    ${If} $LANGUAGE == ${SPANISH_TRADITIONAL}
    ${OrIf} $LANGUAGE == ${SPANISH_MODERN}
      !insertmacro MUI_HEADER_TEXT "Accesos directos" "Elige dónde quieres tener Jappi a mano."
      StrCpy $1 "Crear un acceso directo en el escritorio"
    ${Else}
      !insertmacro MUI_HEADER_TEXT "Shortcuts" "Choose where Jappi should be easy to find."
      StrCpy $1 "Create a desktop shortcut"
    ${EndIf}
    nsDialogs::Create 1018
    Pop $0
    ${NSD_CreateCheckbox} 0 0 100% 12u $1
    Pop $DesktopShortcutCheckbox
    ${If} $CreateDesktopShortcut != ${BST_UNCHECKED}
      ${NSD_Check} $DesktopShortcutCheckbox
    ${EndIf}
    nsDialogs::Show
  FunctionEnd

  Function DesktopShortcutPageLeave
    ${NSD_GetState} $DesktopShortcutCheckbox $CreateDesktopShortcut
  FunctionEnd
!endif

!macro customPageAfterChangeDir
  Page custom DesktopShortcutPage DesktopShortcutPageLeave
!macroend

!macro customInstall
  ${If} $CreateDesktopShortcut == ${BST_CHECKED}
    CreateShortCut "$DESKTOP\${PRODUCT_NAME}.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
  ${EndIf}
!macroend

!macro customUnInstall
  Delete "$DESKTOP\${PRODUCT_NAME}.lnk"
!macroend
