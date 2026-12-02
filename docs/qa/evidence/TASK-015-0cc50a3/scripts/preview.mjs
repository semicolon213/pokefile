import {preview} from './source/node_modules/vite/dist/node/index.js'
await preview({root:process.cwd(),configFile:false,base:'/pokefile/',preview:{host:'127.0.0.1',port:4193,strictPort:true}})
console.log('QA preview http://127.0.0.1:4193/pokefile/')
