import {defineConfig} from 'vite';
import {writeFileSync} from 'fs';
import {viteSingleFile} from 'vite-plugin-singlefile';
// ใช้ตอนพัฒนาเท่านั้น: บันทึกรูปอาหารที่ถ่ายจากในเกมลง src/photos
const photo={name:'photo',apply:'serve',configureServer(s){s.middlewares.use('/__photo',(q,r)=>{const id=(q.url||'').replace(/[^a-z]/g,'');const b=[];q.on('data',c=>b.push(c));q.on('end',()=>{if(id)writeFileSync(`src/photos/${id}.jpg`,Buffer.concat(b));r.end('ok')})})}};
export default defineConfig({base:'./',plugins:[photo,viteSingleFile()],server:{port:5199},build:{assetsInlineLimit:1e8,chunkSizeWarningLimit:2e4}});
