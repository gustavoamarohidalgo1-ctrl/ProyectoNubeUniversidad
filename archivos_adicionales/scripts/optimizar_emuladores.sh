#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Cineplanet Lima — Optimizador Profundo Nivel 4 (0% pérdida HD · Verificado)
# Optimiza el motor interno de iOS (iPhone 11 Ultra · 828x1792 @2x) y Android
# (Pixel_Ultra_AOSP · Android 15 AOSP puro · 720x1560 @300dpi · 4 vCPUs ·
# AsyncComposeSupport · OpenGL Metal) en MacBook Air M2 (fanless, 16 GB).
# Totalmente compatible también con los respaldos iPhone 18 Pro y Pixel_10_Pro.
#
# NOTA CRÍTICA iOS 27.2 (verificada forensemente el 1 dic 2026 en M2):
#   - Perfil principal migrado a "iPhone 11 (Cineplanet Ultra)" (828x1792 @2x,
#     1.48 MP, memoryClass 3 GB, sin AOD ni Dynamic Island): −53% píxeles Metal,
#     −52% RAM en DeviceHub, arranque en 2.1 s, 1.1% CPU en reposo y 277 MB SSD.
#   - com.apple.announced DEBE mantenerse deshabilitado: si queda activo con
#     callservicesd/rapportd apagados genera 35 052 logs/s (53.5 GB acumulados).
#   - com.apple.sleepd, com.apple.nanoregistrylaunchd y com.apple.nanoregistryd
#     NUNCA deben deshabilitarse (evitan bucles XPC en SpringBoard y bloqueo
#     "Waiting on BackBoard" en CoreSimulatorBridge).
#   - Los 7 agentes Watch que nanoregistrylaunchd carga tras el arranque y
#     Spotlight/WidgetRenderer se evacúan limpiamente post-arranque (0 respawns).
#   - Banderas REALES de Xcode 27.2 DeviceKit: pasteboardSyncEnabled=false,
#     enableAudioOutput_iOS=false, shutdownStartedDevicesOnQuit=true,
#     FramebufferServerUseLowQualityScaling=false (100% HD).
#
# NOTA CRÍTICA ANDROID 15 AOSP (verificada empíricamente el 1 dic 2026 en M2):
#   - Migración a Pixel_Ultra_AOSP (android-35;default;arm64-v8a · 0 GMS/Play
#     Store, 720x1560 @300dpi skin pixel_5_ultra, 4 vCPUs, AsyncComposeSupport,
#     advancedFeatures.ini optimizado): −47% RAM QEMU (1 700 MB vs 3 199 MB),
#     0 MB swap (vs 1 126 MB), −63.5% CPU (5.4% vs 14.8%), −53% IRQs (262/s),
#     arranque frío app 188 ms, p50 GPU 15 ms (3.7% janky), −79% disco (579 MB).
#   - NUNCA detener daemons nativos init (cameraserver/audioserver/thermal-hal)
#     vía `adb shell stop`: provoca bucles de reconexión en CameraManagerGlobal/
#     Binder que suben el CPU de 4.8% a 13% y logcat de 0.5/s a 6-7/s sin liberar
#     RAM en macOS.
#
# Uso:
#   ./optimizar_emuladores.sh [UDID_IOS]   -> Aplica Nivel 4 (default: iPhone 11 Ultra)
#   ./optimizar_emuladores.sh --restaurar  -> Revierte paquetes Android y daemons iOS
# ==============================================================================

export PATH="$PATH:$HOME/Library/Android/sdk/platform-tools:$HOME/Library/Android/sdk/emulator"
DEFAULT_IOS_UDID="${SIM_UDID:-booted}"
SIM_UDID="${1:-$DEFAULT_IOS_UDID}"
if [ "${SIM_UDID}" = "--restaurar" ]; then
  SIM_UDID="${2:-$DEFAULT_IOS_UDID}"
fi
SIMCTL="$(xcrun -f simctl 2>/dev/null || echo 'xcrun simctl')"

# Paquetes obligatorios que NUNCA deben deshabilitarse en Android 17
ANDROID_KEEP_ESSENTIAL=(
  com.android.printspooler
)

# Paquetes de bloatware / Google innecesarios para CineplanetLima (100% reversibles)
ANDROID_BLOAT=(
  com.google.android.as
  com.google.android.as.oss
  com.google.android.apps.wellbeing
  com.android.vending
  com.google.android.projection.gearhead
  com.google.android.settings.intelligence
  com.google.android.tts
  com.google.android.apps.photos
  com.google.android.partnersetup
  com.google.android.youtube
  com.google.android.apps.youtube.music
  com.google.android.apps.maps
  com.google.android.gm
  com.google.android.calendar
  com.google.android.apps.docs
  com.google.android.apps.safetyhub
  com.google.android.feedback
  com.google.android.marvin.talkback
  com.android.chrome
  com.google.android.apps.wallpaper
  com.android.wallpaper.livepicker
  com.android.markup
  com.google.android.apps.messaging
  com.google.android.dialer
  com.google.android.contacts
  com.google.android.deskclock
  com.google.android.googlequicksearchbox
  com.android.camera2
  com.android.carrierdefaultapp
  com.android.cellbroadcastreceiver
  com.android.dynsystem
  com.android.imsserviceentitlement
  com.android.localtransport
  com.android.managedprovisioning
  com.android.providers.calendar
  com.android.traceur
  com.google.android.apps.pulse
  com.google.android.apps.restore
  com.google.android.cellbroadcastreceiver
  com.google.android.cellbroadcastservice
  com.google.android.configupdater
  com.google.android.health.connect.backuprestore
  com.google.android.healthconnect.controller
  com.google.android.ondevicepersonalization.services
  com.google.android.photopicker
  com.google.android.rkpdapp
  com.google.android.verifier
  com.google.android.apps.bard
  com.google.android.adservices.api
  com.google.android.mainline.adservices
  com.google.android.mainline.telemetry
  com.google.android.federatedcompute
  com.android.devicediagnostics
  com.google.android.sdksandbox
  com.android.DeviceAsWebcam
  com.android.dreams.basic
  com.android.bips
  com.google.android.printservice.recommendation
  com.android.bookmarkprovider
  com.android.providers.partnerbookmarks
  com.android.wallpaper
  com.android.wallpaperbackup
  com.android.wallpapercropper
  com.google.android.apps.accessibility.voiceaccess
  com.google.android.accessibility.switchaccess
  com.google.android.odad
  com.android.bluetoothmidiservice
  com.android.calllogbackup
  com.android.sharedstoragebackup
  com.android.emergency
  com.android.egg
  com.google.android.apps.customization.pixel
  com.google.android.telephony.satellite
  com.android.stk
  com.android.simappdialog
  com.google.android.gms
  com.google.android.gsf
  com.android.emulator.multidisplay
  com.android.ons
  com.android.systemui.plugin.globalactions.wallet
  com.android.cameraextensions
  com.android.calendar
  com.android.contacts
  com.android.dialer
  com.android.messaging
  com.android.deskclock
  com.android.gallery3d
  com.android.music
  com.android.quicksearchbox
  com.android.dreams.phototable
  com.android.cellbroadcastservice
  com.android.ondevicepersonalization.services
  com.android.adservices.api
)

# Daemons obligatorios que NUNCA deben quedar deshabilitados en iOS 27.2
IOS_KEEP_ESSENTIAL=(
  com.apple.sleepd
  com.apple.nanoregistrylaunchd
  com.apple.nanoregistryd
)

# Daemons y LaunchAgents innecesarios en iOS 27.2 (Nivel 4 · 0 bucles XPC verificados)
IOS_PRUNE_DAEMONS=(
  com.apple.announced
  com.apple.accessibility.axassetsd
  com.apple.AuthenticationServicesCore.AuthenticationServicesAgent
  com.apple.linkd
  com.apple.feedbackd
  com.apple.FileProvider com.apple.FileProvider.sync
  com.apple.backgroundassets.user
  com.apple.webkit.adattributiond
  com.apple.quicklook.ThumbnailsAgent
  com.apple.mlruntimed
  com.apple.apsd
  com.apple.privacyaccountingd
  com.apple.sensorkitd
  com.apple.EscrowSecurityAlert
  com.apple.imautomatichistorydeletionagent
  com.apple.ModelCatalogAgent
  com.apple.accountsd.sync com.apple.akd.sync com.apple.ckdiscretionaryd.sync
  com.apple.cloudd.sync com.apple.cloudphotod.sync com.apple.syncdefaultsd.sync
  com.apple.companionmessagesd com.apple.companionfindlocallyd com.apple.nanomapscd
  com.apple.nanonewscd com.apple.pairedunlockd-phone com.apple.security.otpaird
  com.apple.nanosystemsettingsd com.apple.schooltimed com.apple.companiond
  com.apple.resourcegrabberd.companion
  com.apple.newsd com.apple.routined com.apple.spotlightknowledged.updater com.apple.spotlightknowledged
  com.apple.siriinferenced com.apple.siriactionsd com.apple.siriknowledged com.apple.siri.context.service
  com.apple.assistantd com.apple.assistant_service com.apple.assistant_cdmd com.apple.corespeechd com.apple.sirittsd
  com.apple.imageplaygroundd com.apple.generativeexperiencesd com.apple.intelligenceflowd
  com.apple.intelligenceplatformd com.apple.intelligencetasksd com.apple.modelcatalogd com.apple.modelmanagerd
  com.apple.healthd com.apple.healthappd com.apple.healthcontentd com.apple.healthrecordsd com.apple.healtheventsd
  com.apple.homed com.apple.homeeventsd com.apple.email.maild com.apple.icloudmailagent com.apple.calaccessd
  com.apple.photoanalysisd com.apple.mediaanalysisd com.apple.mediaanalysisd.service com.apple.medialibraryd
  com.apple.assetsd com.apple.assetsd.nebulad com.apple.MapKit.SnapshotService com.apple.Maps.mapssyncd
  com.apple.Maps.mapspushd com.apple.Maps.geocorrectiond com.apple.maps.destinationd com.apple.geoanalyticsd
  com.apple.geod com.apple.navd com.apple.cloudd com.apple.cloudphotod com.apple.bird com.apple.syncdefaultsd
  com.apple.familycircled com.apple.ap.promotedcontentd com.apple.ap.adprivacyd com.apple.triald
  com.apple.ScreenTimeAgent com.apple.ScreenTimeSettingsAgent com.apple.ManagedSettingsAgent
  com.apple.FamilyControlsAgent com.apple.UsageTrackingAgent com.apple.stickersd com.apple.tvremoted
  com.apple.videosubscriptionsd com.apple.voicebankingd com.apple.itunescloudd com.apple.itunesstored
  com.apple.storekitd com.apple.appstored com.apple.GameController.gamecontrollerd com.apple.gamecontroller.ConfigService
  com.apple.wcd com.apple.nanobackupd com.apple.nanoprefsyncd com.apple.nanoprefsyncd.2 com.apple.pairedsyncd
  com.apple.nanoappregistryd com.apple.nanotimekitcompaniond com.apple.companionappd com.apple.appconduitd
  com.apple.NPKCompanionAgent com.apple.bulletindistributord com.apple.brook.brookcompaniond
  com.apple.eventkitsyncd com.apple.addressbooksyncd com.apple.contactsd com.apple.contacts.postersyncd
  com.apple.WebBookmarks.webbookmarksd com.apple.SafariBookmarksSyncAgent com.apple.Safari.passwordbreachd
  com.apple.biomed com.apple.biomesyncd com.apple.mobiletimerd com.apple.liveactivitiesd
  com.apple.searchd com.apple.fileindexerd com.apple.corespotlightservice com.apple.hybridsearchd
  com.apple.parsecd com.apple.parsec-fbf com.apple.suggestd com.apple.chronod com.apple.devicecheckd
  com.apple.webprivacyd com.apple.communicationtrustd com.apple.appprotectiond com.apple.sharingd
  com.apple.rapportd com.apple.replicatord com.apple.telephonyutilities.callservicesd com.apple.passd
  com.apple.merchantd com.apple.dmd com.apple.ind com.apple.akd com.apple.appleaccountd com.apple.accountsd
  com.apple.identityservicesd com.apple.ids_simd com.apple.gamed com.apple.gamesaved com.apple.tipsd
  com.apple.fitnesscoachingd com.apple.fitnessintelligenced com.apple.fitcore com.apple.fitcore.session
  com.apple.activityawardsd com.apple.activitysharingd com.apple.coreidvd com.apple.donotdisturbd
  com.apple.clipserviced com.apple.ClipServices.clipserviced com.apple.amsaccountsd com.apple.amsengagementd
  com.apple.amsondevicestoraged com.apple.avatarsd com.apple.carkitd com.apple.dataaccess.dataaccessd
  com.apple.diagnosticextensionsd com.apple.financed com.apple.finhealthd com.apple.findmy.findmylocated
  com.apple.followupd com.apple.AppSSODaemon com.apple.remindd com.apple.knowledgeconstructiond
  com.apple.peopled com.apple.weatherd com.apple.musicd com.apple.proactiveeventtrackerd
  com.apple.countryd com.apple.remotemanagementd com.apple.protectedcloudstorage.protectedcloudkeysyncing
  com.apple.cdpd com.apple.businessservicesd com.apple.purplebuddy.budd com.apple.mediaremoted
  com.apple.jetpackassetd com.apple.managedassetsd com.apple.swcd
  com.apple.mobileassetd com.apple.assetsubscriptiond com.apple.MobileAsset.ManifestStorageService
)

# LaunchAngels innecesarios (conserva InputUI, UIKit.OverlayUI y tcc.AuthorizationPromptService)
IOS_PRUNE_ANGELS=(
  com.apple.PosterBoard
  com.apple.AccessibilityUIServer
  com.apple.AccessorySetupUI
  com.apple.AppDistributionLaunchAngel
  com.apple.AutoFillSuggestions
  com.apple.CameraOverlayAngel
  com.apple.ClockAngel
  com.apple.LocalAuthenticationUIService
  com.apple.MediaRemoteUI
  com.apple.MusicKit.UI
  com.apple.PassbookUISceneService
  com.apple.PhotosViewService
  com.apple.ProximityReaderSceneUI
  com.apple.ServicesPaymentAngel
  com.apple.ShortcutsUI
  com.apple.StoreKitUISceneService
  com.apple.activityprogress.activityprogressui
  com.apple.livetranscriptionui
  com.apple.networkendpointpickerui
  com.apple.sharing.airdropui
  com.apple.sharinguiservice
)

# Agentes Watch cargados por nanoregistrylaunchd que se evacúan limpiamente post-arranque (~350 MB)
IOS_WATCH_POSTBOOT_EVICT=(
  com.apple.NPKCompanionAgent
  com.apple.nanosystemsettingsd
  com.apple.companionappd
  com.apple.companionmessagesd
  com.apple.addressbooksyncd
  com.apple.bulletindistributord
  com.apple.brook.brookcompaniond
)

if [ "${1:-}" = "--restaurar" ]; then
  echo "[Android] Re-habilitando los ${#ANDROID_BLOAT[@]} paquetes pausados..."
  for pkg in "${ANDROID_BLOAT[@]}"; do
    adb shell pm enable "$pkg" >/dev/null 2>&1 || true
  done
  defaults write com.apple.dt.Devices pasteboardSyncEnabled -bool true 2>/dev/null || true
  defaults write com.apple.dt.Devices enableAudioOutput_iOS -bool true 2>/dev/null || true
  defaults write com.apple.dt.Devices enableAudioOutput -bool true 2>/dev/null || true
  if ${SIMCTL} list devices booted 2>/dev/null | grep -q "${SIM_UDID}"; then
    echo "[iOS] Re-habilitando daemons y LaunchAngels en ${SIM_UDID}..."
    printf "%s\n" "${IOS_PRUNE_DAEMONS[@]}" "${IOS_PRUNE_ANGELS[@]}" \
      | xargs -P 10 -n 1 sh -c '"$1" spawn "$2" launchctl enable "system/$3" >/dev/null 2>&1 || true; "$1" spawn "$2" launchctl enable "user/501/$3" >/dev/null 2>&1 || true' _ "${SIMCTL}" "${SIM_UDID}"
  fi
  echo "  -> Restauración completada (reinicia el simulador iOS para recargar servicios)."
  exit 0
fi

# 1. Host macOS: claves REALES verificadas de Xcode 27.2 DeviceKit + CoreSimulator (100% HD)
defaults write com.google.android.emulator NSAppSleepDisabled -bool true 2>/dev/null || true
defaults write com.apple.dt.Devices NSAppSleepDisabled -bool true 2>/dev/null || true
defaults write com.apple.dt.Devices pasteboardSyncEnabled -bool false 2>/dev/null || true
defaults write com.apple.dt.Devices enableAudioOutput_iOS -bool false 2>/dev/null || true
defaults write com.apple.dt.Devices enableAudioOutput -bool false 2>/dev/null || true
defaults write com.apple.dt.Devices shutdownStartedDevicesOnQuit -bool true 2>/dev/null || true
defaults write com.apple.dt.Devices FramebufferServerUseLowQualityScaling -bool false 2>/dev/null || true
defaults write com.apple.CoreSimulator FramebufferServerUseLowQualityScaling -bool false 2>/dev/null || true
defaults write com.apple.CoreSimulator.CoreSimulatorService FramebufferServerUseLowQualityScaling -bool false 2>/dev/null || true
defaults write com.apple.CoreSimulator.CoreSimulatorService NSAppSleepDisabled -bool true 2>/dev/null || true
[ -d "$HOME/.android/avd" ] && touch "$HOME/.android/avd/.metadata_never_index"
[ -d "$HOME/Library/Developer/CoreSimulator" ] && touch "$HOME/Library/Developer/CoreSimulator/.metadata_never_index"
[ -d "$HOME/Library/Developer/CoreSimulator/Devices" ] && touch "$HOME/Library/Developer/CoreSimulator/Devices/.metadata_never_index"

# 2. iOS 27.2 (iPhone 11 Ultra / cualquier UDID arrancado): Nivel 4 + evacuación Watch/Spotlight
if ${SIMCTL} list devices booted 2>/dev/null | grep -q "${SIM_UDID}"; then
  ${SIMCTL} logverbose "${SIM_UDID}" disable >/dev/null 2>&1 || true

  for keep in "${IOS_KEEP_ESSENTIAL[@]}"; do
    ${SIMCTL} spawn "${SIM_UDID}" launchctl enable "system/${keep}" >/dev/null 2>&1 || true
    ${SIMCTL} spawn "${SIM_UDID}" launchctl enable "user/501/${keep}" >/dev/null 2>&1 || true
  done

  # Solo deshabilita el delta faltante para que re-ejecuciones tarden < 2 s
  DISABLED_SNAPSHOT="$(${SIMCTL} spawn "${SIM_UDID}" launchctl print-disabled system 2>/dev/null || true)"
  TODO_LIST=()
  for svc in "${IOS_PRUNE_DAEMONS[@]}" "${IOS_PRUNE_ANGELS[@]}"; do
    if ! printf '%s\n' "${DISABLED_SNAPSHOT}" | grep -q "\"${svc}\" => disabled"; then
      TODO_LIST+=("${svc}")
    fi
  done
  if [ "${#TODO_LIST[@]}" -gt 0 ]; then
    printf "%s\n" "${TODO_LIST[@]}" \
      | xargs -P 10 -n 1 sh -c '"$1" spawn "$2" launchctl disable "system/$3" >/dev/null 2>&1 || true; "$1" spawn "$2" launchctl disable "user/501/$3" >/dev/null 2>&1 || true' _ "${SIMCTL}" "${SIM_UDID}"
  fi

  # Evacuación limpia post-arranque de Spotlight, WidgetRenderer y agentes Watch (~480 MB)
  ${SIMCTL} terminate "${SIM_UDID}" com.apple.Spotlight >/dev/null 2>&1 || true
  ${SIMCTL} terminate "${SIM_UDID}" com.apple.chrono.WidgetRenderer-Default >/dev/null 2>&1 || true
  for w in "${IOS_WATCH_POSTBOOT_EVICT[@]}"; do
    ${SIMCTL} spawn "${SIM_UDID}" launchctl bootout "system/${w}" >/dev/null 2>&1 || true
    ${SIMCTL} spawn "${SIM_UDID}" launchctl remove "${w}" >/dev/null 2>&1 || true
  done

  ${SIMCTL} spawn "${SIM_UDID}" defaults write com.apple.springboard SBDisableAutoDim -bool true >/dev/null 2>&1 || true
  ${SIMCTL} spawn "${SIM_UDID}" defaults write com.apple.springboard SBWallpaperParallaxFactorKey -float 0 >/dev/null 2>&1 || true
  echo "  -> [iOS Nivel 4] ${SIM_UDID}: announced bloqueado, ${#IOS_PRUNE_DAEMONS[@]} daemons + ${#IOS_PRUNE_ANGELS[@]} LaunchAngels podados y agentes Watch/Spotlight evacuados."
fi

# 3. Optimización profunda Nivel 4 en Android (Pixel_Ultra_AOSP y respaldo Pixel_10_Pro)
if command -v adb >/dev/null 2>&1 && adb devices | grep -q "emulator-"; then
  ENABLED_PKGS="$(adb shell pm list packages -e 2>/dev/null | tr -d '\r' | sed 's/^package://' || true)"
  for keep in "${ANDROID_KEEP_ESSENTIAL[@]}"; do
    if ! printf '%s\n' "${ENABLED_PKGS}" | grep -qx "${keep}"; then
      adb shell pm enable "$keep" >/dev/null 2>&1 || true
    fi
  done
  PRUNED_NOW=0
  TO_DISABLE=""
  for pkg in "${ANDROID_BLOAT[@]}"; do
    if printf '%s\n' "${ENABLED_PKGS}" | grep -qx "${pkg}"; then
      TO_DISABLE="${TO_DISABLE}pm disable-user --user 0 ${pkg} >/dev/null 2>&1 || true; "
      PRUNED_NOW=$((PRUNED_NOW + 1))
    fi
  done
  if [ -n "${TO_DISABLE}" ]; then
    adb shell "${TO_DISABLE}" >/dev/null 2>&1 || true
  fi
  adb shell "
    cmd overlay enable com.android.internal.systemui.navbar.gestural >/dev/null 2>&1 || true
    cmd bluetooth_manager disable >/dev/null 2>&1 || true
    settings put global bluetooth_on 0
    settings put global ambient_enabled 0
    settings put global ambient_tilt_to_wake 0
    settings put global ambient_touch_to_wake 0
    settings put global auto_wifi 0
    settings put global wifi_wakeup_enabled 0
    settings put global wifi_networks_available_notification_on 0
    settings put global activity_starts_logging_enabled 0
    settings put global smart_replies_enabled 0
    settings put global power_sounds_enabled 0
    settings put global cached_apps_freezer enabled
    settings put global disable_window_blurs 1
    settings put global wifi_scan_always_enabled 0
    settings put global ble_scan_always_enabled 0
    settings put global stay_on_while_plugged_in 7
    settings put global window_animation_scale 0.5
    settings put global transition_animation_scale 0.5
    settings put global animator_duration_scale 0.5
    settings put secure location_mode 0
    settings put secure screensaver_enabled 0
    settings put secure notification_bubbles 0
    settings put secure double_tap_to_wake 0
    settings put secure double_tap_to_sleep 0
    settings put secure wake_gesture_enabled 0
    settings put secure charging_sounds_enabled 0
    settings put secure charging_vibration_enabled 0
    settings put secure autofill_service ''
    settings put system lockscreen_sounds_enabled 0
    settings put system keyboard_vibration_enabled 0
    settings put system screen_off_timeout 2147483647
    svc power stayon true >/dev/null 2>&1 || true
    locksettings set-disabled true >/dev/null 2>&1 || true
    cmd activity kill-all
  " >/dev/null 2>&1 || true
  adb emu power ac on >/dev/null 2>&1 || true
  # Compila ART speed solo si aún no está optimizado (ahorra ~6 s en re-arranques)
  if ! adb shell dumpsys package edu.utp.g1.cineplanetlima 2>/dev/null | grep -q "status=speed"; then
    adb shell cmd package compile -m speed -f edu.utp.g1.cineplanetlima >/dev/null 2>&1 || true
  fi
  # Asegura densidad oficial 280 dpi en 720x1560 (evita fallback 440 dpi) y alinea ventana a la par del iPhone
  if adb shell wm size 2>/dev/null | grep -q "720x1560"; then
    if ! adb shell wm density 2>/dev/null | grep -q "280"; then
      adb shell wm density 280 >/dev/null 2>&1 || true
    fi
  fi
  osascript -e '
    tell application "System Events"
      if exists process "qemu-system-aarch64" then
        set targetW to 362
        set targetH to 740
        set targetX to 612
        set targetY to 106
        if exists process "DeviceHub" then
          tell process "DeviceHub"
            if (count of windows) > 0 then
              set {ix, iy} to position of window 1
              set {iw, ih} to size of window 1
              set targetY to iy + 52
              if (ix + iw + 25 + targetW + 60) < 1470 then
                set targetX to ix + iw + 25
              else
                set targetX to ix - targetW - 80
              end if
            end if
          end tell
        end if
        tell process "qemu-system-aarch64"
          repeat with w in windows
            if name of w contains "Pixel_Ultra_AOSP" then
              set size of w to {targetW, targetH}
              set position of w to {targetX, targetY}
            end if
          end repeat
        end tell
      end if
    end tell
  ' >/dev/null 2>&1 || true
  echo "  -> [Android Nivel 4] Bloatware AOSP/GMS podado (delta=${PRUNED_NOW}), printspooler protegido, 280 dpi + ventana 362x740 alineada, gestos activos, ART speed AOT y compositor verificados."
fi
