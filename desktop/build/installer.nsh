!include MUI2.nsh
!include nsDialogs.nsh
!include LogicLib.nsh

!define MUI_BGCOLOR CFE3F7
!define MUI_TEXTCOLOR 283048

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

!macro customUnWelcomePage
  Var DeleteSettingsCheckbox
  Var DeleteGamesCheckbox
  Var DeleteSettings
  Var DeleteGames

  Function un.DataPage
    ${If} $installMode == "all"
      SetShellVarContext current
    ${EndIf}
    StrCpy $6 "$APPDATA\${PRODUCT_NAME}"
    StrCpy $7 "$DOCUMENTS\${PRODUCT_NAME}"
    ${If} $installMode == "all"
      SetShellVarContext all
    ${EndIf}

    ${If} $LANGUAGE == ${SPANISH_TRADITIONAL}
    ${OrIf} $LANGUAGE == ${SPANISH_MODERN}
      !insertmacro MUI_HEADER_TEXT "Tus datos" "Elige si quieres borrar también lo que Jappi ha guardado."
      StrCpy $1 "Si no marcas nada, se conservan por si vuelves a instalar Jappi más adelante."
      StrCpy $2 "Borrar mis ajustes, progreso e historial"
      StrCpy $3 "Clave de API, kanji, mazo de repaso, historial de análisis y preferencias ($6)."
      StrCpy $4 "Borrar mis ROMs y partidas guardadas"
      StrCpy $5 "Todo lo que hay en $7, incluidas tus partidas. No se puede deshacer."
    ${Else}
      !insertmacro MUI_HEADER_TEXT "Your data" "Choose whether to also delete what Jappi has saved."
      StrCpy $1 "If you leave both unchecked, your data is kept in case you install Jappi again later."
      StrCpy $2 "Delete my settings, progress and history"
      StrCpy $3 "API key, kanji, review deck, analysis history and preferences ($6)."
      StrCpy $4 "Delete my ROMs and saved games"
      StrCpy $5 "Everything in $7, including your saved games. This cannot be undone."
    ${EndIf}

    nsDialogs::Create 1018
    Pop $0
    ${NSD_CreateLabel} 0 0 100% 20u $1
    Pop $0
    ${NSD_CreateCheckbox} 0 28u 100% 12u $2
    Pop $DeleteSettingsCheckbox
    ${NSD_CreateLabel} 12u 42u -12u 20u $3
    Pop $0
    ${NSD_CreateCheckbox} 0 70u 100% 12u $4
    Pop $DeleteGamesCheckbox
    ${NSD_CreateLabel} 12u 84u -12u 20u $5
    Pop $0
    ${If} $DeleteSettings == ${BST_CHECKED}
      ${NSD_Check} $DeleteSettingsCheckbox
    ${EndIf}
    ${If} $DeleteGames == ${BST_CHECKED}
      ${NSD_Check} $DeleteGamesCheckbox
    ${EndIf}
    nsDialogs::Show
  FunctionEnd

  Function un.DataPageLeave
    ${NSD_GetState} $DeleteSettingsCheckbox $DeleteSettings
    ${NSD_GetState} $DeleteGamesCheckbox $DeleteGames
    ${If} $DeleteGames == ${BST_CHECKED}
      ${If} $LANGUAGE == ${SPANISH_TRADITIONAL}
      ${OrIf} $LANGUAGE == ${SPANISH_MODERN}
        StrCpy $1 "Se borrarán tus ROMs y tus partidas guardadas de $7.$\r$\n$\r$\n¿Seguro que quieres continuar?"
      ${Else}
        StrCpy $1 "Your ROMs and saved games in $7 will be deleted.$\r$\n$\r$\nAre you sure you want to continue?"
      ${EndIf}
      ${IfNot} ${Cmd} `MessageBox MB_YESNO|MB_ICONEXCLAMATION|MB_DEFBUTTON2 "$1" IDYES`
        Abort
      ${EndIf}
    ${EndIf}
  FunctionEnd

  !insertmacro MUI_UNPAGE_WELCOME
  UninstPage custom un.DataPage un.DataPageLeave
!macroend

!macro customUnInstall
  Delete "$DESKTOP\${PRODUCT_NAME}.lnk"
  ${IfNot} ${isUpdated}
    ${If} $installMode == "all"
      SetShellVarContext current
    ${EndIf}
    ${If} $DeleteSettings == ${BST_CHECKED}
      RMDir /r "$APPDATA\${PRODUCT_NAME}"
    ${EndIf}
    ${If} $DeleteGames == ${BST_CHECKED}
      RMDir /r "$DOCUMENTS\${PRODUCT_NAME}"
    ${EndIf}
    ${If} $installMode == "all"
      SetShellVarContext all
    ${EndIf}
  ${EndIf}
!macroend
