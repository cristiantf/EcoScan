// IA en el celular: clasifica la foto con MobileNet (TensorFlow Lite) sin internet.
// Requiere el APK (development o preview build): en Expo Go el módulo nativo no existe
// y la app simplemente funciona sin sugerencias.
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { decode } from 'jpeg-js';
import type { TensorflowModel } from 'react-native-fast-tflite';
import { ETIQUETAS_IA } from '@/data/etiquetas-ia';
import { base64ABytes, interpretarSalida, type Sugerencia } from './interpretar-ia';

export type { Sugerencia };

const LADO = 224; // tamaño de entrada de MobileNet: 224 x 224 x 3 (RGB)

let promesaModelo: Promise<TensorflowModel | null> | null = null;

function cargarModelo() {
  promesaModelo ??= (async () => {
    try {
      // require() dentro de la función: si el módulo nativo no existe (Expo Go),
      // el error se captura aquí en lugar de romper toda la app al importarlo.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { loadTensorflowModel } = require('react-native-fast-tflite') as typeof import('react-native-fast-tflite');
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      return await loadTensorflowModel(require('../../assets/modelo/mobilenet_v1_quant.tflite'), []);
    } catch (error) {
      console.log('IA no disponible (¿estás en Expo Go?):', error);
      return null;
    }
  })();
  return promesaModelo;
}

/** true si el modelo se pudo cargar (APK), false en Expo Go. */
export async function iaDisponible() {
  return (await cargarModelo()) !== null;
}

/** Recorta la foto al centro, la reduce a 224x224 y devuelve sus píxeles RGB. */
async function pixelesRGB(uri: string): Promise<Uint8Array> {
  const original = await ImageManipulator.manipulate(uri).renderAsync();
  const lado = Math.min(original.width, original.height);
  const contexto = ImageManipulator.manipulate(original)
    .crop({
      originX: Math.floor((original.width - lado) / 2),
      originY: Math.floor((original.height - lado) / 2),
      width: lado,
      height: lado,
    })
    .resize({ width: LADO, height: LADO });
  const reducida = await contexto.renderAsync();
  const { base64 } = await reducida.saveAsync({ format: SaveFormat.JPEG, base64: true, compress: 0.95 });
  if (!base64) throw new Error('No se obtuvo la imagen en base64');
  const imagen = decode(base64ABytes(base64), { useTArray: true, formatAsRGBA: false });
  if (imagen.width !== LADO || imagen.height !== LADO || imagen.data.length !== LADO * LADO * 3) {
    throw new Error(`Imagen inesperada: ${imagen.width}x${imagen.height}`);
  }
  return imagen.data;
}

/** Sugiere el tipo de residuo de la foto, o null si la IA no está disponible o no está segura. */
export async function clasificarFoto(uri: string): Promise<Sugerencia | null> {
  const modelo = await cargarModelo();
  if (!modelo) return null;

  const rgb = await pixelesRGB(uri);

  // El modelo incluido es cuantizado (uint8). Si cambias a un modelo float32
  // (p. ej. exportado de Teachable Machine), se normaliza a [-1, 1].
  const entrada =
    modelo.inputs[0]?.dataType === 'float32'
      ? Float32Array.from(rgb, (v) => v / 127.5 - 1).buffer
      : rgb.slice().buffer;

  const [salida] = await modelo.run([entrada as ArrayBuffer]);
  const probabilidades =
    modelo.outputs[0]?.dataType === 'float32'
      ? new Float32Array(salida)
      : Array.from(new Uint8Array(salida), (v) => v / 255);

  return interpretarSalida(probabilidades, ETIQUETAS_IA);
}
