# Commands

## Check phone

```powershell
adb devices
```

## Start backend (terminal 1)

```powershell
cd D:\TrailBack\backend
npm run dev
```

## Start mobile (terminal 2)

```powershell
cd D:\TrailBack\mobile
adb reverse tcp:8081 tcp:8081
adb reverse tcp:5000 tcp:5000
npx expo start --dev-client --localhost
```

## Clear cache

```powershell
npx expo start --dev-client --localhost --clear
```

## Rebuild (after native or app.json changes)

```powershell
npx expo run:android --device
```

## Rotate screen upside down

```powershell
adb shell wm set-ignore-orientation-request true
adb shell wm user-rotation lock 2
```

## Rotate screen back to normal

```powershell
adb shell wm set-ignore-orientation-request false
adb shell wm user-rotation lock 0
adb shell wm user-rotation free
```
