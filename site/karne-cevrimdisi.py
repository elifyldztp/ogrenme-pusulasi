# Karne çantası etiket uygulamasının internetsiz tek dosya sürümünü üretir
import base64,re,sys
D=sys.argv[1]
s=open(D+'/index.html',encoding='utf8').read()
b64=lambda f:base64.b64encode(open(D+'/'+f,'rb').read()).decode()
for f in ['balon.jpg','penguen.jpg']:
    s=s.replace("'"+f+"'","'data:image/jpeg;base64,"+b64(f)+"'")
for f in re.findall(r'url\((yazi/[^)]+\.woff2)\)',s):
    s=s.replace('url('+f+')','url(data:font/woff2;base64,'+b64(f)+')')
s=s.replace('<script src="jspdf.min.js"></script>','<script>'+open(D+'/jspdf.min.js',encoding='utf8').read().replace('</script','<\\/script')+'</script>')
# hazır PDF bağlantıları siteye gitsin, çevrimdışı indirme düğmesi gizlensin
s=re.sub(r'href="([A-Za-z_\-0-9]+\.pdf)" download','href="https://ogrenmepusulasi.com/etkinlik/karne-cantasi/\\1" target="_blank"',s)
s=re.sub(r'<a class="btn cevrim".*?</p>\n','',s,flags=re.S)
s=s.replace('<a class="geri" href="/">','<a class="geri" href="https://ogrenmepusulasi.com/" target="_blank">')
assert 'src="jspdf.min.js"' not in s
assert "'balon.jpg'" not in s and 'url(yazi/' not in s
open(D+'/Karne_Cantasi_Etiket_Internetsiz.html','w',encoding='utf8').write(s)
print(len(s))
