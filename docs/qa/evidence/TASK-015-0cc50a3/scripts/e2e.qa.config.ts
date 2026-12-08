import {defineConfig} from '@playwright/test'
import original from './playwright.config'
export default defineConfig({...original,use:{...original.use,baseURL:'http://127.0.0.1:4193/pokefile/'},webServer:{command:'npm run build -- --configLoader runner && node ../preview.mjs',url:'http://127.0.0.1:4193/pokefile/',reuseExistingServer:false,timeout:120000}})
