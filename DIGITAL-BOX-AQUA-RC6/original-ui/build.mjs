import {cp, mkdtemp, readFile, rm, writeFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
import {build} from 'vite';
import pluginReact from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {entries,copyright} from './offers-adapter.mjs';

const root=fileURLToPath(new URL('.',import.meta.url));
const stage=await mkdtemp(join(root,'.compile-'));
const out=resolve(process.argv[2]||join(root,'generated'));
const text=(file)=>readFile(file,'utf8');
function replaceOne(s,a,b) {
  if(s.split(a).length!==2)throw Error('Unexpected source near '+a.slice(0,90));
  return s.replace(a,b);
}
async function adapt(path, map){
  const f=join(stage,path);
  await writeFile(f,map(await text(f)));
}
try {
  await cp(join(root,'src'),join(stage,'src'),{recursive:true});
  await cp(join(root,'index.html'),join(stage,'index.html'));
  // Keep the original source byte-for-byte. Adapt only commerce data in the temporary build copy.
  const catalog=JSON.parse(await text(join(root,'../public/catalog.json')));
  await adapt('src/data/catalog.ts', s=>{
    s=replaceOne(s,'export interface DigitalProduct {','export interface DigitalProduct {\n  driveFileKey?: string;');
    s=replaceOne(s,'export const DIGITAL_PRODUCTS: DigitalProduct[]','const ORIGINAL_PRODUCTS: DigitalProduct[]');
    s=replaceOne(s,'export const DIGITAL_SERVICES: DigitalService[]','const ORIGINAL_SERVICES: DigitalService[]');
    // Search labels and all order messages read these same approved values.
    return s+'\nexport const DIGITAL_PRODUCTS: DigitalProduct[] = [\n'+entries(catalog)+
      '\n];\nexport const DIGITAL_SERVICES = ORIGINAL_SERVICES.map(s=>({...s,startingPriceLabel:"عرض سعر يدوي",startingPriceValue:0,currency:"SAR"}));'+
      '\nexport const FLAGSHIP_SAMPLE: DigitalProduct = {...DIGITAL_PRODUCTS[0],title:"عينة مجانية من دليل التجارة الرقمية",hasFreeSample:true,sampleChapters:ORIGINAL_PRODUCTS.find(p=>p.sampleChapters?.length)?.sampleChapters};\n';
  });
  await adapt('src/App.tsx',s=>{
    s=replaceOne(s,'  DIGITAL_PRODUCTS,','  DIGITAL_PRODUCTS,\n  FLAGSHIP_SAMPLE,');
    s=replaceOne(s,'if (flagshipProduct) setSampleProduct(flagshipProduct);','if (flagshipProduct) setSampleProduct(FLAGSHIP_SAMPLE);');
    return replaceOne(s,"setOrderSelection({ type: 'product', id: product.id });","setOrderSelection({ type: 'product', id: product.id === 'focus' ? 'complete' : product.id });");
  });
  await adapt('src/components/QuickOrderModal.tsx',s=>
    replaceOne(s,'DIGITAL_PRODUCTS.map((p) => (','DIGITAL_PRODUCTS.filter((p) => p.id !== "focus").map((p) => ('));
  await adapt('src/components/Footer.tsx',s=>{
    s=replaceOne(s,'  const currentYear = new Date().getFullYear();\n','');
    s=replaceOne(s,'© {currentYear} {STORE_CONFIG.brandArabic}. جميع الحقوق محفوظة.',copyright);
    return replaceOne(s,'التحصيل والتنسيق عبر واتساب · تواصل بديل:', 'الدفع الإلكتروني مقفّل · تأكيد الطلب يدويًا عبر واتساب · تواصل بديل:');
  });
  process.chdir(stage);
  await build({configFile:false,root:stage,publicDir:false,plugins:[pluginReact(),tailwindcss()],resolve:{alias:{'@':stage},dedupe:['react','react-dom','lucide-react']},
    build:{outDir:out,emptyOutDir:true,sourcemap:false,rollupOptions:{output:{entryFileNames:'assets/original-store.js',chunkFileNames:'assets/original-[hash].js',assetFileNames:'assets/original-store[extname]'}}}});
  // Add install metadata without altering the archived storefront source.
  const index=join(out,'index.html');
  const installHead=[
    '    <meta name="theme-color" content="#0B0B0D" />',
    '    <link rel="manifest" href="/manifest.webmanifest" />',
    '    <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />',
    '    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />',
    '    <script src="/pwa-register.js" defer></script>',
  ].join('\n');
  await writeFile(index,replaceOne(await text(index),'  </head>',installHead+'\n  </head>'));
} finally {process.chdir(root);await rm(stage,{recursive:true,force:true});}
