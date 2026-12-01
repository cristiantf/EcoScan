// Permite incluir el modelo de IA (.tflite) dentro de la app con require().
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('tflite');

// El servidor (carpeta server/ de ESTE proyecto) tiene sus propias dependencias:
// Metro no debe empaquetarlo. Se usa la ruta absoluta para no bloquear otras
// carpetas llamadas "server" dentro de node_modules.
const carpetaServidor = path.resolve(__dirname, 'server').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
config.resolver.blockList = [new RegExp(`^${carpetaServidor}[\\\\/].*`)];

module.exports = config;
