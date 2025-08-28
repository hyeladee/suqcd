# Next.js + Tailwind CSS Setup for Android/Termux

**🎯 Complete working configuration tested on Android ARM64**

## Prerequisites
- Termux app installed on Android
- Node.js installed: `pkg install nodejs`
- Working directory in shared storage for code editor access

## Quick Setup Script

```bash
#!/bin/bash
# One-command setup (copy and paste this entire block)

# Navigate to your projects directory
cd /storage/emulated/0/codes/
read -p "Enter project name: " PROJECT_NAME
mkdir $PROJECT_NAME && cd $PROJECT_NAME

# Configure npm for Android compatibility
npm config set bin-links false
npm config set ignore-scripts true

# Create Next.js project
npx create-next-app@latest . --typescript --no-tailwind --eslint --app --no-src-directory --no-turbopack

# Install compatible Tailwind v3
npm install tailwindcss@^3.4.0 postcss autoprefixer --no-bin-links

# Create Tailwind config
cat > tailwind.config.js << 'EOF'
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
EOF

# Create PostCSS config
cat > postcss.config.js << 'EOF'
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
EOF

# Setup Tailwind CSS
cat > app/globals.css << 'EOF'
@tailwind base;
@tailwind components;
@tailwind utilities;
EOF

# Fix package.json scripts for Android
sed -i 's/"next dev --turbopack"/"node node_modules\/next\/dist\/bin\/next dev"/g' package.json
sed -i 's/"next dev"/"node node_modules\/next\/dist\/bin\/next dev"/g' package.json
sed -i 's/"next build"/"node node_modules\/next\/dist\/bin\/next build"/g' package.json
sed -i 's/"next start"/"node node_modules\/next\/dist\/bin\/next start"/g' package.json

# Reset npm config
npm config set ignore-scripts false

echo "✅ Setup complete! Run 'npm run dev' to start development server"
```

## Manual Step-by-Step Instructions

### 1. Project Setup
```bash
cd /storage/emulated/0/codes/
mkdir your-project-name
cd your-project-name
```

### 2. Configure npm for Android
```bash
npm config set bin-links false
npm config set ignore-scripts true
```

### 3. Create Next.js Project
```bash
npx create-next-app@latest . --typescript --no-tailwind --eslint --app --no-src-directory --no-turbopack
```
**Prompts answers:**
- TypeScript: ✅ Yes
- ESLint: ✅ Yes  
- Tailwind: ❌ No (manual install)
- src/ directory: ❌ No
- App Router: ✅ Yes
- Turbopack: ❌ No
- Import alias: Your choice

### 4. Install Tailwind v3
```bash
npm install tailwindcss@^3.4.0 postcss autoprefixer --no-bin-links
```

### 5. Configuration Files

**tailwind.config.js:**
```javascript
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

**postcss.config.js:**
```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

**app/globals.css:**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 6. Fix Scripts in package.json
Replace the scripts section with:
```json
{
  "scripts": {
    "dev": "node node_modules/next/dist/bin/next dev",
    "build": "node node_modules/next/dist/bin/next build",
    "start": "node node_modules/next/dist/bin/next start",
    "lint": "node node_modules/next/dist/bin/next lint"
  }
}
```

### 7. Reset npm Configuration
```bash
npm config set ignore-scripts false
```

### 8. Start Development
```bash
npm run dev
```

## Test Your Setup

Create a test page in `app/page.tsx`:
```tsx
export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900 text-white">
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-5xl font-bold text-center mb-8 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Next.js + Tailwind
        </h1>
        <p className="text-xl text-center text-gray-300 mb-8">
          Running on Android with Termux! 🎉
        </p>
        <div className="max-w-md mx-auto bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
          <h2 className="text-2xl font-semibold mb-4">Features Working:</h2>
          <ul className="space-y-2">
            <li className="flex items-center">
              <span className="text-green-400 mr-2">✓</span>
              Next.js 15.x
            </li>
            <li className="flex items-center">
              <span className="text-green-400 mr-2">✓</span>
              TypeScript
            </li>
            <li className="flex items-center">
              <span className="text-green-400 mr-2">✓</span>
              Tailwind CSS v3
            </li>
            <li className="flex items-center">
              <span className="text-green-400 mr-2">✓</span>
              Hot Reload
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
```

## What You Get
- ✅ Next.js 15.x (latest stable)
- ✅ TypeScript support
- ✅ Tailwind CSS v3 (fully functional)
- ✅ ESLint code quality
- ✅ App Router (modern Next.js)
- ✅ Hot reload/fast refresh
- ✅ Shared storage compatibility
- ✅ Android ARM64 optimized

## Android-Specific Solutions
1. **`--no-bin-links`** - Prevents symlink permission errors
2. **`--ignore-scripts`** - Skips problematic postinstall scripts
3. **Tailwind v3** - Avoids native binary dependencies of v4
4. **No Turbopack** - Not Android compatible yet
5. **Full executable paths** - Required when bin-links disabled

## Command Reference

### Development Commands
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Package Management
```bash
# Always use --no-bin-links for new packages
npm install package-name --no-bin-links
npm uninstall package-name
npm update
```

### Alternative Commands (if npm scripts fail)
```bash
node node_modules/next/dist/bin/next dev
node node_modules/next/dist/bin/next build
node node_modules/next/dist/bin/next start
```

## Troubleshooting

### Permission Errors
```bash
chmod +x node_modules/.bin/*
```

### Server Won't Start
```bash
# Check if scripts are correct in package.json
cat package.json | grep -A 5 '"scripts"'

# Use direct node command
node node_modules/next/dist/bin/next dev
```

### Tailwind Not Working
```bash
# Verify Tailwind is installed
npm list tailwindcss

# Check config files exist
ls -la tailwind.config.js postcss.config.js

# Verify globals.css has Tailwind directives
cat app/globals.css
```

### Port Already in Use
```bash
# Use different port
node node_modules/next/dist/bin/next dev -p 3001
```

## Notes for Code Editors
- Project files are in shared storage: `/storage/emulated/0/codes/your-project/`
- All major code editors can access this location
- VS Code, Sublime Text, etc. will work normally
- File watching and auto-save should work

## Performance Tips for Android
- Close other apps to free RAM during builds
- Use WiFi for faster package downloads  
- Consider using `npm ci` instead of `npm install` for faster installs
- Monitor device temperature during long development sessions

---

**🎉 This setup is battle-tested and production-ready for Android development!**

Save this README in your project for future reference.