// forge.config.js   ← must be this name, in root folder
module.exports = {
  packagerConfig: {
    asar: true,                    // smaller build + basic code protection
  },
  makers: [
    {
      name: '@electron-forge/maker-zip',   // simple .zip distributable
      platforms: ['win32'],                // explicitly for Windows
    },
    // Uncomment this block later if you want .exe installer instead / in addition
    // {
    //   name: '@electron-forge/maker-squirrel',
    //   platforms: ['win32'],
    //   config: {
    //     name: "MyAppNameHere",           // ← CHANGE THIS: no spaces, only letters/numbers/_
    //     setupExe: "MyApp Setup.exe",
    //     authors: "samir",
    //   }
    // },
  ],
  plugins: [
    // almost always needed — keep or add this
    [
      '@electron-forge/plugin-auto-unpack-natives',
      {},
    ],
    // if you have vite / webpack plugin already — keep it too
  ],
};