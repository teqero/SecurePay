# SecurePay Mobile

Componente mobile do SecurePay para Android e iOS, construido com Expo (React Native).

## Requisitos

- Node.js 18+
- npm
- Android Studio (Android) e/ou Xcode (iOS)

## Instalar

```bash
npm install
```

## Configurar API

Copie o arquivo de exemplo e ajuste a URL quando usar dispositivo fisico:

```bash
cp .env.example .env
```

Variavel:

```env
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.10:3001
```

Defaults sem .env:

- Android emulator: http://10.0.2.2:3001
- iOS simulator: http://localhost:3001

## Executar

```bash
npm run start
```

Depois:

- Android: `npm run android`
- iOS: `npm run ios`

## Funcionalidades iniciais

- Home com resumo do componente mobile
- Login com `/api/auth/login`
- Verificacao de API com `/health` e `/api/test`
- Sessao persistida com restauracao automatica ao abrir a app
