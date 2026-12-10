import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages では https://<ユーザー名>.github.io/<リポジトリ名>/ で公開されるため、
// base をリポジトリ名に合わせる。リポジトリ名を変えたらここも変更する。
export default defineConfig({
  base: '/program1/',
  plugins: [react()],
});
