![icon_128x128@2x](url)

## bitchat for Android

[Permalink: bitchat for Android](https://github.com/permissionlesstech/bitchat-android#bitchat-for-android)

A decentralized peer-to-peer messaging app with dual transport architecture: local Bluetooth mesh networks for offline communication and internet-based Nostr protocol for global reach. No accounts, no phone numbers, no central servers.

This is the Android implementation of bitchat, fully protocol-compatible with the [iOS version](https://github.com/permissionlesstech/bitchat) for cross-platform mesh communication.

[bitchat.free](http://bitchat.free/)

[GitHub Releases](https://github.com/permissionlesstech/bitchat-android/releases)

[![Get it on Google Play](url)](https://play.google.com/store/apps/details?id=com.bitchat.droid)

## See it in action

[Permalink: See it in action](https://github.com/permissionlesstech/bitchat-android#see-it-in-action)

| Offline mesh conversation | Geohash globe picker |
| --- | --- |
| [![Active four-peer Bitchat mesh conversation with an image, voice messages, and text messages](https://github.com/permissionlesstech/bitchat-android/raw/main/docs/screenshots/readme-mesh-chat.png)](https://github.com/permissionlesstech/bitchat-android/blob/main/docs/screenshots/readme-mesh-chat.png) | [![Bitchat geohash location picker showing the whole Earth and geohash grid](https://github.com/permissionlesstech/bitchat-android/raw/main/docs/screenshots/readme-geohash-globe.png)](https://github.com/permissionlesstech/bitchat-android/blob/main/docs/screenshots/readme-geohash-globe.png) |

## License

[Permalink: License](https://github.com/permissionlesstech/bitchat-android#license)

This project is released into the public domain. See the [LICENSE](https://github.com/permissionlesstech/bitchat-android/blob/main/LICENSE.md) file for details.

## Features

[Permalink: Features](https://github.com/permissionlesstech/bitchat-android#features)

- **Dual Transport Architecture**: Bluetooth LE mesh for offline messaging, Nostr relays for internet-based messaging
- **Location-Based Channels**: Geographic chat rooms using geohash coordinates over Nostr relays
- **Intelligent Message Routing**: Automatically chooses the best transport, with queuing and retry when a peer is unreachable
- **End-to-End Encryption**: [Noise Protocol](https://noiseprotocol.org/) (XX pattern, X25519 + ChaCha20-Poly1305) for private messages over the mesh
- **Decentralized Mesh Network**: Automatic peer discovery and multi-hop relay over Bluetooth LE (max 7 hops)
- **Wi-Fi Aware Transport**: Higher-bandwidth local mesh on supported devices
- **Channel Chats**: Topic-based group messaging with optional password protection (Argon2id + AES-256-GCM)
- **IRC-Style Commands**: Familiar `/join`, `/msg`, `/who` style interface
- **Tor Support**: Built-in Tor (Arti) for private internet connectivity
- **Emergency Wipe**: Triple-tap to instantly clear all data
- **Cross-Platform**: Binary protocol compatible with bitchat on iOS and macOS

## Technical Architecture

[Permalink: Technical Architecture](https://github.com/permissionlesstech/bitchat-android#technical-architecture)

### Bluetooth Mesh Network (Offline)

[Permalink: Bluetooth Mesh Network (Offline)](https://github.com/permissionlesstech/bitchat-android#bluetooth-mesh-network-offline)

- Direct peer-to-peer within Bluetooth range, multi-hop relay through nearby devices
- Noise Protocol sessions with forward secrecy; peer identities derived from static keys
- Compact binary packet format with fragmentation, TTL routing, and deduplication
- Adaptive duty cycling and connection limits for battery efficiency
- Foreground service keeps the mesh alive within Android background execution limits

### Nostr Protocol (Internet)

[Permalink: Nostr Protocol (Internet)](https://github.com/permissionlesstech/bitchat-android#nostr-protocol-internet)

- Global reach via public relays, geohash-based location channels
- Private messages fall back to Nostr for mutual favorites when the mesh is unavailable
- Ephemeral keys per geohash area

### Android Stack

[Permalink: Android Stack](https://github.com/permissionlesstech/bitchat-android#android-stack)

- Kotlin, Jetpack Compose (Material 3), MVVM
- Coroutines and Flow for all networking and state
- Core components: `MeshForegroundService` (persistent connectivity), `BluetoothMeshService` / `WifiAwareMeshService` (transports), `UnifiedMeshService` (transport selection), `NoiseSessionManager` (encryption sessions), `MessageRouter` (mesh/Nostr routing with outbox retry)

## Building

[Permalink: Building](https://github.com/permissionlesstech/bitchat-android#building)

Requires Android Studio and the Android SDK (API 26+).

```
git clone https://github.com/permissionlesstech/bitchat-android.git
cd bitchat-android
./gradlew assembleDebug
```

Install on a connected device:

```
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

The app opens into chat without any permission and asks for each one where it is used: nearby devices
(Bluetooth) from the empty mesh chat, notifications after a first private message, and location for
geohash chats. Android 11 and older also need location for BLE scanning.

Release APKs and the Android App Bundle can be rebuilt byte-for-byte in the
pinned Linux container. Maintainers should follow the
[Android release guide](https://github.com/permissionlesstech/bitchat-android/blob/main/docs/maintainer-release-guide.md). See
[Reproducible builds](https://github.com/permissionlesstech/bitchat-android/blob/main/docs/reproducible-builds.md) for the build trust model
and public GitHub/Google Play verification procedures.

## Testing

[Permalink: Testing](https://github.com/permissionlesstech/bitchat-android#testing)

```
# Unit tests
./gradlew test

# Lint
./gradlew lint

# Instrumented tests (requires a device or emulator)
./gradlew connectedAndroidTest
```

Note that BLE mesh behavior is difficult to emulate; protocol and session logic is covered by unit tests, while radio-level behavior needs real devices.