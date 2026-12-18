// vite.config.ts
import { defineConfig } from "file:///D:/swastik/studio/Digital_clerk_B2C_Frontend/node_modules/vite/dist/node/index.js";
import tailwindcss from "file:///D:/swastik/studio/Digital_clerk_B2C_Frontend/node_modules/tailwindcss/lib/index.js";
import tsconfigPaths from "file:///D:/swastik/studio/Digital_clerk_B2C_Frontend/node_modules/vite-tsconfig-paths/dist/index.mjs";
import react from "file:///D:/swastik/studio/Digital_clerk_B2C_Frontend/node_modules/@vitejs/plugin-react/dist/index.mjs";
import svgr from "file:///D:/swastik/studio/Digital_clerk_B2C_Frontend/node_modules/vite-plugin-svgr/dist/index.js";
import { viteStaticCopy } from "file:///D:/swastik/studio/Digital_clerk_B2C_Frontend/node_modules/vite-plugin-static-copy/dist/index.js";
var vite_config_default = defineConfig({
  css: {
    postcss: {
      plugins: [tailwindcss()]
    }
  },
  plugins: [
    tsconfigPaths(),
    react(),
    svgr(),
    viteStaticCopy({
      targets: [
        {
          src: "src/assets/images/*",
          dest: "src/assets/images"
        }
      ]
    })
  ],
  define: {
    "process.env": {}
  },
  optimizeDeps: {
    exclude: ["js-big-decimal"]
  },
  assetsInclude: ["**/*.png", "**/*.jpg", "**/*.jpeg", "**/*.svg"]
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJEOlxcXFxzd2FzdGlrXFxcXHN0dWRpb1xcXFxEaWdpdGFsX2NsZXJrX0IyQ19Gcm9udGVuZFwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRDpcXFxcc3dhc3Rpa1xcXFxzdHVkaW9cXFxcRGlnaXRhbF9jbGVya19CMkNfRnJvbnRlbmRcXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0Q6L3N3YXN0aWsvc3R1ZGlvL0RpZ2l0YWxfY2xlcmtfQjJDX0Zyb250ZW5kL3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSAndml0ZSc7XHJcbmltcG9ydCB0YWlsd2luZGNzcyBmcm9tICd0YWlsd2luZGNzcyc7XHJcbmltcG9ydCB0c2NvbmZpZ1BhdGhzIGZyb20gJ3ZpdGUtdHNjb25maWctcGF0aHMnO1xyXG5pbXBvcnQgcmVhY3QgZnJvbSAnQHZpdGVqcy9wbHVnaW4tcmVhY3QnO1xyXG5pbXBvcnQgc3ZnciBmcm9tICd2aXRlLXBsdWdpbi1zdmdyJztcclxuaW1wb3J0IHsgdml0ZVN0YXRpY0NvcHkgfSBmcm9tICd2aXRlLXBsdWdpbi1zdGF0aWMtY29weSc7XHJcblxyXG5cclxuLy8gaHR0cHM6Ly92aXRlanMuZGV2L2NvbmZpZy9cclxuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKHtcclxuICBjc3M6IHtcclxuICAgIHBvc3Rjc3M6IHtcclxuICAgICAgcGx1Z2luczogW3RhaWx3aW5kY3NzKCldLFxyXG4gICAgfSxcclxuICB9LFxyXG4gIHBsdWdpbnM6IFt0c2NvbmZpZ1BhdGhzKCksIHJlYWN0KCksc3ZncigpLFxyXG4gICAgdml0ZVN0YXRpY0NvcHkoe1xyXG4gICAgICB0YXJnZXRzOiBbXHJcbiAgICAgICAge1xyXG4gICAgICAgICAgc3JjOiAnc3JjL2Fzc2V0cy9pbWFnZXMvKicsXHJcbiAgICAgICAgICBkZXN0OiAnc3JjL2Fzc2V0cy9pbWFnZXMnXHJcbiAgICAgICAgfVxyXG4gICAgICBdXHJcbiAgICB9KVxyXG4gIF0sXHJcbiAgZGVmaW5lOiB7XHJcbiAgICAncHJvY2Vzcy5lbnYnOiB7fSxcclxuICB9LFxyXG4gIG9wdGltaXplRGVwczoge1xyXG4gICAgZXhjbHVkZTogWydqcy1iaWctZGVjaW1hbCddLFxyXG5cclxuICB9LFxyXG4gIGFzc2V0c0luY2x1ZGU6IFsnKiovKi5wbmcnLCAnKiovKi5qcGcnLCAnKiovKi5qcGVnJywgJyoqLyouc3ZnJ10sXHJcblxyXG59KTtcclxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUE4VCxTQUFTLG9CQUFvQjtBQUMzVixPQUFPLGlCQUFpQjtBQUN4QixPQUFPLG1CQUFtQjtBQUMxQixPQUFPLFdBQVc7QUFDbEIsT0FBTyxVQUFVO0FBQ2pCLFNBQVMsc0JBQXNCO0FBSS9CLElBQU8sc0JBQVEsYUFBYTtBQUFBLEVBQzFCLEtBQUs7QUFBQSxJQUNILFNBQVM7QUFBQSxNQUNQLFNBQVMsQ0FBQyxZQUFZLENBQUM7QUFBQSxJQUN6QjtBQUFBLEVBQ0Y7QUFBQSxFQUNBLFNBQVM7QUFBQSxJQUFDLGNBQWM7QUFBQSxJQUFHLE1BQU07QUFBQSxJQUFFLEtBQUs7QUFBQSxJQUN0QyxlQUFlO0FBQUEsTUFDYixTQUFTO0FBQUEsUUFDUDtBQUFBLFVBQ0UsS0FBSztBQUFBLFVBQ0wsTUFBTTtBQUFBLFFBQ1I7QUFBQSxNQUNGO0FBQUEsSUFDRixDQUFDO0FBQUEsRUFDSDtBQUFBLEVBQ0EsUUFBUTtBQUFBLElBQ04sZUFBZSxDQUFDO0FBQUEsRUFDbEI7QUFBQSxFQUNBLGNBQWM7QUFBQSxJQUNaLFNBQVMsQ0FBQyxnQkFBZ0I7QUFBQSxFQUU1QjtBQUFBLEVBQ0EsZUFBZSxDQUFDLFlBQVksWUFBWSxhQUFhLFVBQVU7QUFFakUsQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K
