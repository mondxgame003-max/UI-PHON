// เซิร์ฟเวอร์รับรูปแบบง่าย: node upload_server.js   (ไม่ต้องลงแพ็กเกจเพิ่ม)
// แก้ PUBLIC ให้เป็น URL ที่ผู้เล่นทุกคนเข้าถึงได้ แล้วตั้ง PHONE_CFG.upload.url = PUBLIC + '/upload'
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=3000,PUBLIC='http://YOUR_IP:3000',DIR=path.join(__dirname,'uploads');
fs.mkdirSync(DIR,{recursive:true});
http.createServer((q,s)=>{
  s.setHeader('Access-Control-Allow-Origin','*');s.setHeader('Access-Control-Allow-Headers','Content-Type');
  if(q.method==='OPTIONS'){s.end();return}
  if(q.method==='POST'&&q.url==='/upload'){
    const b=[];let n=0;
    q.on('data',c=>{n+=c.length;if(n>8e6)q.destroy();else b.push(c)});
    q.on('end',()=>{try{
      const m=/^data:image\/jpeg;base64,(.+)$/.exec(JSON.parse(Buffer.concat(b)).image);if(!m)throw 0;
      const id=crypto.randomBytes(8).toString('hex')+'.jpg';
      fs.writeFileSync(path.join(DIR,id),Buffer.from(m[1],'base64'));
      s.setHeader('Content-Type','application/json');s.end(JSON.stringify({url:PUBLIC+'/u/'+id}));
    }catch(e){s.statusCode=400;s.end('{}')}});
    return;
  }
  if(q.method==='GET'&&q.url.startsWith('/u/')){
    fs.readFile(path.join(DIR,path.basename(q.url)),(e,d)=>{
      if(e){s.statusCode=404;s.end();return}
      s.setHeader('Content-Type','image/jpeg');s.setHeader('Cache-Control','public,max-age=31536000');s.end(d);
    });
    return;
  }
  s.statusCode=404;s.end();
}).listen(PORT,()=>console.log('upload server on :'+PORT));
