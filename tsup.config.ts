import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'actions/index': 'src/actions/index.ts',
    'analysis/index': 'src/analysis/index.ts',
    'app/index': 'src/app/index.ts',
    'audio/index': 'src/audio/index.ts',
    'dialog/index': 'src/dialog/index.ts',
    'display/index': 'src/display/index.ts',
    'form/index': 'src/form/index.ts',
    'graphics/index': 'src/graphics/index.ts',
    'hooks/index': 'src/hooks/index.ts',
    'i18n/index': 'src/i18n/index.ts',
    'layout/index': 'src/layout/index.ts',
    'location/index': 'src/location/index.ts',
    'navigation/index': 'src/navigation/index.ts',
    'storage/index': 'src/storage/index.ts',
    'utils/index': 'src/utils/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  splitting: false,
  external: ['react', 'react-dom', 'react-router-dom', 'three'],
});
