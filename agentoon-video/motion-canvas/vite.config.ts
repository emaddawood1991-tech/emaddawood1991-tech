import {defineConfig} from 'vite';
import mcImport from '@motion-canvas/vite-plugin';
const motionCanvas: any = (mcImport as any).default ?? mcImport;
export default defineConfig({plugins: [motionCanvas()]});
