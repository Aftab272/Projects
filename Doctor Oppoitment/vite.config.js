// vite.config.js
export default {
  root: '.',
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: 'index.html',
        appointment: 'appointment.html'
      }
    }
  },
  server: {
    port: 3000
  }
}