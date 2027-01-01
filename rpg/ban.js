// index.html の読みこみに、中身から作った版の印(?v=)を付け直す。js を直したら: node rpg/ban.js
const fs = require('fs'), path = require('path'), f = path.join(__dirname, 'index.html'), md5 = p => require('crypto').createHash('md5').update(fs.readFileSync(path.join(__dirname, p))).digest('hex').slice(0, 8);
fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/(<script src=")([^"?]+)(\?v=\w+)?"/g, (_, a, p) => `${a}${p}?v=${md5(p)}"`));
