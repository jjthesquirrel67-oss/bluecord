BLUECORD FOR WINDOWS

This package wraps the included Bluecord web app in an Electron desktop window and builds a Windows x64 installer (.exe).

Automatic update support is included. Before building, follow every step in AUTO-UPDATE-SETUP.txt and replace the GitHub owner/repository placeholders in package.json.

TO BUILD THE EXE ON WINDOWS
1. Extract this entire ZIP to a folder on your Windows PC.
2. Install Node.js LTS from https://nodejs.org/ if it is not already installed.
3. Configure the GitHub owner/repository in package.json as explained in AUTO-UPDATE-SETUP.txt.
4. Double-click build-windows.bat.
5. When it finishes, open the dist folder and run the Bluecord Setup .exe.

IMPORTANT: Existing Bluecord installations made before this updater-enabled build must install this build one time. Future releases can then update automatically.
