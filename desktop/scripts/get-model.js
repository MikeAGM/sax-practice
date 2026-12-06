// Downloads the Whisper base.en model (quantized, about 80 MB) once, into app/models.
const fs = require('fs'), path = require('path');
const base = 'https://huggingface.co/Xenova/whisper-base.en/resolve/main/';
const out = path.join(__dirname, '..', 'app', 'models', 'whisper-base.en');
const files = ['config.json', 'generation_config.json', 'preprocessor_config.json', 'tokenizer.json', 'tokenizer_config.json',
  'onnx/encoder_model_quantized.onnx', 'onnx/decoder_model_merged_quantized.onnx'];
(async () => {
  for (const f of files) {
    const dest = path.join(out, f);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 0) continue;
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    process.stdout.write('Downloading ' + f + ' ... ');
    const res = await fetch(base + f);
    if (!res.ok) throw new Error(f + ': HTTP ' + res.status);
    fs.writeFileSync(dest + '.part', Buffer.from(await res.arrayBuffer()));
    fs.renameSync(dest + '.part', dest);
    console.log((fs.statSync(dest).size / 1e6).toFixed(1) + ' MB');
  }
  console.log('Whisper model ready in app/models/whisper-base.en');
})().catch(e => { console.error(e.message); process.exit(1); });
