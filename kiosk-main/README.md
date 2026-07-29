# Kiosk App - Multi-Platform Application

A modern cross-platform application built with Vite, React, TypeScript, and TanStack Router that runs on Web, Desktop (Electron), and Mobile (Android via Capacitor).

## 🚀 Features

- **Web Application**: Runs in any modern web browser
- **Desktop Application**: Native-like experience using Electron for Windows
- **Android Application**: Native Android app using Capacitor
- **Modern Stack**: Built with Vite, React 19, TypeScript, and TanStack Router
- **Type-Safe Routing**: Full TypeScript support with auto-generated route types
- **Development Tools**: Hot reload, React DevTools, and TanStack Router DevTools

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- For Android development: Android Studio and Android SDK
- For Windows desktop builds: Windows OS (for best compatibility)

## 🛠️ Installation

```bash
# Clone the repository
git clone <repository-url>
cd kiosk

# Install dependencies
npm install
```

## 🎯 Development

### Web Development
```bash
# Start the web development server
npm run dev
```
Visit `http://localhost:5173` to see your app.

### Desktop Development (Electron)
```bash
# Start the Electron app in development mode
npm run electron:dev
```
This will start both the Vite dev server and launch the Electron window.

### Android Development
```bash
# Sync and open Android Studio
npm run capacitor:android

# Or build the Android app
npm run android:build
```

## 🏗️ Building

### Web Build
```bash
npm run build
```

### Desktop Build (Electron)
```bash
# Build the Electron app
npm run electron:pack
```
The built application will be in the `release/` directory.

### Android Build
```bash
# Build for Android
npm run android:build
```

## 📁 Project Structure

```
kiosk/
├── src/
│   ├── routes/          # TanStack Router route definitions
│   │   ├── __root.tsx   # Root layout component
│   │   ├── index.tsx    # Home page
│   │   ├── about.tsx    # About page
│   │   └── settings.tsx # Settings page
│   ├── assets/          # Static assets
│   ├── main.tsx         # Application entry point
│   └── routeTree.gen.ts # Auto-generated route tree
├── electron/
│   ├── main.ts          # Electron main process
│   └── preload.ts       # Electron preload script
├── android/             # Capacitor Android project
├── dist/                # Built web application
├── dist-electron/       # Built Electron files
└── release/             # Built desktop applications
```

## 🎨 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start web development server |
| `npm run build` | Build web application |
| `npm run preview` | Preview built web application |
| `npm run lint` | Run ESLint |
| `npm run electron:dev` | Start Electron in development |
| `npm run electron:build` | Build Electron application |
| `npm run electron:pack` | Package Electron for distribution |
| `npm run capacitor:sync` | Sync web build with Capacitor |
| `npm run capacitor:android` | Open Android project in Android Studio |
| `npm run android:build` | Build Android application |

## 🔧 Configuration

### Capacitor Configuration
Edit `capacitor.config.ts` to customize your mobile app settings:

```typescript
const config: CapacitorConfig = {
  appId: 'com.example.app', // Change this to your app ID
  appName: 'kiosk',         // Your app name
  webDir: 'dist'
};
```

### Electron Configuration
The Electron configuration is in `package.json` under the `build` section:

```json
{
  "build": {
    "appId": "com.example.kiosk",
    "productName": "Kiosk App",
    // ... other settings
  }
}
```

## 🌐 Routing

This project uses TanStack Router for type-safe routing. Routes are automatically discovered from the `src/routes/` directory.

- **File-based routing**: Create `.tsx` files in `src/routes/`
- **Type-safe**: Full TypeScript support with auto-completion
- **Nested routes**: Support for nested layouts and routes
- **Route parameters**: Dynamic routes with type-safe parameters

### Adding New Routes

1. Create a new file in `src/routes/` (e.g., `contact.tsx`)
2. Export a route using `createFileRoute`
3. The route tree will be automatically regenerated

Example:
```typescript
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/contact')({
  component: Contact,
})

function Contact() {
  return <div>Contact Page</div>
}
```

## 🚀 Deployment

### Web Deployment
After running `npm run build`, deploy the `dist/` folder to any static hosting service.

### Desktop Distribution
The packaged desktop applications will be in the `release/` folder after running `npm run electron:pack`.

### Android Distribution
Use Android Studio to build and sign your APK/AAB for distribution to the Google Play Store.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🛟 Support

For issues and questions:
- Check the [Issues](https://github.com/your-repo/issues) page
- Review the documentation for [Vite](https://vitejs.dev/), [TanStack Router](https://tanstack.com/router), [Electron](https://electronjs.org/), and [Capacitor](https://capacitorjs.com/)

---

**Happy coding! 🎉**
