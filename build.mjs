// Bundles src/ into one self-contained index.html
import {build} from 'esbuild';
import {readFileSync,writeFileSync} from 'node:fs';
const out=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',write:false,logLevel:'warning'});
const js=out.outputFiles[0].text.replaceAll('</script','<\\/script');
writeFileSync('index.html',readFileSync('src/shell.html','utf8').trimEnd()+'<script>'+js+'</script></body></html>\n');
console.log('index.html',(js.length/1024).toFixed(0),'kB');
