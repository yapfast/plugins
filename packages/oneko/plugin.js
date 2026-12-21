(()=>{var Ks=Object.create;var{getPrototypeOf:Vs,defineProperty:yi,getOwnPropertyNames:Gs}=Object;var ki=Object.prototype.hasOwnProperty;function Ys(t){return this[t]}var Js,qs,Qs=(t,n,e)=>{var i=t!=null&&typeof t==="object";if(i){var r=n?Js??=new WeakMap:qs??=new WeakMap,s=r.get(t);if(s)return s}e=t!=null?Ks(Vs(t)):{};let l=n||!t||!t.__esModule||!ki.call(t,"default")?yi(e,"default",{value:t,enumerable:!0}):e;if(t&&typeof t==="object"||typeof t==="function"){for(let a of Gs(t))if(!ki.call(l,a))yi(l,a,{get:Ys.bind(t,a),enumerable:!0})}if(i)r.set(t,l);return l};var to=(t,n)=>()=>(n||t((n={exports:{}}).exports,n),n.exports);var ps=to(function(ei){function sc(t,n,e,s){var r=0,s=s===void 0?{}:s,l=s.loop===void 0?null:s.loop,a=s.palette===void 0?null:s.palette;if(n<=0||e<=0||n>65535||e>65535)throw Error("Width/Height invalid.");function f(m){var g=m.length;if(g<2||g>256||g&g-1)throw Error("Invalid code/color length, must be power of 2 and 2 .. 256.");return g}t[r++]=71,t[r++]=73,t[r++]=70,t[r++]=56,t[r++]=57,t[r++]=97;var o=0,c=0;if(a!==null){var d=f(a);while(d>>=1)++o;if(d=1<<o,--o,s.background!==void 0){if(c=s.background,c>=d)throw Error("Background index out of range.");if(c===0)throw Error("Background index explicitly passed as 0.")}}if(t[r++]=n&255,t[r++]=n>>8&255,t[r++]=e&255,t[r++]=e>>8&255,t[r++]=(a!==null?128:0)|o,t[r++]=c,t[r++]=0,a!==null)for(var h=0,u=a.length;h<u;++h){var p=a[h];t[r++]=p>>16&255,t[r++]=p>>8&255,t[r++]=p&255}if(l!==null){if(l<0||l>65535)throw Error("Loop count invalid.");t[r++]=33,t[r++]=255,t[r++]=11,t[r++]=78,t[r++]=69,t[r++]=84,t[r++]=83,t[r++]=67,t[r++]=65,t[r++]=80,t[r++]=69,t[r++]=50,t[r++]=46,t[r++]=48,t[r++]=3,t[r++]=1,t[r++]=l&255,t[r++]=l>>8&255,t[r++]=0}var b=!1;this.addFrame=function(m,g,k,w,_,y){if(b===!0)--r,b=!1;if(y=y===void 0?{}:y,m<0||g<0||m>65535||g>65535)throw Error("x/y invalid.");if(k<=0||w<=0||k>65535||w>65535)throw Error("Width/Height invalid.");if(_.length<k*w)throw Error("Not enough pixels for the frame size.");var E=!0,x=y.palette;if(x===void 0||x===null)E=!1,x=a;if(x===void 0||x===null)throw Error("Must supply either a local or global palette.");var S=f(x),A=0;while(S>>=1)++A;S=1<<A;var v=y.delay===void 0?0:y.delay,T=y.disposal===void 0?0:y.disposal;if(T<0||T>3)throw Error("Disposal out of range.");var z=!1,Y=0;if(y.transparent!==void 0&&y.transparent!==null){if(z=!0,Y=y.transparent,Y<0||Y>=S)throw Error("Transparent color index.")}if(T!==0||z||v!==0)t[r++]=33,t[r++]=249,t[r++]=4,t[r++]=T<<2|(z===!0?1:0),t[r++]=v&255,t[r++]=v>>8&255,t[r++]=Y,t[r++]=0;if(t[r++]=44,t[r++]=m&255,t[r++]=m>>8&255,t[r++]=g&255,t[r++]=g>>8&255,t[r++]=k&255,t[r++]=k>>8&255,t[r++]=w&255,t[r++]=w>>8&255,t[r++]=E===!0?128|A-1:0,E===!0)for(var V=0,st=x.length;V<st;++V){var G=x[V];t[r++]=G>>16&255,t[r++]=G>>8&255,t[r++]=G&255}return r=oc(t,r,A<2?2:A,_),r},this.end=function(){if(b===!1)t[r++]=59,b=!0;return r},this.getOutputBuffer=function(){return t},this.setOutputBuffer=function(m){t=m},this.getOutputBufferPosition=function(){return r},this.setOutputBufferPosition=function(m){r=m}}function oc(t,n,e,i){t[n++]=e;var r=n++,s=1<<e,l=s-1,a=s+1,f=a+1,o=e+1,c=0,d=0;function h(y){while(c>=y)if(t[n++]=d&255,d>>=8,c-=8,n===r+256)t[r]=255,r=n++}function u(y){d|=y<<c,c+=o,h(8)}var p=i[0]&l,b={};u(s);for(var m=1,g=i.length;m<g;++m){var k=i[m]&l,w=p<<8|k,_=b[w];if(_===void 0){d|=p<<c,c+=o;while(c>=8)if(t[n++]=d&255,d>>=8,c-=8,n===r+256)t[r]=255,r=n++;if(f===4096)u(s),f=a+1,o=e+1,b={};else{if(f>=1<<o)++o;b[w]=f++}p=k}else p=_}if(u(p),u(a),h(1),r+1===n)t[r]=0;else t[r]=n-r-1,t[n++]=0;return n}function ac(t){var n=0;if(t[n++]!==71||t[n++]!==73||t[n++]!==70||t[n++]!==56||(t[n++]+1&253)!==56||t[n++]!==97)throw Error("Invalid GIF 87a/89a header.");var e=t[n++]|t[n++]<<8,i=t[n++]|t[n++]<<8,r=t[n++],s=r>>7,l=r&7,a=1<<l+1,f=t[n++];t[n++];var o=null,c=null;if(s)o=n,c=a,n+=a*3;var d=!0,h=[],u=0,p=null,b=0,m=null;this.width=e,this.height=i;while(d&&n<t.length)switch(t[n++]){case 33:switch(t[n++]){case 255:if(t[n]!==11||t[n+1]==78&&t[n+2]==69&&t[n+3]==84&&t[n+4]==83&&t[n+5]==67&&t[n+6]==65&&t[n+7]==80&&t[n+8]==69&&t[n+9]==50&&t[n+10]==46&&t[n+11]==48&&t[n+12]==3&&t[n+13]==1&&t[n+16]==0)n+=14,m=t[n++]|t[n++]<<8,n++;else{n+=12;while(!0){var g=t[n++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;n+=g}}break;case 249:if(t[n++]!==4||t[n+4]!==0)throw Error("Invalid graphics extension block.");var k=t[n++];if(u=t[n++]|t[n++]<<8,p=t[n++],(k&1)===0)p=null;b=k>>2&7,n++;break;case 254:while(!0){var g=t[n++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;n+=g}break;default:throw Error("Unknown graphic control label: 0x"+t[n-1].toString(16))}break;case 44:var w=t[n++]|t[n++]<<8,_=t[n++]|t[n++]<<8,y=t[n++]|t[n++]<<8,E=t[n++]|t[n++]<<8,x=t[n++],S=x>>7,A=x>>6&1,v=x&7,T=1<<v+1,z=o,Y=c,V=!1;if(S){var V=!0;z=n,Y=T,n+=T*3}var st=n;n++;while(!0){var g=t[n++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;n+=g}h.push({x:w,y:_,width:y,height:E,has_local_palette:V,palette_offset:z,palette_size:Y,data_offset:st,data_length:n-st,transparent_index:p,interlaced:!!A,delay:u,disposal:b});break;case 59:d=!1;break;default:throw Error("Unknown gif block: 0x"+t[n-1].toString(16))}this.numFrames=function(){return h.length},this.loopCount=function(){return m},this.frameInfo=function(G){if(G<0||G>=h.length)throw Error("Frame index out of range.");return h[G]},this.decodeAndBlitFrameBGRA=function(G,ot){var C=this.frameInfo(G),ee=C.width*C.height,bt=new Uint8Array(ee);ds(t,C.data_offset,bt,ee);var{palette_offset:yt,transparent_index:kt}=C;if(kt===null)kt=256;var at=C.width,vt=e-at,Tt=at,ne=(C.y*e+C.x)*4,ln=((C.y+C.height)*e+C.x)*4,B=ne,At=vt*4;if(C.interlaced===!0)At+=e*4*7;var Et=8;for(var St=0,cn=bt.length;St<cn;++St){var lt=bt[St];if(Tt===0){if(B+=At,Tt=at,B>=ln)At=vt*4+e*4*(Et-1),B=ne+(at+vt)*(Et<<1),Et>>=1}if(lt===kt)B+=4;else{var fn=t[yt+lt*3],un=t[yt+lt*3+1],hn=t[yt+lt*3+2];ot[B++]=hn,ot[B++]=un,ot[B++]=fn,ot[B++]=255}--Tt}},this.decodeAndBlitFrameRGBA=function(G,ot){var C=this.frameInfo(G),ee=C.width*C.height,bt=new Uint8Array(ee);ds(t,C.data_offset,bt,ee);var{palette_offset:yt,transparent_index:kt}=C;if(kt===null)kt=256;var at=C.width,vt=e-at,Tt=at,ne=(C.y*e+C.x)*4,ln=((C.y+C.height)*e+C.x)*4,B=ne,At=vt*4;if(C.interlaced===!0)At+=e*4*7;var Et=8;for(var St=0,cn=bt.length;St<cn;++St){var lt=bt[St];if(Tt===0){if(B+=At,Tt=at,B>=ln)At=vt*4+e*4*(Et-1),B=ne+(at+vt)*(Et<<1),Et>>=1}if(lt===kt)B+=4;else{var fn=t[yt+lt*3],un=t[yt+lt*3+1],hn=t[yt+lt*3+2];ot[B++]=fn,ot[B++]=un,ot[B++]=hn,ot[B++]=255}--Tt}}}function ds(t,n,e,i){var r=t[n++],s=1<<r,l=s+1,a=l+1,f=r+1,o=(1<<f)-1,c=0,d=0,h=0,u=t[n++],p=new Int32Array(4096),b=null;while(!0){while(c<16){if(u===0)break;if(d|=t[n++]<<c,c+=8,u===1)u=t[n++];else--u}if(c<f)break;var m=d&o;if(d>>=f,c-=f,m===s){a=l+1,f=r+1,o=(1<<f)-1,b=null;continue}else if(m===l)break;var g=m<a?m:b,k=0,w=g;while(w>s)w=p[w]>>8,++k;var _=w,y=h+k+(g!==m?1:0);if(y>i){console.log("Warning, gif stream longer than expected.");return}e[h++]=_,h+=k;var E=h;if(g!==m)e[h++]=_;w=g;while(k--)w=p[w],e[--E]=w&255,w>>=8;if(b!==null&&a<4096){if(p[a++]=b<<8|_,a>=o+1&&f<12)++f,o=o<<1|1}b=m}if(h!==i)console.log("Warning, gif stream shorter than expected.");return e}try{ei.GifWriter=sc,ei.GifReader=ac}catch(t){}});var vi=[71,73,70,56,55,97],Ti=[71,73,70,56,57,97];var dn=(t)=>yapfast.register(t),dt=(t,...n)=>yapfast.call(t,...n),Z=(t,n)=>{let e=yapfast.post;e(t,n)},Re=(t)=>yapfast.encodeUtf8(t),pn=(t,n=!1)=>yapfast.decodeUtf8(t,n);function Ai(t,n="info"){Z("log",{level:n,message:t})}var Ei=globalThis;Ei.TextEncoder??=class{encode(t){return Re(t)}};Ei.TextDecoder??=class{encoding;constructor(t){this.encoding=t}decode(t){return this.encoding==="latin1"?Array.from(t,(n)=>String.fromCharCode(n)).join(""):pn(t,!0)}};function _n(t,n="utf8"){return new TextDecoder(n).decode(t)}var eo=new TextEncoder;function Si(t){return eo.encode(t)}var no=8192,io=(()=>{let t=new Uint8Array(4),n=new Uint32Array(t.buffer);return!((n[0]=1)&t[0])})(),gn={int8:globalThis.Int8Array,uint8:globalThis.Uint8Array,int16:globalThis.Int16Array,uint16:globalThis.Uint16Array,int32:globalThis.Int32Array,uint32:globalThis.Uint32Array,uint64:globalThis.BigUint64Array,int64:globalThis.BigInt64Array,float32:globalThis.Float32Array,float64:globalThis.Float64Array};class Rt{buffer;byteLength;byteOffset;length;offset;lastWrittenByte;littleEndian;_data;_mark;_marks;constructor(t=no,n={}){let e=!1;if(typeof t==="number")t=new ArrayBuffer(t);else e=!0,this.lastWrittenByte=t.byteLength;let i=n.offset?n.offset>>>0:0,r=t.byteLength-i,s=i;if(ArrayBuffer.isView(t)||t instanceof Rt){if(t.byteLength!==t.buffer.byteLength)s=t.byteOffset+i;t=t.buffer}if(e)this.lastWrittenByte=r;else this.lastWrittenByte=0;this.buffer=t,this.length=r,this.byteLength=r,this.byteOffset=s,this.offset=0,this.littleEndian=!0,this._data=new DataView(this.buffer,s,r),this._mark=0,this._marks=[]}available(t=1){return this.offset+t<=this.length}isLittleEndian(){return this.littleEndian}setLittleEndian(){return this.littleEndian=!0,this}isBigEndian(){return!this.littleEndian}setBigEndian(){return this.littleEndian=!1,this}skip(t=1){return this.offset+=t,this}back(t=1){return this.offset-=t,this}seek(t){return this.offset=t,this}mark(){return this._mark=this.offset,this}reset(){return this.offset=this._mark,this}pushMark(){return this._marks.push(this.offset),this}popMark(){let t=this._marks.pop();if(t===void 0)throw Error("Mark stack empty");return this.seek(t),this}rewind(){return this.offset=0,this}ensureAvailable(t=1){if(!this.available(t)){let e=(this.offset+t)*2,i=new Uint8Array(e);i.set(new Uint8Array(this.buffer)),this.buffer=i.buffer,this.length=e,this.byteLength=e,this._data=new DataView(this.buffer)}return this}readBoolean(){return this.readUint8()!==0}readInt8(){return this._data.getInt8(this.offset++)}readUint8(){return this._data.getUint8(this.offset++)}readByte(){return this.readUint8()}readBytes(t=1){return this.readArray(t,"uint8")}readArray(t,n){let e=gn[n].BYTES_PER_ELEMENT*t,i=this.byteOffset+this.offset,r=this.buffer.slice(i,i+e);if(this.littleEndian===io&&n!=="uint8"&&n!=="int8"){let l=new Uint8Array(this.buffer.slice(i,i+e));l.reverse();let a=new gn[n](l.buffer);return this.offset+=e,a.reverse(),a}let s=new gn[n](r);return this.offset+=e,s}readInt16(){let t=this._data.getInt16(this.offset,this.littleEndian);return this.offset+=2,t}readUint16(){let t=this._data.getUint16(this.offset,this.littleEndian);return this.offset+=2,t}readInt32(){let t=this._data.getInt32(this.offset,this.littleEndian);return this.offset+=4,t}readUint32(){let t=this._data.getUint32(this.offset,this.littleEndian);return this.offset+=4,t}readFloat32(){let t=this._data.getFloat32(this.offset,this.littleEndian);return this.offset+=4,t}readFloat64(){let t=this._data.getFloat64(this.offset,this.littleEndian);return this.offset+=8,t}readBigInt64(){let t=this._data.getBigInt64(this.offset,this.littleEndian);return this.offset+=8,t}readBigUint64(){let t=this._data.getBigUint64(this.offset,this.littleEndian);return this.offset+=8,t}readChar(){return String.fromCharCode(this.readInt8())}readChars(t=1){let n="";for(let e=0;e<t;e++)n+=this.readChar();return n}readUtf8(t=1){return _n(this.readBytes(t))}decodeText(t=1,n="utf8"){return _n(this.readBytes(t),n)}writeBoolean(t){return this.writeUint8(t?255:0),this}writeInt8(t){return this.ensureAvailable(1),this._data.setInt8(this.offset++,t),this._updateLastWrittenByte(),this}writeUint8(t){return this.ensureAvailable(1),this._data.setUint8(this.offset++,t),this._updateLastWrittenByte(),this}writeByte(t){return this.writeUint8(t)}writeBytes(t){this.ensureAvailable(t.length);for(let n=0;n<t.length;n++)this._data.setUint8(this.offset++,t[n]);return this._updateLastWrittenByte(),this}writeInt16(t){return this.ensureAvailable(2),this._data.setInt16(this.offset,t,this.littleEndian),this.offset+=2,this._updateLastWrittenByte(),this}writeUint16(t){return this.ensureAvailable(2),this._data.setUint16(this.offset,t,this.littleEndian),this.offset+=2,this._updateLastWrittenByte(),this}writeInt32(t){return this.ensureAvailable(4),this._data.setInt32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeUint32(t){return this.ensureAvailable(4),this._data.setUint32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeFloat32(t){return this.ensureAvailable(4),this._data.setFloat32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeFloat64(t){return this.ensureAvailable(8),this._data.setFloat64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeBigInt64(t){return this.ensureAvailable(8),this._data.setBigInt64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeBigUint64(t){return this.ensureAvailable(8),this._data.setBigUint64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeChar(t){return this.writeUint8(t.charCodeAt(0))}writeChars(t){for(let n=0;n<t.length;n++)this.writeUint8(t.charCodeAt(n));return this}writeUtf8(t){return this.writeBytes(Si(t))}toArray(){return new Uint8Array(this.buffer,this.byteOffset,this.lastWrittenByte)}getWrittenByteLength(){return this.lastWrittenByte-this.byteOffset}_updateLastWrittenByte(){if(this.offset>this.lastWrittenByte)this.lastWrittenByte=this.offset}}/*! pako 2.2.0 https://github.com/nodeca/pako @license (MIT AND Zlib) */function Wt(t){let n=t.length;while(--n>=0)t[n]=0}var ro=0,pr=1,so=2,oo=3,ao=258,$n=29,ge=256,ce=ge+1+$n,jt=30,Pn=19,_r=2*ce+1,Ot=15,mn=16,lo=7,jn=256,gr=16,mr=17,wr=18,Nn=new Uint8Array([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0]),Me=new Uint8Array([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13]),co=new Uint8Array([0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7]),xr=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),fo=512,ft=Array((ce+2)*2);Wt(ft);var oe=Array(jt*2);Wt(oe);var fe=Array(fo);Wt(fe);var ue=Array(ao-oo+1);Wt(ue);var Hn=Array($n);Wt(Hn);var Be=Array(jt);Wt(Be);function wn(t,n,e,i,r){this.static_tree=t,this.extra_bits=n,this.extra_base=e,this.elems=i,this.max_length=r,this.has_stree=t&&t.length}var br,yr,kr;function xn(t,n){this.dyn_tree=t,this.max_code=0,this.stat_desc=n}var vr=(t)=>t<256?fe[t]:fe[256+(t>>>7)],he=(t,n)=>{t.pending_buf[t.pending++]=n&255,t.pending_buf[t.pending++]=n>>>8&255},F=(t,n,e)=>{if(t.bi_valid>mn-e)t.bi_buf|=n<<t.bi_valid&65535,he(t,t.bi_buf),t.bi_buf=n>>mn-t.bi_valid,t.bi_valid+=e-mn;else t.bi_buf|=n<<t.bi_valid&65535,t.bi_valid+=e},Q=(t,n,e)=>{F(t,e[n*2],e[n*2+1])},Tr=(t,n)=>{let e=0;do e|=t&1,t>>>=1,e<<=1;while(--n>0);return e>>>1},uo=(t)=>{if(t.bi_valid===16)he(t,t.bi_buf),t.bi_buf=0,t.bi_valid=0;else if(t.bi_valid>=8)t.pending_buf[t.pending++]=t.bi_buf&255,t.bi_buf>>=8,t.bi_valid-=8},ho=(t,n)=>{let{dyn_tree:e,max_code:i}=n,r=n.stat_desc.static_tree,s=n.stat_desc.has_stree,l=n.stat_desc.extra_bits,a=n.stat_desc.extra_base,f=n.stat_desc.max_length,o,c,d,h,u,p,b=0;for(h=0;h<=Ot;h++)t.bl_count[h]=0;e[t.heap[t.heap_max]*2+1]=0;for(o=t.heap_max+1;o<_r;o++){if(c=t.heap[o],h=e[e[c*2+1]*2+1]+1,h>f)h=f,b++;if(e[c*2+1]=h,c>i)continue;if(t.bl_count[h]++,u=0,c>=a)u=l[c-a];if(p=e[c*2],t.opt_len+=p*(h+u),s)t.static_len+=p*(r[c*2+1]+u)}if(b===0)return;do{h=f-1;while(t.bl_count[h]===0)h--;t.bl_count[h]--,t.bl_count[h+1]+=2,t.bl_count[f]--,b-=2}while(b>0);for(h=f;h!==0;h--){c=t.bl_count[h];while(c!==0){if(d=t.heap[--o],d>i)continue;if(e[d*2+1]!==h)t.opt_len+=(h-e[d*2+1])*e[d*2],e[d*2+1]=h;c--}}},Ar=(t,n,e)=>{let i=Array(Ot+1),r=0,s,l;for(s=1;s<=Ot;s++)r=r+e[s-1]<<1,i[s]=r;for(l=0;l<=n;l++){let a=t[l*2+1];if(a===0)continue;t[l*2]=Tr(i[a]++,a)}},po=()=>{let t,n,e,i,r,s=Array(Ot+1);e=0;for(i=0;i<$n-1;i++){Hn[i]=e;for(t=0;t<1<<Nn[i];t++)ue[e++]=i}ue[e-1]=i,r=0;for(i=0;i<16;i++){Be[i]=r;for(t=0;t<1<<Me[i];t++)fe[r++]=i}r>>=7;for(;i<jt;i++){Be[i]=r<<7;for(t=0;t<1<<Me[i]-7;t++)fe[256+r++]=i}for(n=0;n<=Ot;n++)s[n]=0;t=0;while(t<=143)ft[t*2+1]=8,t++,s[8]++;while(t<=255)ft[t*2+1]=9,t++,s[9]++;while(t<=279)ft[t*2+1]=7,t++,s[7]++;while(t<=287)ft[t*2+1]=8,t++,s[8]++;Ar(ft,ce+1,s);for(t=0;t<jt;t++)oe[t*2+1]=5,oe[t*2]=Tr(t,5);br=new wn(ft,Nn,ge+1,ce,Ot),yr=new wn(oe,Me,0,jt,Ot),kr=new wn([],co,0,Pn,lo)},Er=(t)=>{let n;for(n=0;n<ce;n++)t.dyn_ltree[n*2]=0;for(n=0;n<jt;n++)t.dyn_dtree[n*2]=0;for(n=0;n<Pn;n++)t.bl_tree[n*2]=0;t.dyn_ltree[jn*2]=1,t.opt_len=t.static_len=0,t.sym_next=t.matches=0},Sr=(t)=>{if(t.bi_valid>8)he(t,t.bi_buf);else if(t.bi_valid>0)t.pending_buf[t.pending++]=t.bi_buf;t.bi_buf=0,t.bi_valid=0},Ri=(t,n,e,i)=>{let r=n*2,s=e*2;return t[r]<t[s]||t[r]===t[s]&&i[n]<=i[e]},bn=(t,n,e)=>{let i=t.heap[e],r=e<<1;while(r<=t.heap_len){if(r<t.heap_len&&Ri(n,t.heap[r+1],t.heap[r],t.depth))r++;if(Ri(n,i,t.heap[r],t.depth))break;t.heap[e]=t.heap[r],e=r,r<<=1}t.heap[e]=i},Oi=(t,n,e)=>{let i,r,s=0,l,a;if(t.sym_next!==0)do if(i=t.pending_buf[t.sym_buf+s++]&255,i+=(t.pending_buf[t.sym_buf+s++]&255)<<8,r=t.pending_buf[t.sym_buf+s++],i===0)Q(t,r,n);else{if(l=ue[r],Q(t,l+ge+1,n),a=Nn[l],a!==0)r-=Hn[l],F(t,r,a);if(i--,l=vr(i),Q(t,l,e),a=Me[l],a!==0)i-=Be[l],F(t,i,a)}while(s<t.sym_next);Q(t,jn,n)},In=(t,n)=>{let e=n.dyn_tree,i=n.stat_desc.static_tree,r=n.stat_desc.has_stree,s=n.stat_desc.elems,l,a,f=-1,o;t.heap_len=0,t.heap_max=_r;for(l=0;l<s;l++)if(e[l*2]!==0)t.heap[++t.heap_len]=f=l,t.depth[l]=0;else e[l*2+1]=0;while(t.heap_len<2)if(o=t.heap[++t.heap_len]=f<2?++f:0,e[o*2]=1,t.depth[o]=0,t.opt_len--,r)t.static_len-=i[o*2+1];n.max_code=f;for(l=t.heap_len>>1;l>=1;l--)bn(t,e,l);o=s;do l=t.heap[1],t.heap[1]=t.heap[t.heap_len--],bn(t,e,1),a=t.heap[1],t.heap[--t.heap_max]=l,t.heap[--t.heap_max]=a,e[o*2]=e[l*2]+e[a*2],t.depth[o]=(t.depth[l]>=t.depth[a]?t.depth[l]:t.depth[a])+1,e[l*2+1]=e[a*2+1]=o,t.heap[1]=o++,bn(t,e,1);while(t.heap_len>=2);t.heap[--t.heap_max]=t.heap[1],ho(t,n),Ar(e,f,t.bl_count)},Ci=(t,n,e)=>{let i,r=-1,s,l=n[1],a=0,f=7,o=4;if(l===0)f=138,o=3;n[(e+1)*2+1]=65535;for(i=0;i<=e;i++){if(s=l,l=n[(i+1)*2+1],++a<f&&s===l)continue;else if(a<o)t.bl_tree[s*2]+=a;else if(s!==0){if(s!==r)t.bl_tree[s*2]++;t.bl_tree[gr*2]++}else if(a<=10)t.bl_tree[mr*2]++;else t.bl_tree[wr*2]++;if(a=0,r=s,l===0)f=138,o=3;else if(s===l)f=6,o=3;else f=7,o=4}},Ni=(t,n,e)=>{let i,r=-1,s,l=n[1],a=0,f=7,o=4;if(l===0)f=138,o=3;for(i=0;i<=e;i++){if(s=l,l=n[(i+1)*2+1],++a<f&&s===l)continue;else if(a<o)do Q(t,s,t.bl_tree);while(--a!==0);else if(s!==0){if(s!==r)Q(t,s,t.bl_tree),a--;Q(t,gr,t.bl_tree),F(t,a-3,2)}else if(a<=10)Q(t,mr,t.bl_tree),F(t,a-3,3);else Q(t,wr,t.bl_tree),F(t,a-11,7);if(a=0,r=s,l===0)f=138,o=3;else if(s===l)f=6,o=3;else f=7,o=4}},_o=(t)=>{let n;Ci(t,t.dyn_ltree,t.l_desc.max_code),Ci(t,t.dyn_dtree,t.d_desc.max_code),In(t,t.bl_desc);for(n=Pn-1;n>=3;n--)if(t.bl_tree[xr[n]*2+1]!==0)break;return t.opt_len+=3*(n+1)+5+5+4,n},go=(t,n,e,i)=>{let r;F(t,n-257,5),F(t,e-1,5),F(t,i-4,4);for(r=0;r<i;r++)F(t,t.bl_tree[xr[r]*2+1],3);Ni(t,t.dyn_ltree,n-1),Ni(t,t.dyn_dtree,e-1)},mo=(t)=>{let n=4093624447,e;for(e=0;e<=31;e++,n>>>=1)if(n&1&&t.dyn_ltree[e*2]!==0)return 0;if(t.dyn_ltree[18]!==0||t.dyn_ltree[20]!==0||t.dyn_ltree[26]!==0)return 1;for(e=32;e<ge;e++)if(t.dyn_ltree[e*2]!==0)return 1;return 0},Ii=!1,wo=(t)=>{if(!Ii)po(),Ii=!0;t.l_desc=new xn(t.dyn_ltree,br),t.d_desc=new xn(t.dyn_dtree,yr),t.bl_desc=new xn(t.bl_tree,kr),t.bi_buf=0,t.bi_valid=0,Er(t)},Rr=(t,n,e,i)=>{if(F(t,(ro<<1)+(i?1:0),3),Sr(t),he(t,e),he(t,~e),e)t.pending_buf.set(t.window.subarray(n,n+e),t.pending);t.pending+=e},xo=(t)=>{F(t,pr<<1,3),Q(t,jn,ft),uo(t)},bo=(t,n,e,i)=>{let r,s,l=0;if(t.level>0){if(t.strm.data_type===2)t.strm.data_type=mo(t);if(In(t,t.l_desc),In(t,t.d_desc),l=_o(t),r=t.opt_len+3+7>>>3,s=t.static_len+3+7>>>3,s<=r)r=s}else r=s=e+5;if(e+4<=r&&n!==-1)Rr(t,n,e,i);else if(t.strategy===4||s===r)F(t,(pr<<1)+(i?1:0),3),Oi(t,ft,oe);else F(t,(so<<1)+(i?1:0),3),go(t,t.l_desc.max_code+1,t.d_desc.max_code+1,l+1),Oi(t,t.dyn_ltree,t.dyn_dtree);if(Er(t),i)Sr(t)},yo=(t,n,e)=>{if(t.pending_buf[t.sym_buf+t.sym_next++]=n,t.pending_buf[t.sym_buf+t.sym_next++]=n>>8,t.pending_buf[t.sym_buf+t.sym_next++]=e,n===0)t.dyn_ltree[e*2]++;else t.matches++,n--,t.dyn_ltree[(ue[e]+ge+1)*2]++,t.dyn_dtree[vr(n)*2]++;return t.sym_next===t.sym_end},ko=wo,vo=Rr,To=bo,Ao=yo,Eo=xo,So={_tr_init:ko,_tr_stored_block:vo,_tr_flush_block:To,_tr_tally:Ao,_tr_align:Eo},Ro=(t,n,e,i)=>{let r=t&65535|0,s=t>>>16&65535|0,l=0;while(e!==0){l=e>2000?2000:e,e-=l;do r=r+n[i++]|0,s=s+r|0;while(--l);r%=65521,s%=65521}return r|s<<16|0},de=Ro,Oo=()=>{let t,n=[];for(var e=0;e<256;e++){t=e;for(var i=0;i<8;i++)t=t&1?3988292384^t>>>1:t>>>1;n[e]=t}return n},Co=new Uint32Array(Oo()),No=(t,n,e,i)=>{let r=Co,s=i+e;t^=-1;for(let l=i;l<s;l++)t=t>>>8^r[(t^n[l])&255];return t^-1},M=No,It={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"},Kt={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_MEM_ERROR:-4,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8},{_tr_init:Io,_tr_stored_block:Un,_tr_flush_block:Uo,_tr_tally:gt,_tr_align:Mo}=So,{Z_NO_FLUSH:mt,Z_PARTIAL_FLUSH:Bo,Z_FULL_FLUSH:Do,Z_FINISH:X,Z_BLOCK:Ui,Z_OK:D,Z_STREAM_END:Mi,Z_STREAM_ERROR:tt,Z_DATA_ERROR:Lo,Z_BUF_ERROR:yn,Z_DEFAULT_COMPRESSION:zo,Z_FILTERED:Fo,Z_HUFFMAN_ONLY:Oe,Z_RLE:$o,Z_FIXED:Po,Z_DEFAULT_STRATEGY:jo,Z_UNKNOWN:Ho,Z_DEFLATED:ze}=Kt,Zo=9,Xo=15,Wo=8,Ko=29,Vo=256,Mn=Vo+1+Ko,Go=30,Yo=19,Jo=2*Mn+1,qo=15,R=3,_t=258,et=_t+R+1,Qo=32,Zt=42,Zn=57,Bn=69,Dn=73,Ln=91,zn=103,Ct=113,re=666,L=1,Vt=2,Ut=3,Gt=4,ta=3,Nt=(t,n)=>(t.msg=It[n],n),Bi=(t)=>t*2-(t>4?9:0),pt=(t)=>{let n=t.length;while(--n>=0)t[n]=0},ea=(t)=>{let n,e,i,r=t.w_size;n=t.hash_size,i=n;do e=t.head[--i],t.head[i]=e>=r?e-r:0;while(--n);n=r,i=n;do e=t.prev[--i],t.prev[i]=e>=r?e-r:0;while(--n)},Xn=(t,n,e)=>(n<<t.hash_shift^e)&t.hash_mask,Mt=(t,n)=>{let e;if(t.legacy_hash)e=t.ins_h=Xn(t,t.ins_h,t.window[n+R-1]);else{let r=t.window,s=r[n]|r[n+1]<<8|r[n+2]<<16|r[n+3]<<24;e=t.ins_h=Math.imul(s,66521)+66521>>>16&t.hash_mask}let i=t.prev[n&t.w_mask]=t.head[e];return t.head[e]=n,i},j=(t)=>{let n=t.state,e=n.pending;if(e>t.avail_out)e=t.avail_out;if(e===0)return;if(t.output.set(n.pending_buf.subarray(n.pending_out,n.pending_out+e),t.next_out),t.next_out+=e,n.pending_out+=e,t.total_out+=e,t.avail_out-=e,n.pending-=e,n.pending===0)n.pending_out=0},H=(t,n)=>{Uo(t,t.block_start>=0?t.block_start:-1,t.strstart-t.block_start,n),t.block_start=t.strstart,j(t.strm)},O=(t,n)=>{t.pending_buf[t.pending++]=n},ie=(t,n)=>{t.pending_buf[t.pending++]=n>>>8&255,t.pending_buf[t.pending++]=n&255},Fn=(t,n,e,i)=>{let r=t.avail_in;if(r>i)r=i;if(r===0)return 0;if(t.avail_in-=r,n.set(t.input.subarray(t.next_in,t.next_in+r),e),t.state.wrap===1)t.adler=de(t.adler,n,r,e);else if(t.state.wrap===2)t.adler=M(t.adler,n,r,e);return t.next_in+=r,t.total_in+=r,r},Or=(t,n)=>{let{max_chain_length:e,strstart:i}=t,r,s,{prev_length:l,nice_match:a}=t,f=t.strstart>t.w_size-et?t.strstart-(t.w_size-et):0,{window:o,w_mask:c,prev:d}=t,h=t.strstart+_t,u=o[i+l-1],p=o[i+l];if(t.prev_length>=t.good_match)e>>=2;if(a>t.lookahead)a=t.lookahead;do{if(r=n,o[r+l]!==p||o[r+l-1]!==u||o[r]!==o[i]||o[++r]!==o[i+1])continue;i+=2,r++;do;while(o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&i<h);if(s=_t-(h-i),i=h-_t,s>l){if(t.match_start=n,l=s,s>=a)break;u=o[i+l-1],p=o[i+l]}}while((n=d[n&c])>f&&--e!==0);if(l<=t.lookahead)return l;return t.lookahead},Xt=(t)=>{let n=t.w_size,e,i,r;do{if(i=t.window_size-t.lookahead-t.strstart,t.strstart>=n+(n-et)){if(t.window.set(t.window.subarray(n,n+n-i),0),t.match_start-=n,t.strstart-=n,t.block_start-=n,t.insert>t.strstart)t.insert=t.strstart;ea(t),i+=n}if(t.strm.avail_in===0)break;if(e=Fn(t.strm,t.window,t.strstart+t.lookahead,i),t.lookahead+=e,!t.legacy_hash){if(t.lookahead+t.insert>R){r=t.strstart-t.insert;while(t.insert)if(Mt(t,r),r++,t.insert--,t.lookahead+t.insert<=R)break}}else if(t.lookahead+t.insert>=R){r=t.strstart-t.insert,t.ins_h=t.window[r],t.ins_h=Xn(t,t.ins_h,t.window[r+1]);while(t.insert)if(Mt(t,r),r++,t.insert--,t.lookahead+t.insert<R)break}}while(t.lookahead<et&&t.strm.avail_in!==0)},Cr=(t,n)=>{let e=t.pending_buf_size-5>t.w_size?t.w_size:t.pending_buf_size-5,i,r,s,l=0,a=t.strm.avail_in;do{if(i=65535,s=t.bi_valid+42>>3,t.strm.avail_out<s)break;if(s=t.strm.avail_out-s,r=t.strstart-t.block_start,i>r+t.strm.avail_in)i=r+t.strm.avail_in;if(i>s)i=s;if(i<e&&(i===0&&n!==X||n===mt||i!==r+t.strm.avail_in))break;if(l=n===X&&i===r+t.strm.avail_in?1:0,Un(t,0,0,l),t.pending_buf[t.pending-4]=i,t.pending_buf[t.pending-3]=i>>8,t.pending_buf[t.pending-2]=~i,t.pending_buf[t.pending-1]=~i>>8,j(t.strm),r){if(r>i)r=i;t.strm.output.set(t.window.subarray(t.block_start,t.block_start+r),t.strm.next_out),t.strm.next_out+=r,t.strm.avail_out-=r,t.strm.total_out+=r,t.block_start+=r,i-=r}if(i)Fn(t.strm,t.strm.output,t.strm.next_out,i),t.strm.next_out+=i,t.strm.avail_out-=i,t.strm.total_out+=i}while(l===0);if(a-=t.strm.avail_in,a){if(a>=t.w_size)t.matches=2,t.window.set(t.strm.input.subarray(t.strm.next_in-t.w_size,t.strm.next_in),0),t.strstart=t.w_size,t.insert=t.strstart;else{if(t.window_size-t.strstart<=a){if(t.strstart-=t.w_size,t.window.set(t.window.subarray(t.w_size,t.w_size+t.strstart),0),t.matches<2)t.matches++;if(t.insert>t.strstart)t.insert=t.strstart}t.window.set(t.strm.input.subarray(t.strm.next_in-a,t.strm.next_in),t.strstart),t.strstart+=a,t.insert+=a>t.w_size-t.insert?t.w_size-t.insert:a}t.block_start=t.strstart}if(t.high_water<t.strstart)t.high_water=t.strstart;if(l)return Gt;if(n!==mt&&n!==X&&t.strm.avail_in===0&&t.strstart===t.block_start)return Vt;if(s=t.window_size-t.strstart,t.strm.avail_in>s&&t.block_start>=t.w_size){if(t.block_start-=t.w_size,t.strstart-=t.w_size,t.window.set(t.window.subarray(t.w_size,t.w_size+t.strstart),0),t.matches<2)t.matches++;if(s+=t.w_size,t.insert>t.strstart)t.insert=t.strstart}if(s>t.strm.avail_in)s=t.strm.avail_in;if(s)Fn(t.strm,t.window,t.strstart,s),t.strstart+=s,t.insert+=s>t.w_size-t.insert?t.w_size-t.insert:s;if(t.high_water<t.strstart)t.high_water=t.strstart;if(s=t.bi_valid+42>>3,s=t.pending_buf_size-s>65535?65535:t.pending_buf_size-s,e=s>t.w_size?t.w_size:s,r=t.strstart-t.block_start,r>=e||(r||n===X)&&n!==mt&&t.strm.avail_in===0&&r<=s)i=r>s?s:r,l=n===X&&t.strm.avail_in===0&&i===r?1:0,Un(t,t.block_start,i,l),t.block_start+=i,j(t.strm);return l?Ut:L},kn=(t,n)=>{let e,i;for(;;){if(t.lookahead<et){if(Xt(t),t.lookahead<et&&n===mt)return L;if(t.lookahead===0)break}if(e=0,t.lookahead>=R)e=Mt(t,t.strstart);if(e!==0&&t.strstart-e<=t.w_size-et)t.match_length=Or(t,e);if(t.match_length>=R){if(i=gt(t,t.strstart-t.match_start,t.match_length-R),t.lookahead-=t.match_length,t.match_length<=t.max_lazy_match&&t.lookahead>=R){t.match_length--;do t.strstart++,e=Mt(t,t.strstart);while(--t.match_length!==0);t.strstart++}else if(t.strstart+=t.match_length,t.match_length=0,t.legacy_hash)t.ins_h=t.window[t.strstart],t.ins_h=Xn(t,t.ins_h,t.window[t.strstart+1])}else i=gt(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++;if(i){if(H(t,!1),t.strm.avail_out===0)return L}}if(t.insert=t.strstart<R-1?t.strstart:R-1,n===X){if(H(t,!0),t.strm.avail_out===0)return Ut;return Gt}if(t.sym_next){if(H(t,!1),t.strm.avail_out===0)return L}return Vt},$t=(t,n)=>{let e,i,r;for(;;){if(t.lookahead<et){if(Xt(t),t.lookahead<et&&n===mt)return L;if(t.lookahead===0)break}if(e=0,t.lookahead>=R)e=Mt(t,t.strstart);if(t.prev_length=t.match_length,t.prev_match=t.match_start,t.match_length=R-1,e!==0&&t.prev_length<t.max_lazy_match&&t.strstart-e<=t.w_size-et){if(t.match_length=Or(t,e),t.match_length<=5&&(t.strategy===Fo||t.match_length===R&&t.strstart-t.match_start>4096))t.match_length=R-1}if(t.prev_length>=R&&t.match_length<=t.prev_length){r=t.strstart+t.lookahead-R,i=gt(t,t.strstart-1-t.prev_match,t.prev_length-R),t.lookahead-=t.prev_length-1,t.prev_length-=2;do if(++t.strstart<=r)e=Mt(t,t.strstart);while(--t.prev_length!==0);if(t.match_available=0,t.match_length=R-1,t.strstart++,i){if(H(t,!1),t.strm.avail_out===0)return L}}else if(t.match_available){if(i=gt(t,0,t.window[t.strstart-1]),i)H(t,!1);if(t.strstart++,t.lookahead--,t.strm.avail_out===0)return L}else t.match_available=1,t.strstart++,t.lookahead--}if(t.match_available)i=gt(t,0,t.window[t.strstart-1]),t.match_available=0;if(t.insert=t.strstart<R-1?t.strstart:R-1,n===X){if(H(t,!0),t.strm.avail_out===0)return Ut;return Gt}if(t.sym_next){if(H(t,!1),t.strm.avail_out===0)return L}return Vt},na=(t,n)=>{let e,i,r,s,l=t.window;for(;;){if(t.lookahead<=_t){if(Xt(t),t.lookahead<=_t&&n===mt)return L;if(t.lookahead===0)break}if(t.match_length=0,t.lookahead>=R&&t.strstart>0){if(r=t.strstart-1,i=l[r],i===l[++r]&&i===l[++r]&&i===l[++r]){s=t.strstart+_t;do;while(i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&r<s);if(t.match_length=_t-(s-r),t.match_length>t.lookahead)t.match_length=t.lookahead}}if(t.match_length>=R)e=gt(t,1,t.match_length-R),t.lookahead-=t.match_length,t.strstart+=t.match_length,t.match_length=0;else e=gt(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++;if(e){if(H(t,!1),t.strm.avail_out===0)return L}}if(t.insert=0,n===X){if(H(t,!0),t.strm.avail_out===0)return Ut;return Gt}if(t.sym_next){if(H(t,!1),t.strm.avail_out===0)return L}return Vt},ia=(t,n)=>{let e;for(;;){if(t.lookahead===0){if(Xt(t),t.lookahead===0){if(n===mt)return L;break}}if(t.match_length=0,e=gt(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++,e){if(H(t,!1),t.strm.avail_out===0)return L}}if(t.insert=0,n===X){if(H(t,!0),t.strm.avail_out===0)return Ut;return Gt}if(t.sym_next){if(H(t,!1),t.strm.avail_out===0)return L}return Vt};function J(t,n,e,i,r){this.good_length=t,this.max_lazy=n,this.nice_length=e,this.max_chain=i,this.func=r}var se=[new J(0,0,0,0,Cr),new J(4,4,8,4,kn),new J(4,5,16,8,kn),new J(4,6,32,32,kn),new J(4,4,16,16,$t),new J(8,16,32,32,$t),new J(8,16,128,128,$t),new J(8,32,128,256,$t),new J(32,128,258,1024,$t),new J(32,258,258,4096,$t)],ra=(t)=>{t.window_size=2*t.w_size,pt(t.head),t.max_lazy_match=se[t.level].max_lazy,t.good_match=se[t.level].good_length,t.nice_match=se[t.level].nice_length,t.max_chain_length=se[t.level].max_chain,t.strstart=0,t.block_start=0,t.lookahead=0,t.insert=0,t.match_length=t.prev_length=R-1,t.match_available=0,t.ins_h=0};function sa(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=ze,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.legacy_hash=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new Uint16Array(Jo*2),this.dyn_dtree=new Uint16Array((2*Go+1)*2),this.bl_tree=new Uint16Array((2*Yo+1)*2),pt(this.dyn_ltree),pt(this.dyn_dtree),pt(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new Uint16Array(qo+1),this.heap=new Uint16Array(2*Mn+1),pt(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new Uint16Array(2*Mn+1),pt(this.depth),this.sym_buf=0,this.lit_bufsize=0,this.sym_next=0,this.sym_end=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}var me=(t)=>{if(!t)return 1;let n=t.state;if(!n||n.strm!==t||n.status!==Zt&&n.status!==Zn&&n.status!==Bn&&n.status!==Dn&&n.status!==Ln&&n.status!==zn&&n.status!==Ct&&n.status!==re)return 1;return 0},Nr=(t)=>{if(me(t))return Nt(t,tt);t.total_in=t.total_out=0,t.data_type=Ho;let n=t.state;if(n.pending=0,n.pending_out=0,n.wrap<0)n.wrap=-n.wrap;return n.status=n.wrap===2?Zn:n.wrap?Zt:Ct,t.adler=n.wrap===2?0:1,n.last_flush=-2,Io(n),D},Ir=(t)=>{let n=Nr(t);if(n===D)ra(t.state);return n},oa=(t,n)=>{if(me(t)||t.state.wrap!==2)return tt;return t.state.gzhead=n,D},Ur=(t,n,e,i,r,s,l)=>{if(!t)return tt;let a=1;if(n===zo)n=6;if(i<0)a=0,i=-i;else if(i>15)a=2,i-=16;if(r<1||r>Zo||e!==ze||i<8||i>15||n<0||n>9||s<0||s>Po||i===8&&a!==1)return Nt(t,tt);if(i===8)i=9;let f=new sa;if(t.state=f,f.strm=t,f.status=Zt,f.wrap=a,f.gzhead=null,f.w_bits=i,f.w_size=1<<f.w_bits,f.w_mask=f.w_size-1,f.legacy_hash=l?1:0,f.hash_bits=r+7,!f.legacy_hash&&f.hash_bits<15)f.hash_bits=15;return f.hash_size=1<<f.hash_bits,f.hash_mask=f.hash_size-1,f.hash_shift=~~((f.hash_bits+R-1)/R),f.window=new Uint8Array(f.w_size*2),f.head=new Uint16Array(f.hash_size),f.prev=new Uint16Array(f.w_size),f.lit_bufsize=1<<r+6,f.pending_buf_size=f.lit_bufsize*4,f.pending_buf=new Uint8Array(f.pending_buf_size),f.sym_buf=f.lit_bufsize,f.sym_end=(f.lit_bufsize-1)*3,f.level=n,f.strategy=s,f.method=e,Ir(t)},aa=(t,n)=>Ur(t,n,ze,Xo,Wo,jo),la=(t,n)=>{if(me(t)||n>Ui||n<0)return t?Nt(t,tt):tt;let e=t.state;if(!t.output||t.avail_in!==0&&!t.input||e.status===re&&n!==X)return Nt(t,t.avail_out===0?yn:tt);let i=e.last_flush;if(e.last_flush=n,e.pending!==0){if(j(t),t.avail_out===0)return e.last_flush=-1,D}else if(t.avail_in===0&&Bi(n)<=Bi(i)&&n!==X)return Nt(t,yn);if(e.status===re&&t.avail_in!==0)return Nt(t,yn);if(e.status===Zt&&e.wrap===0)e.status=Ct;if(e.status===Zt){let r=ze+(e.w_bits-8<<4)<<8,s=-1;if(e.strategy>=Oe||e.level<2)s=0;else if(e.level<6)s=1;else if(e.level===6)s=2;else s=3;if(r|=s<<6,e.strstart!==0)r|=Qo;if(r+=31-r%31,ie(e,r),e.strstart!==0)ie(e,t.adler>>>16),ie(e,t.adler&65535);if(t.adler=1,e.status=Ct,j(t),e.pending!==0)return e.last_flush=-1,D}if(e.status===Zn)if(t.adler=0,O(e,31),O(e,139),O(e,8),!e.gzhead){if(O(e,0),O(e,0),O(e,0),O(e,0),O(e,0),O(e,e.level===9?2:e.strategy>=Oe||e.level<2?4:0),O(e,ta),e.status=Ct,j(t),e.pending!==0)return e.last_flush=-1,D}else{if(O(e,(e.gzhead.text?1:0)+(e.gzhead.hcrc?2:0)+(!e.gzhead.extra?0:4)+(!e.gzhead.name?0:8)+(!e.gzhead.comment?0:16)),O(e,e.gzhead.time&255),O(e,e.gzhead.time>>8&255),O(e,e.gzhead.time>>16&255),O(e,e.gzhead.time>>24&255),O(e,e.level===9?2:e.strategy>=Oe||e.level<2?4:0),O(e,e.gzhead.os&255),e.gzhead.extra&&e.gzhead.extra.length)O(e,e.gzhead.extra.length&255),O(e,e.gzhead.extra.length>>8&255);if(e.gzhead.hcrc)t.adler=M(t.adler,e.pending_buf,e.pending,0);e.gzindex=0,e.status=Bn}if(e.status===Bn){if(e.gzhead.extra){let r=e.pending,s=(e.gzhead.extra.length&65535)-e.gzindex;while(e.pending+s>e.pending_buf_size){let a=e.pending_buf_size-e.pending;if(e.pending_buf.set(e.gzhead.extra.subarray(e.gzindex,e.gzindex+a),e.pending),e.pending=e.pending_buf_size,e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);if(e.gzindex+=a,j(t),e.pending!==0)return e.last_flush=-1,D;r=0,s-=a}let l=new Uint8Array(e.gzhead.extra);if(e.pending_buf.set(l.subarray(e.gzindex,e.gzindex+s),e.pending),e.pending+=s,e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);e.gzindex=0}e.status=Dn}if(e.status===Dn){if(e.gzhead.name){let r=e.pending,s;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);if(j(t),e.pending!==0)return e.last_flush=-1,D;r=0}if(e.gzindex<e.gzhead.name.length)s=e.gzhead.name.charCodeAt(e.gzindex++)&255;else s=0;O(e,s)}while(s!==0);if(e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);e.gzindex=0}e.status=Ln}if(e.status===Ln){if(e.gzhead.comment){let r=e.pending,s;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);if(j(t),e.pending!==0)return e.last_flush=-1,D;r=0}if(e.gzindex<e.gzhead.comment.length)s=e.gzhead.comment.charCodeAt(e.gzindex++)&255;else s=0;O(e,s)}while(s!==0);if(e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r)}e.status=zn}if(e.status===zn){if(e.gzhead.hcrc){if(e.pending+2>e.pending_buf_size){if(j(t),e.pending!==0)return e.last_flush=-1,D}O(e,t.adler&255),O(e,t.adler>>8&255),t.adler=0}if(e.status=Ct,j(t),e.pending!==0)return e.last_flush=-1,D}if(t.avail_in!==0||e.lookahead!==0||n!==mt&&e.status!==re){let r=e.level===0?Cr(e,n):e.strategy===Oe?ia(e,n):e.strategy===$o?na(e,n):se[e.level].func(e,n);if(r===Ut||r===Gt)e.status=re;if(r===L||r===Ut){if(t.avail_out===0)e.last_flush=-1;return D}if(r===Vt){if(n===Bo)Mo(e);else if(n!==Ui){if(Un(e,0,0,!1),n===Do){if(pt(e.head),e.lookahead===0)e.strstart=0,e.block_start=0,e.insert=0}}if(j(t),t.avail_out===0)return e.last_flush=-1,D}}if(n!==X)return D;if(e.wrap<=0)return Mi;if(e.wrap===2)O(e,t.adler&255),O(e,t.adler>>8&255),O(e,t.adler>>16&255),O(e,t.adler>>24&255),O(e,t.total_in&255),O(e,t.total_in>>8&255),O(e,t.total_in>>16&255),O(e,t.total_in>>24&255);else ie(e,t.adler>>>16),ie(e,t.adler&65535);if(j(t),e.wrap>0)e.wrap=-e.wrap;return e.pending!==0?D:Mi},ca=(t)=>{if(me(t))return tt;let n=t.state.status;return t.state=null,n===Ct?Nt(t,Lo):D},fa=(t,n)=>{let e=n.length;if(me(t))return tt;let i=t.state,r=i.wrap;if(r===2||r===1&&i.status!==Zt||i.lookahead)return tt;if(r===1)t.adler=de(t.adler,n,e,0);if(i.wrap=0,e>=i.w_size){if(r===0)pt(i.head),i.strstart=0,i.block_start=0,i.insert=0;let f=new Uint8Array(i.w_size);f.set(n.subarray(e-i.w_size,e),0),n=f,e=i.w_size}let{avail_in:s,next_in:l,input:a}=t;t.avail_in=e,t.next_in=0,t.input=n,Xt(i);while(i.lookahead>=R){let f=i.strstart,o=i.lookahead-(R-1);do Mt(i,f),f++;while(--o);i.strstart=f,i.lookahead=R-1,Xt(i)}return i.strstart+=i.lookahead,i.block_start=i.strstart,i.insert=i.lookahead,i.lookahead=0,i.match_length=i.prev_length=R-1,i.match_available=0,t.next_in=l,t.input=a,t.avail_in=s,i.wrap=r,D},ua=aa,ha=Ur,da=Ir,pa=Nr,_a=oa,ga=la,ma=ca,wa=fa,xa="pako deflate (from Nodeca project)",ae={deflateInit:ua,deflateInit2:ha,deflateReset:da,deflateResetKeep:pa,deflateSetHeader:_a,deflate:ga,deflateEnd:ma,deflateSetDictionary:wa,deflateInfo:xa},ba=(t,n)=>Object.prototype.hasOwnProperty.call(t,n),ya=function(t){let n=Array.prototype.slice.call(arguments,1);while(n.length){let e=n.shift();if(!e)continue;if(typeof e!=="object")throw TypeError(e+"must be non-object");for(let i in e)if(ba(e,i))t[i]=e[i]}return t},ka=(t)=>{let n=0;for(let i=0,r=t.length;i<r;i++)n+=t[i].length;let e=new Uint8Array(n);for(let i=0,r=0,s=t.length;i<s;i++){let l=t[i];e.set(l,r),r+=l.length}return e},Fe={assign:ya,flattenChunks:ka},Mr=!0;try{String.fromCharCode.apply(null,new Uint8Array(1))}catch(t){Mr=!1}var pe=new Uint8Array(256);for(let t=0;t<256;t++)pe[t]=t>=252?6:t>=248?5:t>=240?4:t>=224?3:t>=192?2:1;pe[254]=pe[255]=1;var va=(t)=>{if(typeof TextEncoder==="function"&&TextEncoder.prototype.encode)return new TextEncoder().encode(t);let n,e,i,r,s,l=t.length,a=0;for(r=0;r<l;r++){if(e=t.charCodeAt(r),(e&64512)===55296&&r+1<l){if(i=t.charCodeAt(r+1),(i&64512)===56320)e=65536+(e-55296<<10)+(i-56320),r++}a+=e<128?1:e<2048?2:e<65536?3:4}n=new Uint8Array(a);for(s=0,r=0;s<a;r++){if(e=t.charCodeAt(r),(e&64512)===55296&&r+1<l){if(i=t.charCodeAt(r+1),(i&64512)===56320)e=65536+(e-55296<<10)+(i-56320),r++}if(e<128)n[s++]=e;else if(e<2048)n[s++]=192|e>>>6,n[s++]=128|e&63;else if(e<65536)n[s++]=224|e>>>12,n[s++]=128|e>>>6&63,n[s++]=128|e&63;else n[s++]=240|e>>>18,n[s++]=128|e>>>12&63,n[s++]=128|e>>>6&63,n[s++]=128|e&63}return n},Ta=(t,n)=>{if(n<65534){if(t.subarray&&Mr)return String.fromCharCode.apply(null,t.length===n?t:t.subarray(0,n))}let e="";for(let i=0;i<n;i++)e+=String.fromCharCode(t[i]);return e},Aa=(t,n)=>{let e=n||t.length;if(typeof TextDecoder==="function"&&TextDecoder.prototype.decode)return new TextDecoder().decode(t.subarray(0,n));let i,r,s=Array(e*2);for(r=0,i=0;i<e;){let l=t[i++];if(l<128){s[r++]=l;continue}let a=pe[l];if(a>4){s[r++]=65533,i+=a-1;continue}l&=a===2?31:a===3?15:7;while(a>1&&i<e)l=l<<6|t[i++]&63,a--;if(a>1){s[r++]=65533;continue}if(l<65536)s[r++]=l;else l-=65536,s[r++]=55296|l>>10&1023,s[r++]=56320|l&1023}return Ta(s,r)},Ea=(t,n)=>{if(n=n||t.length,n>t.length)n=t.length;let e=n-1;while(e>=0&&(t[e]&192)===128)e--;if(e<0)return n;if(e===0)return n;return e+pe[t[e]]>n?e:n},_e={string2buf:va,buf2string:Aa,utf8border:Ea};function Sa(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}var Br=Sa,Dr=Object.prototype.toString,{Z_NO_FLUSH:Ra,Z_SYNC_FLUSH:Oa,Z_FULL_FLUSH:Ca,Z_FINISH:Na,Z_OK:De,Z_STREAM_END:Ia,Z_DEFAULT_COMPRESSION:Ua,Z_DEFAULT_STRATEGY:Ma,Z_DEFLATED:Ba}=Kt,Da={level:Ua,method:Ba,chunkSize:16384,windowBits:15,memLevel:8,strategy:Ma,legacyHash:!0};function we(t){this.options=Fe.assign({},Da,t||{});let n=this.options;if(n.raw&&n.windowBits>0)n.windowBits=-n.windowBits;else if(n.gzip&&n.windowBits>0&&n.windowBits<16)n.windowBits+=16;this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new Br,this.strm.avail_out=0;let e=ae.deflateInit2(this.strm,n.level,n.method,n.windowBits,n.memLevel,n.strategy,n.legacyHash);if(e!==De)throw Error(It[e]);if(n.header)ae.deflateSetHeader(this.strm,n.header);if(n.dictionary){let i;if(typeof n.dictionary==="string")i=_e.string2buf(n.dictionary);else if(Dr.call(n.dictionary)==="[object ArrayBuffer]")i=new Uint8Array(n.dictionary);else i=n.dictionary;if(e=ae.deflateSetDictionary(this.strm,i),e!==De)throw Error(It[e]);this._dict_set=!0}}we.prototype.push=function(t,n){let e=this.strm,i=this.options.chunkSize,r,s;if(this.ended)return!1;if(n===~~n)s=n;else s=n===!0?Na:Ra;if(typeof t==="string")e.input=_e.string2buf(t);else if(Dr.call(t)==="[object ArrayBuffer]")e.input=new Uint8Array(t);else e.input=t;e.next_in=0,e.avail_in=e.input.length;for(;;){if(e.avail_out===0)e.output=new Uint8Array(i),e.next_out=0,e.avail_out=i;if((s===Oa||s===Ca)&&e.avail_out<=6){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(r=ae.deflate(e,s),r===Ia){if(e.next_out>0)this.onData(e.output.subarray(0,e.next_out));return r=ae.deflateEnd(this.strm),this.onEnd(r),this.ended=!0,r===De}if(e.avail_out===0){this.onData(e.output);continue}if(s>0&&e.next_out>0){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(e.avail_in===0)break}return!0};we.prototype.onData=function(t){this.chunks.push(t)};we.prototype.onEnd=function(t){if(t===De)this.result=Fe.flattenChunks(this.chunks);this.chunks=[],this.err=t,this.msg=this.strm.msg};function Wn(t,n){let e=new we(n);if(e.push(t,!0),e.err)throw e.msg||It[e.err];return e.result}function La(t,n){return n=n||{},n.raw=!0,Wn(t,n)}function za(t,n){return n=n||{},n.gzip=!0,Wn(t,n)}var Fa=we,$a=Wn,Pa=La,ja=za,Ha=Kt,Za={Deflate:Fa,deflate:$a,deflateRaw:Pa,gzip:ja,constants:Ha},Ce=16209,Xa=16191,Wa=function(n,e){let i,r,s,l,a,f,o,c,d,h,u,p,b,m,g,k,w,_,y,E,x,S,A,v,T=n.state;i=n.next_in,A=n.input,r=i+(n.avail_in-5),s=n.next_out,v=n.output,l=s-(e-n.avail_out),a=s+(n.avail_out-257),f=T.dmax,o=T.wsize,c=T.whave,d=T.wnext,h=T.window,u=T.hold,p=T.bits,b=T.lencode,m=T.distcode,g=(1<<T.lenbits)-1,k=(1<<T.distbits)-1;t:do{if(p<15)u+=A[i++]<<p,p+=8,u+=A[i++]<<p,p+=8;w=b[u&g];e:for(;;){if(_=w>>>24,u>>>=_,p-=_,_=w>>>16&255,_===0)v[s++]=w&65535;else if(_&16){if(y=w&65535,_&=15,_){if(p<_)u+=A[i++]<<p,p+=8;y+=u&(1<<_)-1,u>>>=_,p-=_}if(p<15)u+=A[i++]<<p,p+=8,u+=A[i++]<<p,p+=8;w=m[u&k];n:for(;;){if(_=w>>>24,u>>>=_,p-=_,_=w>>>16&255,_&16){if(E=w&65535,_&=15,p<_){if(u+=A[i++]<<p,p+=8,p<_)u+=A[i++]<<p,p+=8}if(E+=u&(1<<_)-1,E>f){n.msg="invalid distance too far back",T.mode=Ce;break t}if(u>>>=_,p-=_,_=s-l,E>_){if(_=E-_,_>c){if(T.sane){n.msg="invalid distance too far back",T.mode=Ce;break t}}if(x=0,S=h,d===0){if(x+=o-_,_<y){y-=_;do v[s++]=h[x++];while(--_);x=s-E,S=v}}else if(d<_){if(x+=o+d-_,_-=d,_<y){y-=_;do v[s++]=h[x++];while(--_);if(x=0,d<y){_=d,y-=_;do v[s++]=h[x++];while(--_);x=s-E,S=v}}}else if(x+=d-_,_<y){y-=_;do v[s++]=h[x++];while(--_);x=s-E,S=v}while(y>2)v[s++]=S[x++],v[s++]=S[x++],v[s++]=S[x++],y-=3;if(y){if(v[s++]=S[x++],y>1)v[s++]=S[x++]}}else{x=s-E;do v[s++]=v[x++],v[s++]=v[x++],v[s++]=v[x++],y-=3;while(y>2);if(y){if(v[s++]=v[x++],y>1)v[s++]=v[x++]}}}else if((_&64)===0){w=m[(w&65535)+(u&(1<<_)-1)];continue n}else{n.msg="invalid distance code",T.mode=Ce;break t}break}}else if((_&64)===0){w=b[(w&65535)+(u&(1<<_)-1)];continue e}else if(_&32){T.mode=Xa;break t}else{n.msg="invalid literal/length code",T.mode=Ce;break t}break}}while(i<r&&s<a);y=p>>3,i-=y,p-=y<<3,u&=(1<<p)-1,n.next_in=i,n.next_out=s,n.avail_in=i<r?5+(r-i):5-(i-r),n.avail_out=s<a?257+(a-s):257-(s-a),T.hold=u,T.bits=p;return},Pt=15,Di=852,Li=592,zi=0,vn=1,Fi=2,Ka=new Uint16Array([3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0]),Va=new Uint8Array([16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,199,75]),Ga=new Uint16Array([1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0]),Ya=new Uint8Array([16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64]),Ja=(t,n,e,i,r,s,l,a)=>{let f=a.bits,o=0,c=0,d=0,h=0,u=0,p=0,b=0,m=0,g=0,k=0,w,_,y,E,x,S=null,A,v=new Uint16Array(Pt+1),T=new Uint16Array(Pt+1),z=null,Y,V,st;for(o=0;o<=Pt;o++)v[o]=0;for(c=0;c<i;c++)v[n[e+c]]++;u=f;for(h=Pt;h>=1;h--)if(v[h]!==0)break;if(u>h)u=h;if(h===0)return r[s++]=20971520,r[s++]=20971520,a.bits=1,0;for(d=1;d<h;d++)if(v[d]!==0)break;if(u<d)u=d;m=1;for(o=1;o<=Pt;o++)if(m<<=1,m-=v[o],m<0)return-1;if(m>0&&(t===zi||h!==1))return-1;T[1]=0;for(o=1;o<Pt;o++)T[o+1]=T[o]+v[o];for(c=0;c<i;c++)if(n[e+c]!==0)l[T[n[e+c]]++]=c;if(t===zi)S=z=l,A=20;else if(t===vn)S=Ka,z=Va,A=257;else S=Ga,z=Ya,A=0;if(k=0,c=0,o=d,x=s,p=u,b=0,y=-1,g=1<<u,E=g-1,t===vn&&g>Di||t===Fi&&g>Li)return 1;for(;;){if(Y=o-b,l[c]+1<A)V=0,st=l[c];else if(l[c]>=A)V=z[l[c]-A],st=S[l[c]-A];else V=96,st=0;w=1<<o-b,_=1<<p,d=_;do _-=w,r[x+(k>>b)+_]=Y<<24|V<<16|st|0;while(_!==0);w=1<<o-1;while(k&w)w>>=1;if(w!==0)k&=w-1,k+=w;else k=0;if(c++,--v[o]===0){if(o===h)break;o=n[e+l[c]]}if(o>u&&(k&E)!==y){if(b===0)b=u;x+=d,p=o-b,m=1<<p;while(p+b<h){if(m-=v[p+b],m<=0)break;p++,m<<=1}if(g+=1<<p,t===vn&&g>Di||t===Fi&&g>Li)return 1;y=k&E,r[y]=u<<24|p<<16|x-s|0}}if(k!==0)r[x+k]=o-b<<24|4194304|0;return a.bits=u,0},le=Ja,qa=0,Lr=1,zr=2,{Z_FINISH:$i,Z_BLOCK:Qa,Z_TREES:Ne,Z_OK:Bt,Z_STREAM_END:tl,Z_NEED_DICT:el,Z_STREAM_ERROR:W,Z_DATA_ERROR:Fr,Z_MEM_ERROR:$r,Z_BUF_ERROR:nl,Z_DEFLATED:Pi}=Kt,$e=16180,ji=16181,Hi=16182,Zi=16183,Xi=16184,Wi=16185,Ki=16186,Vi=16187,Gi=16188,Yi=16189,Le=16190,ct=16191,Tn=16192,Ji=16193,An=16194,qi=16195,Qi=16196,tr=16197,er=16198,Ie=16199,Ue=16200,nr=16201,ir=16202,rr=16203,sr=16204,or=16205,En=16206,ar=16207,lr=16208,I=16209,Pr=16210,jr=16211,il=852,rl=592,sl=15,ol=sl,cr=(t)=>(t>>>24&255)+(t>>>8&65280)+((t&65280)<<8)+((t&255)<<24);function al(){this.strm=null,this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new Uint16Array(320),this.work=new Uint16Array(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}var Dt=(t)=>{if(!t)return 1;let n=t.state;if(!n||n.strm!==t||n.mode<$e||n.mode>jr)return 1;return 0},Hr=(t)=>{if(Dt(t))return W;let n=t.state;if(t.total_in=t.total_out=n.total=0,t.msg="",n.wrap)t.adler=n.wrap&1;return n.mode=$e,n.last=0,n.havedict=0,n.flags=-1,n.dmax=32768,n.head=null,n.hold=0,n.bits=0,n.lencode=n.lendyn=new Int32Array(il),n.distcode=n.distdyn=new Int32Array(rl),n.sane=1,n.back=-1,Bt},Zr=(t)=>{if(Dt(t))return W;let n=t.state;return n.wsize=0,n.whave=0,n.wnext=0,Hr(t)},Xr=(t,n)=>{let e;if(Dt(t))return W;let i=t.state;if(n<0)e=0,n=-n;else if(e=(n>>4)+5,n<48)n&=15;if(n&&(n<8||n>15))return W;if(i.window!==null&&i.wbits!==n)i.window=null;return i.wrap=e,i.wbits=n,Zr(t)},Wr=(t,n)=>{if(!t)return W;let e=new al;t.state=e,e.strm=t,e.window=null,e.mode=$e;let i=Xr(t,n);if(i!==Bt)t.state=null;return i},ll=(t)=>Wr(t,ol),fr=!0,Sn,Rn,cl=(t)=>{if(fr){Sn=new Int32Array(512),Rn=new Int32Array(32);let n=0;while(n<144)t.lens[n++]=8;while(n<256)t.lens[n++]=9;while(n<280)t.lens[n++]=7;while(n<288)t.lens[n++]=8;le(Lr,t.lens,0,288,Sn,0,t.work,{bits:9}),n=0;while(n<32)t.lens[n++]=5;le(zr,t.lens,0,32,Rn,0,t.work,{bits:5}),fr=!1}t.lencode=Sn,t.lenbits=9,t.distcode=Rn,t.distbits=5},Kr=(t,n,e,i)=>{let r,s=t.state;if(s.window===null)s.window=new Uint8Array(1<<s.wbits);if(s.wsize===0)s.wsize=1<<s.wbits,s.wnext=0,s.whave=0;if(i>=s.wsize)s.window.set(n.subarray(e-s.wsize,e),0),s.wnext=0,s.whave=s.wsize;else{if(r=s.wsize-s.wnext,r>i)r=i;if(s.window.set(n.subarray(e-i,e-i+r),s.wnext),i-=r,i)s.window.set(n.subarray(e-i,e),0),s.wnext=i,s.whave=s.wsize;else{if(s.wnext+=r,s.wnext===s.wsize)s.wnext=0;if(s.whave<s.wsize)s.whave+=r}}return 0},fl=(t,n)=>{let e,i,r,s,l,a,f,o,c,d,h,u,p,b,m=0,g,k,w,_,y,E,x,S,A=new Uint8Array(4),v,T,z=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]);if(Dt(t)||!t.output||!t.input&&t.avail_in!==0)return W;if(e=t.state,e.mode===ct)e.mode=Tn;l=t.next_out,r=t.output,f=t.avail_out,s=t.next_in,i=t.input,a=t.avail_in,o=e.hold,c=e.bits,d=a,h=f,S=Bt;t:for(;;)switch(e.mode){case $e:if(e.wrap===0){e.mode=Tn;break}while(c<16){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.wrap&2&&o===35615){if(e.wbits===0)e.wbits=15;e.check=0,A[0]=o&255,A[1]=o>>>8&255,e.check=M(e.check,A,2,0),o=0,c=0,e.mode=ji;break}if(e.head)e.head.done=!1;if(!(e.wrap&1)||(((o&255)<<8)+(o>>8))%31){t.msg="incorrect header check",e.mode=I;break}if((o&15)!==Pi){t.msg="unknown compression method",e.mode=I;break}if(o>>>=4,c-=4,x=(o&15)+8,e.wbits===0)e.wbits=x;if(x>15||x>e.wbits){t.msg="invalid window size",e.mode=I;break}e.dmax=1<<e.wbits,e.flags=0,t.adler=e.check=1,e.mode=o&512?Yi:ct,o=0,c=0;break;case ji:while(c<16){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.flags=o,(e.flags&255)!==Pi){t.msg="unknown compression method",e.mode=I;break}if(e.flags&57344){t.msg="unknown header flags set",e.mode=I;break}if(e.head)e.head.text=o>>8&1;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,e.check=M(e.check,A,2,0);o=0,c=0,e.mode=Hi;case Hi:while(c<32){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.head)e.head.time=o;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,A[2]=o>>>16&255,A[3]=o>>>24&255,e.check=M(e.check,A,4,0);o=0,c=0,e.mode=Zi;case Zi:while(c<16){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.head)e.head.xflags=o&255,e.head.os=o>>8;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,e.check=M(e.check,A,2,0);o=0,c=0,e.mode=Xi;case Xi:if(e.flags&1024){while(c<16){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.length=o,e.head)e.head.extra_len=o;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,e.check=M(e.check,A,2,0);o=0,c=0}else if(e.head)e.head.extra=null;e.mode=Wi;case Wi:if(e.flags&1024){if(u=e.length,u>a)u=a;if(u){if(e.head){if(x=e.head.extra_len-e.length,!e.head.extra)e.head.extra=new Uint8Array(e.head.extra_len);e.head.extra.set(i.subarray(s,s+u),x)}if(e.flags&512&&e.wrap&4)e.check=M(e.check,i,u,s);a-=u,s+=u,e.length-=u}if(e.length)break t}e.length=0,e.mode=Ki;case Ki:if(e.flags&2048){if(a===0)break t;u=0;do if(x=i[s+u++],e.head&&x&&e.length<65536)e.head.name+=String.fromCharCode(x);while(x&&u<a);if(e.flags&512&&e.wrap&4)e.check=M(e.check,i,u,s);if(a-=u,s+=u,x)break t}else if(e.head)e.head.name=null;e.length=0,e.mode=Vi;case Vi:if(e.flags&4096){if(a===0)break t;u=0;do if(x=i[s+u++],e.head&&x&&e.length<65536)e.head.comment+=String.fromCharCode(x);while(x&&u<a);if(e.flags&512&&e.wrap&4)e.check=M(e.check,i,u,s);if(a-=u,s+=u,x)break t}else if(e.head)e.head.comment=null;e.mode=Gi;case Gi:if(e.flags&512){while(c<16){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.wrap&4&&o!==(e.check&65535)){t.msg="header crc mismatch",e.mode=I;break}o=0,c=0}if(e.head)e.head.hcrc=e.flags>>9&1,e.head.done=!0;t.adler=e.check=0,e.mode=ct;break;case Yi:while(c<32){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}t.adler=e.check=cr(o),o=0,c=0,e.mode=Le;case Le:if(e.havedict===0)return t.next_out=l,t.avail_out=f,t.next_in=s,t.avail_in=a,e.hold=o,e.bits=c,el;t.adler=e.check=1,e.mode=ct;case ct:if(n===Qa||n===Ne)break t;case Tn:if(e.last){o>>>=c&7,c-=c&7,e.mode=En;break}while(c<3){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}switch(e.last=o&1,o>>>=1,c-=1,o&3){case 0:e.mode=Ji;break;case 1:if(cl(e),e.mode=Ie,n===Ne){o>>>=2,c-=2;break t}break;case 2:e.mode=Qi;break;case 3:t.msg="invalid block type",e.mode=I}o>>>=2,c-=2;break;case Ji:o>>>=c&7,c-=c&7;while(c<32){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if((o&65535)!==(o>>>16^65535)){t.msg="invalid stored block lengths",e.mode=I;break}if(e.length=o&65535,o=0,c=0,e.mode=An,n===Ne)break t;case An:e.mode=qi;case qi:if(u=e.length,u){if(u>a)u=a;if(u>f)u=f;if(u===0)break t;r.set(i.subarray(s,s+u),l),a-=u,s+=u,f-=u,l+=u,e.length-=u;break}e.mode=ct;break;case Qi:while(c<14){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.nlen=(o&31)+257,o>>>=5,c-=5,e.ndist=(o&31)+1,o>>>=5,c-=5,e.ncode=(o&15)+4,o>>>=4,c-=4,e.nlen>286||e.ndist>30){t.msg="too many length or distance symbols",e.mode=I;break}e.have=0,e.mode=tr;case tr:while(e.have<e.ncode){while(c<3){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}e.lens[z[e.have++]]=o&7,o>>>=3,c-=3}while(e.have<19)e.lens[z[e.have++]]=0;if(e.lencode=e.lendyn,e.lenbits=7,v={bits:e.lenbits},S=le(qa,e.lens,0,19,e.lencode,0,e.work,v),e.lenbits=v.bits,S){t.msg="invalid code lengths set",e.mode=I;break}e.have=0,e.mode=er;case er:while(e.have<e.nlen+e.ndist){for(;;){if(m=e.lencode[o&(1<<e.lenbits)-1],g=m>>>24,k=m>>>16&255,w=m&65535,g<=c)break;if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(w<16)o>>>=g,c-=g,e.lens[e.have++]=w;else{if(w===16){T=g+2;while(c<T){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(o>>>=g,c-=g,e.have===0){t.msg="invalid bit length repeat",e.mode=I;break}x=e.lens[e.have-1],u=3+(o&3),o>>>=2,c-=2}else if(w===17){T=g+3;while(c<T){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}o>>>=g,c-=g,x=0,u=3+(o&7),o>>>=3,c-=3}else{T=g+7;while(c<T){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}o>>>=g,c-=g,x=0,u=11+(o&127),o>>>=7,c-=7}if(e.have+u>e.nlen+e.ndist){t.msg="invalid bit length repeat",e.mode=I;break}while(u--)e.lens[e.have++]=x}}if(e.mode===I)break;if(e.lens[256]===0){t.msg="invalid code -- missing end-of-block",e.mode=I;break}if(e.lenbits=9,v={bits:e.lenbits},S=le(Lr,e.lens,0,e.nlen,e.lencode,0,e.work,v),e.lenbits=v.bits,S){t.msg="invalid literal/lengths set",e.mode=I;break}if(e.distbits=6,e.distcode=e.distdyn,v={bits:e.distbits},S=le(zr,e.lens,e.nlen,e.ndist,e.distcode,0,e.work,v),e.distbits=v.bits,S){t.msg="invalid distances set",e.mode=I;break}if(e.mode=Ie,n===Ne)break t;case Ie:e.mode=Ue;case Ue:if(a>=6&&f>=258){if(t.next_out=l,t.avail_out=f,t.next_in=s,t.avail_in=a,e.hold=o,e.bits=c,Wa(t,h),l=t.next_out,r=t.output,f=t.avail_out,s=t.next_in,i=t.input,a=t.avail_in,o=e.hold,c=e.bits,e.mode===ct)e.back=-1;break}e.back=0;for(;;){if(m=e.lencode[o&(1<<e.lenbits)-1],g=m>>>24,k=m>>>16&255,w=m&65535,g<=c)break;if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(k&&(k&240)===0){_=g,y=k,E=w;for(;;){if(m=e.lencode[E+((o&(1<<_+y)-1)>>_)],g=m>>>24,k=m>>>16&255,w=m&65535,_+g<=c)break;if(a===0)break t;a--,o+=i[s++]<<c,c+=8}o>>>=_,c-=_,e.back+=_}if(o>>>=g,c-=g,e.back+=g,e.length=w,k===0){e.mode=or;break}if(k&32){e.back=-1,e.mode=ct;break}if(k&64){t.msg="invalid literal/length code",e.mode=I;break}e.extra=k&15,e.mode=nr;case nr:if(e.extra){T=e.extra;while(c<T){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}e.length+=o&(1<<e.extra)-1,o>>>=e.extra,c-=e.extra,e.back+=e.extra}e.was=e.length,e.mode=ir;case ir:for(;;){if(m=e.distcode[o&(1<<e.distbits)-1],g=m>>>24,k=m>>>16&255,w=m&65535,g<=c)break;if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if((k&240)===0){_=g,y=k,E=w;for(;;){if(m=e.distcode[E+((o&(1<<_+y)-1)>>_)],g=m>>>24,k=m>>>16&255,w=m&65535,_+g<=c)break;if(a===0)break t;a--,o+=i[s++]<<c,c+=8}o>>>=_,c-=_,e.back+=_}if(o>>>=g,c-=g,e.back+=g,k&64){t.msg="invalid distance code",e.mode=I;break}e.offset=w,e.extra=k&15,e.mode=rr;case rr:if(e.extra){T=e.extra;while(c<T){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}e.offset+=o&(1<<e.extra)-1,o>>>=e.extra,c-=e.extra,e.back+=e.extra}if(e.offset>e.dmax){t.msg="invalid distance too far back",e.mode=I;break}e.mode=sr;case sr:if(f===0)break t;if(u=h-f,e.offset>u){if(u=e.offset-u,u>e.whave){if(e.sane){t.msg="invalid distance too far back",e.mode=I;break}}if(u>e.wnext)u-=e.wnext,p=e.wsize-u;else p=e.wnext-u;if(u>e.length)u=e.length;b=e.window}else b=r,p=l-e.offset,u=e.length;if(u>f)u=f;f-=u,e.length-=u;do r[l++]=b[p++];while(--u);if(e.length===0)e.mode=Ue;break;case or:if(f===0)break t;r[l++]=e.length,f--,e.mode=Ue;break;case En:if(e.wrap){while(c<32){if(a===0)break t;a--,o|=i[s++]<<c,c+=8}if(h-=f,t.total_out+=h,e.total+=h,e.wrap&4&&h)t.adler=e.check=e.flags?M(e.check,r,h,l-h):de(e.check,r,h,l-h);if(h=f,e.wrap&4&&(e.flags?o:cr(o))!==e.check){t.msg="incorrect data check",e.mode=I;break}o=0,c=0}e.mode=ar;case ar:if(e.wrap&&e.flags){while(c<32){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.wrap&4&&o!==(e.total&4294967295)){t.msg="incorrect length check",e.mode=I;break}o=0,c=0}e.mode=lr;case lr:S=tl;break t;case I:S=Fr;break t;case Pr:return $r;case jr:default:return W}if(t.next_out=l,t.avail_out=f,t.next_in=s,t.avail_in=a,e.hold=o,e.bits=c,e.wsize||h!==t.avail_out&&e.mode<I&&(e.mode<En||n!==$i)){if(Kr(t,t.output,t.next_out,h-t.avail_out));}if(d-=t.avail_in,h-=t.avail_out,t.total_in+=d,t.total_out+=h,e.total+=h,e.wrap&4&&h)t.adler=e.check=e.flags?M(e.check,r,h,t.next_out-h):de(e.check,r,h,t.next_out-h);if(t.data_type=e.bits+(e.last?64:0)+(e.mode===ct?128:0)+(e.mode===Ie||e.mode===An?256:0),(d===0&&h===0||n===$i)&&S===Bt)S=nl;return S},ul=(t)=>{if(Dt(t))return W;let n=t.state;if(n.window)n.window=null;return t.state=null,Bt},hl=(t,n)=>{if(Dt(t))return W;let e=t.state;if((e.wrap&2)===0)return W;return e.head=n,n.done=!1,Bt},dl=(t,n)=>{let e=n.length,i,r,s;if(Dt(t))return W;if(i=t.state,i.wrap!==0&&i.mode!==Le)return W;if(i.mode===Le){if(r=1,r=de(r,n,e,0),r!==i.check)return Fr}if(s=Kr(t,n,e,e),s)return i.mode=Pr,$r;return i.havedict=1,Bt},pl=Zr,_l=Xr,gl=Hr,ml=ll,wl=Wr,xl=fl,bl=ul,yl=hl,kl=dl,vl="pako inflate (from Nodeca project)",q={inflateReset:pl,inflateReset2:_l,inflateResetKeep:gl,inflateInit:ml,inflateInit2:wl,inflate:xl,inflateEnd:bl,inflateGetHeader:yl,inflateSetDictionary:kl,inflateInfo:vl};function Tl(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}var Al=Tl,Vr=Object.prototype.toString,{Z_NO_FLUSH:El,Z_FINISH:ur,Z_OK:Ht,Z_STREAM_END:On,Z_NEED_DICT:Cn,Z_STREAM_ERROR:Sl,Z_DATA_ERROR:hr,Z_MEM_ERROR:Rl,Z_BUF_ERROR:dr}=Kt,Ol={chunkSize:65536,windowBits:15,to:""};function xe(t){this.options=Fe.assign({},Ol,t||{});let n=this.options;if(n.raw&&n.windowBits>=0&&n.windowBits<16){if(n.windowBits=-n.windowBits,n.windowBits===0)n.windowBits=-15}if(n.windowBits>=0&&n.windowBits<16&&!(t&&t.windowBits))n.windowBits+=32;if(n.windowBits>15&&n.windowBits<48){if((n.windowBits&15)===0)n.windowBits|=15}this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new Br,this.strm.avail_out=0;let e=q.inflateInit2(this.strm,n.windowBits);if(e!==Ht)throw Error(It[e]);if(this.header=new Al,q.inflateGetHeader(this.strm,this.header),n.dictionary){if(typeof n.dictionary==="string")n.dictionary=_e.string2buf(n.dictionary);else if(Vr.call(n.dictionary)==="[object ArrayBuffer]")n.dictionary=new Uint8Array(n.dictionary);if(n.raw){if(e=q.inflateSetDictionary(this.strm,n.dictionary),e!==Ht)throw Error(It[e])}}}xe.prototype.push=function(t,n){let e=this.strm,i=this.options.chunkSize,r=this.options.dictionary,s,l,a;if(this.ended)return!1;if(n===~~n)l=n;else l=n===!0?ur:El;if(Vr.call(t)==="[object ArrayBuffer]")e.input=new Uint8Array(t);else e.input=t;e.next_in=0,e.avail_in=e.input.length;for(;;){if(e.avail_out===0)e.output=new Uint8Array(i),e.next_out=0,e.avail_out=i;if(s=q.inflate(e,l),s===Cn&&r){if(s=q.inflateSetDictionary(e,r),s===Ht)s=q.inflate(e,l);else if(s===hr)s=Cn}while(e.avail_in>0&&s===On&&e.state.wrap&2&&e.state.flags!==0&&e.input[e.next_in]!==0)q.inflateReset(e),s=q.inflate(e,l);switch(s){case Sl:case hr:case Cn:case Rl:return this.onEnd(s),this.ended=!0,!1}if(a=e.avail_out,e.next_out){if(e.avail_out===0||s===On||l>0)if(this.options.to==="string"){let f=_e.utf8border(e.output,e.next_out),o=e.next_out-f,c=_e.buf2string(e.output,f);if(e.next_out=o,e.avail_out=i-o,o)e.output.set(e.output.subarray(f,f+o),0);this.onData(c)}else this.onData(e.output.length===e.next_out?e.output:e.output.subarray(0,e.next_out)),e.avail_out=0,e.next_out=0}if((s===Ht||s===dr)&&a===0)continue;if(s===On)return s=q.inflateEnd(this.strm),this.onEnd(s),this.ended=!0,!0;if(e.avail_in===0){if(l===ur)return s=q.inflateEnd(this.strm),this.onEnd(s===Ht?dr:s),this.ended=!0,!1;break}}return!0};xe.prototype.onData=function(t){this.chunks.push(t)};xe.prototype.onEnd=function(t){if(t===Ht)if(this.options.to==="string")this.result=this.chunks.join("");else this.result=Fe.flattenChunks(this.chunks);this.chunks=[],this.err=t,this.msg=this.strm.msg};function Kn(t,n){let e=new xe(n);if(e.push(t,!0),e.err)throw e.msg||It[e.err];return e.result}function Cl(t,n){return n=n||{},n.raw=!0,Kn(t,n)}var Nl=xe,Il=Kn,Ul=Cl,Ml=Kn,Bl=Kt,Dl={Inflate:Nl,inflate:Il,inflateRaw:Ul,ungzip:Ml,constants:Bl},{Deflate:Qc,deflate:Ll,deflateRaw:tf,gzip:ef}=Za,{Inflate:zl,inflate:Fl,inflateRaw:nf,ungzip:rf}=Dl;var Gr=Ll;var Vn=zl,Yr=Fl;var qr=[];for(let t=0;t<256;t++){let n=t;for(let e=0;e<8;e++)if(n&1)n=3988292384^n>>>1;else n=n>>>1;qr[t]=n}var Jr=4294967295;function $l(t,n,e){let i=t;for(let r=0;r<e;r++)i=qr[(i^n[r])&255]^i>>>8;return i}function Qr(t,n){return($l(Jr,t,n)^Jr)>>>0}function Gn(t,n,e){let i=t.readUint32(),r=Qr(new Uint8Array(t.buffer,t.byteOffset+t.offset-n-4,n),n);if(r!==i)throw Error(`CRC mismatch for chunk ${e}. Expected ${i}, found ${r}`)}function wt(t,n){t.writeUint32(Qr(new Uint8Array(t.buffer,t.byteOffset+t.offset-n,n),n))}function Pe(t,n,e){for(let i=0;i<e;i++)n[i]=t[i]}function je(t,n,e,i){let r=0;for(;r<i;r++)n[r]=t[r];for(;r<e;r++)n[r]=t[r]+n[r-i]&255}function He(t,n,e,i){let r=0;if(e.length===0)for(;r<i;r++)n[r]=t[r];else for(;r<i;r++)n[r]=t[r]+e[r]&255}function Ze(t,n,e,i,r){let s=0;if(e.length===0){for(;s<r;s++)n[s]=t[s];for(;s<i;s++)n[s]=t[s]+(n[s-r]>>1)&255}else{for(;s<r;s++)n[s]=t[s]+(e[s]>>1)&255;for(;s<i;s++)n[s]=t[s]+(n[s-r]+e[s]>>1)&255}}function Xe(t,n,e,i,r){let s=0;if(e.length===0){for(;s<r;s++)n[s]=t[s];for(;s<i;s++)n[s]=t[s]+n[s-r]&255}else{for(;s<r;s++)n[s]=t[s]+e[s]&255;for(;s<i;s++)n[s]=t[s]+Pl(n[s-r],e[s],e[s-r])&255}}function Pl(t,n,e){let i=t+n-e,r=Math.abs(i-t),s=Math.abs(i-n),l=Math.abs(i-e);if(r<=s&&r<=l)return t;else if(s<=l)return n;else return e}function ts(t,n,e,i,r,s){switch(t){case 0:Pe(n,e,r);break;case 1:je(n,e,r,s);break;case 2:He(n,e,i,r);break;case 3:Ze(n,e,i,r,s);break;case 4:Xe(n,e,i,r,s);break;default:throw Error(`Unsupported filter: ${t}`)}}var jl=new Uint16Array([255]),Hl=new Uint8Array(jl.buffer),Zl=Hl[0]===255;function es(t){let{data:n,width:e,height:i,channels:r,depth:s}=t,l=[{x:0,y:0,xStep:8,yStep:8},{x:4,y:0,xStep:8,yStep:8},{x:0,y:4,xStep:4,yStep:8},{x:2,y:0,xStep:4,yStep:4},{x:0,y:2,xStep:2,yStep:4},{x:1,y:0,xStep:2,yStep:2},{x:0,y:1,xStep:1,yStep:2}],a=Math.ceil(s/8)*r,f=new Uint8Array(i*e*a),o=0;for(let c=0;c<7;c++){let d=l[c],h=Math.ceil((e-d.x)/d.xStep),u=Math.ceil((i-d.y)/d.yStep);if(h<=0||u<=0)continue;let p=h*a,b=new Uint8Array(p);for(let m=0;m<u;m++){let g=n[o++],k=n.subarray(o,o+p);o+=p;let w=new Uint8Array(p);ts(g,k,w,b,p,a),b.set(w);for(let _=0;_<h;_++){let y=d.x+_*d.xStep,E=d.y+m*d.yStep;if(y>=e||E>=i)continue;for(let x=0;x<a;x++)f[(E*e+y)*a+x]=w[_*a+x]}}}if(s===16){let c=new Uint16Array(f.buffer);if(Zl)for(let d=0;d<c.length;d++)c[d]=Xl(c[d]);return c}else return f}function Xl(t){return(t&255)<<8|t>>8&255}var Wl=new Uint16Array([255]),Kl=new Uint8Array(Wl.buffer),Vl=Kl[0]===255,Gl=new Uint8Array(0);function Yn(t){let{data:n,width:e,height:i,channels:r,depth:s}=t,l=Math.ceil(s/8)*r,a=Math.ceil(s/8*r*e),f=new Uint8Array(i*a),o=Gl,c=0,d,h;for(let u=0;u<i;u++){switch(d=n.subarray(c+1,c+1+a),h=f.subarray(u*a,(u+1)*a),n[c]){case 0:Pe(d,h,a);break;case 1:je(d,h,a,l);break;case 2:He(d,h,o,a);break;case 3:Ze(d,h,o,a,l);break;case 4:Xe(d,h,o,a,l);break;default:throw Error(`Unsupported filter: ${n[c]}`)}o=h,c+=a+1}if(s===16){let u=new Uint16Array(f.buffer);if(Vl)for(let p=0;p<u.length;p++)u[p]=Yl(u[p]);return u}else return f}function Yl(t){return(t&255)<<8|t>>8&255}var be=Uint8Array.of(137,80,78,71,13,10,26,10);function ns(t){t.writeBytes(be)}function Jn(t){if(!is(t.readBytes(be.length)))throw Error("wrong PNG signature")}function is(t){if(t.length<be.length)return!1;for(let n=0;n<be.length;n++)if(t[n]!==be[n])return!1;return!0}var qn="tEXt",rs=0,ss=new TextDecoder("latin1");function os(t){if(as(t),t.length===0||t.length>79)throw Error("keyword length must be between 1 and 79")}var Jl=/^[\u0000-\u00FF]*$/;function as(t){if(!Jl.test(t))throw Error("invalid latin1 text")}function ls(t,n,e){let i=Qn(n);t[i]=ql(n,e-i.length-1)}function cs(t,n,e){os(n),as(e);let i=n.length+1+e.length;t.writeUint32(i),t.writeChars(qn),t.writeChars(n),t.writeByte(rs),t.writeChars(e),wt(t,i+4)}function Qn(t){t.mark();while(t.readByte()!==rs);let n=t.offset;t.reset();let e=ss.decode(t.readBytes(n-t.offset-1));return t.skip(1),os(e),e}function ql(t,n){return ss.decode(t.readBytes(n))}var U={UNKNOWN:-1,GREYSCALE:0,TRUECOLOUR:2,INDEXED_COLOUR:3,GREYSCALE_ALPHA:4,TRUECOLOUR_ALPHA:6},Yt={UNKNOWN:-1,DEFLATE:0},ye={UNKNOWN:-1,ADAPTIVE:0},nt={UNKNOWN:-1,NO_INTERLACE:0,ADAM7:1},ke={NONE:0,BACKGROUND:1,PREVIOUS:2},We={SOURCE:0,OVER:1};class Ke extends Rt{_checkCrc;_inflator;_png;_apng;_end;_hasPalette;_palette;_hasTransparency;_transparency;_compressionMethod;_filterMethod;_interlaceMethod;_colorType;_isAnimated;_numberOfFrames;_numberOfPlays;_frames;_writingDataChunks;constructor(t,n={}){super(t);let{checkCrc:e=!1}=n;this._checkCrc=e,this._inflator=new Vn,this._png={width:-1,height:-1,channels:-1,data:new Uint8Array(0),depth:1,text:{}},this._apng={width:-1,height:-1,channels:-1,depth:1,numberOfFrames:1,numberOfPlays:0,text:{},frames:[]},this._end=!1,this._hasPalette=!1,this._palette=[],this._hasTransparency=!1,this._transparency=new Uint16Array(0),this._compressionMethod=Yt.UNKNOWN,this._filterMethod=ye.UNKNOWN,this._interlaceMethod=nt.UNKNOWN,this._colorType=U.UNKNOWN,this._isAnimated=!1,this._numberOfFrames=1,this._numberOfPlays=0,this._frames=[],this._writingDataChunks=!1,this.setBigEndian()}decode(){Jn(this);while(!this._end){let t=this.readUint32(),n=this.readChars(4);this.decodeChunk(t,n)}return this.decodeImage(),this._png}decodeApng(){Jn(this);while(!this._end){let t=this.readUint32(),n=this.readChars(4);this.decodeApngChunk(t,n)}return this.decodeApngImage(),this._apng}decodeChunk(t,n){let e=this.offset;switch(n){case"IHDR":this.decodeIHDR();break;case"PLTE":this.decodePLTE(t);break;case"IDAT":this.decodeIDAT(t);break;case"IEND":this._end=!0;break;case"tRNS":this.decodetRNS(t);break;case"iCCP":this.decodeiCCP(t);break;case qn:ls(this._png.text,this,t);break;case"pHYs":this.decodepHYs();break;default:this.skip(t);break}if(this.offset-e!==t)throw Error(`Length mismatch while decoding chunk ${n}`);if(this._checkCrc)Gn(this,t+4,n);else this.skip(4)}decodeApngChunk(t,n){let e=this.offset;if(n!=="fdAT"&&n!=="IDAT"&&this._writingDataChunks)this.pushDataToFrame();switch(n){case"acTL":this.decodeACTL();break;case"fcTL":this.decodeFCTL();break;case"fdAT":this.decodeFDAT(t);break;default:this.decodeChunk(t,n),this.offset=e+t;break}if(this.offset-e!==t)throw Error(`Length mismatch while decoding chunk ${n}`);if(this._checkCrc)Gn(this,t+4,n);else this.skip(4)}decodeIHDR(){let t=this._png;t.width=this.readUint32(),t.height=this.readUint32(),t.depth=Ql(this.readUint8());let n=this.readUint8();this._colorType=n;let e;switch(n){case U.GREYSCALE:e=1;break;case U.TRUECOLOUR:e=3;break;case U.INDEXED_COLOUR:e=1;break;case U.GREYSCALE_ALPHA:e=2;break;case U.TRUECOLOUR_ALPHA:e=4;break;case U.UNKNOWN:default:throw Error(`Unknown color type: ${n}`)}if(this._png.channels=e,this._compressionMethod=this.readUint8(),this._compressionMethod!==Yt.DEFLATE)throw Error(`Unsupported compression method: ${this._compressionMethod}`);this._filterMethod=this.readUint8(),this._interlaceMethod=this.readUint8()}decodeACTL(){this._numberOfFrames=this.readUint32(),this._numberOfPlays=this.readUint32(),this._isAnimated=!0}decodeFCTL(){let t={sequenceNumber:this.readUint32(),width:this.readUint32(),height:this.readUint32(),xOffset:this.readUint32(),yOffset:this.readUint32(),delayNumber:this.readUint16(),delayDenominator:this.readUint16(),disposeOp:this.readUint8(),blendOp:this.readUint8(),data:new Uint8Array(0)};this._frames.push(t)}decodePLTE(t){if(t%3!==0)throw RangeError(`PLTE field length must be a multiple of 3. Got ${t}`);let n=t/3;this._hasPalette=!0;let e=[];this._palette=e;for(let i=0;i<n;i++)e.push([this.readUint8(),this.readUint8(),this.readUint8()])}decodeIDAT(t){this._writingDataChunks=!0;let n=t,e=this.offset+this.byteOffset;if(this._inflator.push(new Uint8Array(this.buffer,e,n)),this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);this.skip(t)}decodeFDAT(t){this._writingDataChunks=!0;let n=t,e=this.offset+this.byteOffset;if(e+=4,n-=4,this._inflator.push(new Uint8Array(this.buffer,e,n)),this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);this.skip(t)}decodetRNS(t){switch(this._colorType){case U.GREYSCALE:case U.TRUECOLOUR:{if(t%2!==0)throw RangeError(`tRNS chunk length must be a multiple of 2. Got ${t}`);if(t/2>this._png.width*this._png.height)throw Error(`tRNS chunk contains more alpha values than there are pixels (${t/2} vs ${this._png.width*this._png.height})`);this._hasTransparency=!0,this._transparency=new Uint16Array(t/2);for(let n=0;n<t/2;n++)this._transparency[n]=this.readUint16();break}case U.INDEXED_COLOUR:{if(t>this._palette.length)throw Error(`tRNS chunk contains more alpha values than there are palette colors (${t} vs ${this._palette.length})`);let n=0;for(;n<t;n++){let e=this.readByte();this._palette[n].push(e)}for(;n<this._palette.length;n++)this._palette[n].push(255);break}case U.UNKNOWN:case U.GREYSCALE_ALPHA:case U.TRUECOLOUR_ALPHA:default:throw Error(`tRNS chunk is not supported for color type ${this._colorType}`)}}decodeiCCP(t){let n=Qn(this),e=this.readUint8();if(e!==Yt.DEFLATE)throw Error(`Unsupported iCCP compression method: ${e}`);let i=this.readBytes(t-n.length-2);this._png.iccEmbeddedProfile={name:n,profile:Yr(i)}}decodepHYs(){let t=this.readUint32(),n=this.readUint32(),e=this.readByte();this._png.resolution={x:t,y:n,unit:e}}decodeApngImage(){this._apng.width=this._png.width,this._apng.height=this._png.height,this._apng.channels=this._png.channels,this._apng.depth=this._png.depth,this._apng.numberOfFrames=this._numberOfFrames,this._apng.numberOfPlays=this._numberOfPlays,this._apng.text=this._png.text,this._apng.resolution=this._png.resolution;for(let t=0;t<this._numberOfFrames;t++){let n={sequenceNumber:this._frames[t].sequenceNumber,delayNumber:this._frames[t].delayNumber,delayDenominator:this._frames[t].delayDenominator,data:this._apng.depth===8?new Uint8Array(this._apng.width*this._apng.height*this._apng.channels):new Uint16Array(this._apng.width*this._apng.height*this._apng.channels)},e=this._frames.at(t);if(e){if(e.data=Yn({data:e.data,width:e.width,height:e.height,channels:this._apng.channels,depth:this._apng.depth}),this._hasPalette)this._apng.palette=this._palette;if(this._hasTransparency)this._apng.transparency=this._transparency;if(t===0||e.xOffset===0&&e.yOffset===0&&e.width===this._png.width&&e.height===this._png.height)n.data=e.data;else{let i=this._apng.frames.at(t-1);this.disposeFrame(e,i,n),this.addFrameDataToCanvas(n,e)}this._apng.frames.push(n)}}return this._apng}disposeFrame(t,n,e){switch(t.disposeOp){case ke.NONE:break;case ke.BACKGROUND:for(let i=0;i<this._png.height;i++)for(let r=0;r<this._png.width;r++){let s=(i*t.width+r)*this._png.channels;for(let l=0;l<this._png.channels;l++)e.data[s+l]=0}break;case ke.PREVIOUS:e.data.set(n.data);break;default:throw Error("Unknown disposeOp")}}addFrameDataToCanvas(t,n){let e=1<<this._png.depth,i=(r,s)=>{let l=((r+n.yOffset)*this._png.width+n.xOffset+s)*this._png.channels,a=(r*n.width+s)*this._png.channels;return{index:l,frameIndex:a}};switch(n.blendOp){case We.SOURCE:for(let r=0;r<n.height;r++)for(let s=0;s<n.width;s++){let{index:l,frameIndex:a}=i(r,s);for(let f=0;f<this._png.channels;f++)t.data[l+f]=n.data[a+f]}break;case We.OVER:for(let r=0;r<n.height;r++)for(let s=0;s<n.width;s++){let{index:l,frameIndex:a}=i(r,s);for(let f=0;f<this._png.channels;f++){let o=n.data[a+this._png.channels-1]/e,c=f%(this._png.channels-1)===0?1:n.data[a+f],d=Math.floor(o*c+(1-o)*t.data[l+f]);t.data[l+f]+=d}}break;default:throw Error("Unknown blendOp")}}decodeImage(){if(this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);let t=this._isAnimated?(this._frames?.at(0)).data:this._inflator.result;if(this._filterMethod!==ye.ADAPTIVE)throw Error(`Filter method ${this._filterMethod} not supported`);if(this._interlaceMethod===nt.NO_INTERLACE)this._png.data=Yn({data:t,width:this._png.width,height:this._png.height,channels:this._png.channels,depth:this._png.depth});else if(this._interlaceMethod===nt.ADAM7)this._png.data=es({data:t,width:this._png.width,height:this._png.height,channels:this._png.channels,depth:this._png.depth});else throw Error(`Interlace method ${this._interlaceMethod} not supported`);if(this._hasPalette)this._png.palette=this._palette;if(this._hasTransparency)this._png.transparency=this._transparency}pushDataToFrame(){let t=this._inflator.result,n=this._frames.at(-1);if(n)n.data=t;else this._frames.push({sequenceNumber:0,width:this._png.width,height:this._png.height,xOffset:0,yOffset:0,delayNumber:0,delayDenominator:0,disposeOp:ke.NONE,blendOp:We.SOURCE,data:t});this._inflator=new Vn,this._writingDataChunks=!1}}function Ql(t){if(t!==1&&t!==2&&t!==4&&t!==8&&t!==16)throw Error(`invalid bit depth: ${t}`);return t}var tc={level:3};class Ve extends Rt{_png;_zlibOptions;_colorType;_interlaceMethod;constructor(t,n={}){super();this._colorType=U.UNKNOWN,this._zlibOptions={...tc,...n.zlib},this._png=this._checkData(t),this._interlaceMethod=(n.interlace==="Adam7"?nt.ADAM7:nt.NO_INTERLACE)??nt.NO_INTERLACE,this.setBigEndian()}encode(){if(ns(this),this.encodeIHDR(),this._png.palette){if(this.encodePLTE(),this._png.palette[0].length===4)this.encodeTRNS()}if(this.encodeData(),this._png.text)for(let[t,n]of Object.entries(this._png.text))cs(this,t,n);return this.encodeIEND(),this.toArray()}encodeIHDR(){this.writeUint32(13),this.writeChars("IHDR"),this.writeUint32(this._png.width),this.writeUint32(this._png.height),this.writeByte(this._png.depth),this.writeByte(this._colorType),this.writeByte(Yt.DEFLATE),this.writeByte(ye.ADAPTIVE),this.writeByte(this._interlaceMethod),wt(this,17)}encodeIEND(){this.writeUint32(0),this.writeChars("IEND"),wt(this,4)}encodePLTE(){let t=this._png.palette?.length*3;this.writeUint32(t),this.writeChars("PLTE");for(let n of this._png.palette)this.writeByte(n[0]),this.writeByte(n[1]),this.writeByte(n[2]);wt(this,4+t)}encodeTRNS(){let t=this._png.palette.filter((n)=>n.at(-1)!==255);this.writeUint32(t.length),this.writeChars("tRNS");for(let n of t)this.writeByte(n.at(-1));wt(this,4+t.length)}encodeIDAT(t){this.writeUint32(t.length),this.writeChars("IDAT"),this.writeBytes(t),wt(this,t.length+4)}encodeData(){let{width:t,height:n,channels:e,depth:i,data:r}=this._png,s=i<=8?Math.ceil(t*i/8)*e:Math.ceil(t*i/8*e/2),l=new Rt().setBigEndian(),a=0;if(this._interlaceMethod===nt.NO_INTERLACE)for(let c=0;c<n;c++)if(l.writeByte(0),i===16)a=rc(r,l,s,a);else a=nc(r,l,s,a);else if(this._interlaceMethod===nt.ADAM7)a=ic(this._png,r,l,a);let f=l.toArray(),o=Gr(f,this._zlibOptions);this.encodeIDAT(o)}_checkData(t){let{colorType:n,channels:e,depth:i}=ec(t,t.palette),r={width:fs(t.width,"width"),height:fs(t.height,"height"),channels:e,data:t.data,depth:i,text:t.text,palette:t.palette};this._colorType=n;let s=i<8?Math.ceil(r.width*i/8)*r.height*e:r.width*r.height*e;if(r.data.length!==s)throw RangeError(`wrong data size. Found ${r.data.length}, expected ${s}`);return r}}function fs(t,n){if(Number.isInteger(t)&&t>0)return t;throw TypeError(`${n} must be a positive integer`)}function ec(t,n){let{channels:e=4,depth:i=8}=t;if(e!==4&&e!==3&&e!==2&&e!==1)throw RangeError(`unsupported number of channels: ${e}`);let r={channels:e,depth:i,colorType:U.UNKNOWN};switch(e){case 4:r.colorType=U.TRUECOLOUR_ALPHA;break;case 3:r.colorType=U.TRUECOLOUR;break;case 1:if(n)r.colorType=U.INDEXED_COLOUR;else r.colorType=U.GREYSCALE;break;case 2:r.colorType=U.GREYSCALE_ALPHA;break;default:throw Error("unsupported number of channels")}return r}function nc(t,n,e,i){for(let r=0;r<e;r++)n.writeByte(t[i++]);return i}function ic(t,n,e,i){let r=[{x:0,y:0,xStep:8,yStep:8},{x:4,y:0,xStep:8,yStep:8},{x:0,y:4,xStep:4,yStep:8},{x:2,y:0,xStep:4,yStep:4},{x:0,y:2,xStep:2,yStep:4},{x:1,y:0,xStep:2,yStep:2},{x:0,y:1,xStep:1,yStep:2}],{width:s,height:l,channels:a,depth:f}=t,o=0;if(f===16)o=a*f/8/2;else o=a*f/8;for(let c=0;c<7;c++){let d=r[c],h=Math.floor((s-d.x+d.xStep-1)/d.xStep),u=Math.floor((l-d.y+d.yStep-1)/d.yStep);if(h<=0||u<=0)continue;let p=h*o;for(let b=0;b<u;b++){let m=d.y+b*d.yStep,g=f<=8?new Uint8Array(p):new Uint16Array(p),k=0;for(let w=0;w<h;w++){let _=d.x+w*d.xStep;if(_<s&&m<l){let y=(m*s+_)*o;for(let E=0;E<o;E++)g[k++]=n[y+E]}}if(e.writeByte(0),f===8)e.writeBytes(g);else if(f===16)for(let w of g)e.writeByte(w>>8&255),e.writeByte(w&255)}}return i}function rc(t,n,e,i){for(let r=0;r<e;r++)n.writeUint16(t[i++]);return i}var us;(function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.METRE=1]="METRE"})(us||(us={}));function hs(t,n){return new Ke(t,n).decode()}function ti(t,n){return new Ve(t,n).encode()}var gs=Qs(ps(),1);function _s(t,n){if(!t||!n)throw Error("that picture is empty");if(t*n>2000000)throw Error("that picture is "+t+" x "+n+", more than the 2 million pixels this plugin can hold at once; use a smaller one")}function ms(t){if(t[0]===71){let o=new gs.GifReader(t),{width:c,height:d}=o;_s(c,d);let h=new Uint8Array(c*d*4);return o.decodeAndBlitFrameRGBA(0,h),{width:c,height:d,data:h}}let n=new DataView(t.buffer,t.byteOffset,t.byteLength);_s(n.getUint32(16),n.getUint32(20));let{width:e,height:i,channels:r,depth:s,data:l,palette:a}=hs(t);if(r===4&&s===8)return{width:e,height:i,data:l};let f=new Uint8Array(e*i*4);for(let o=0;o<e*i;o++){let c=o*r;if(a){let h=s===8?l[o]:l[o*s>>3]>>8-s-o*s%8&(1<<s)-1,[u,p,b,m=255]=a[h];f.set([u,p,b,m],o*4);continue}let d=s===16?256:1;f[o*4]=l[c]/d,f[o*4+1]=l[c+(r>=3?1:0)]/d,f[o*4+2]=l[c+(r>=3?2:0)]/d,f[o*4+3]=r%2?255:l[c+r-1]/d}return{width:e,height:i,data:f}}var ws={settings:[{key:"size",type:"integer",default:32},{key:"speed",type:"integer",default:10},{key:"fps",type:"integer",default:10},{key:"fur_color",type:"string",default:"#ffffff"},{key:"outline_color",type:"string",default:"#000000"},{key:"pet",type:"bool",default:!1}]};class ut{values;index=0;constructor(t){this.values=t}[Symbol.iterator](){return this.remaining()[Symbol.iterator]()}remaining(){return this.values.slice(this.index)}next(){return this.values[this.index++]}count(){return Math.max(this.values.length-this.index,0)}take(t){return Ge(this.values.slice(this.index,t<0?t:this.index+t))}}function cc(t){return t==null?[]:t instanceof ut?t.remaining():Array.isArray(t)?t:ArrayBuffer.isView(t)?Array.from(t):[t]}function Ge(t){return t instanceof ut?t:new ut(hc(t)?Object.entries(t):cc(t))}var fc=(t)=>t instanceof ut?t.remaining():[...t];var uc=(t)=>fc(t).join("");function ve(t){if(t instanceof RegExp)return new RegExp(t.source,t.flags);if(t==null||typeof t!=="object"||t instanceof ut)return t;if(ArrayBuffer.isView(t))return t.slice();if(Array.isArray(t))return t.map(ve);let n=Object.create(Object.getPrototypeOf(t));for(let e of Object.keys(t))Object.defineProperty(n,e,{value:ve(t[e]),writable:!0,configurable:!0,enumerable:!0});return n}var Lt=(t,n)=>t===n||(ArrayBuffer.isView(t)||ArrayBuffer.isView(n))&&t?.length===n?.length&&t?.every((e,i)=>e===n[i])||t==null&&n==null||t!=null&&n!=null&&typeof t==="object"&&typeof n==="object"&&Array.isArray(t)===Array.isArray(n)&&Object.keys(t).length===Object.keys(n).length&&Object.keys(t).every((e)=>Jt(n,e)&&Lt(t[e],n[e])),Jt=(t,n)=>t!=null&&Object.hasOwn(t,n),hc=(t)=>t!=null&&typeof t==="object"&&!Array.isArray(t)&&!ArrayBuffer.isView(t);var xs=(t)=>({failure:t}),bs=(t)=>Jt(t,"failure"),ys=(t)=>bs(t)?void 0:t;function dc(t,n){if(t instanceof ut)return Ge(t.remaining().map((e)=>n(e)));return t==null||bs(t)?t:n(t)}var ks=dc;function vs(t,n){if(t instanceof ut)return Ge(t.remaining().filter(n));return t!=null&&n(t)?t:void 0}function Ye(t,n){if(t==null)return;if(n?.start!=null&&n[Symbol.iterator])return n.start>=0&&n.start<=t.length&&(n.end??0)<=t.length?t.slice(n.start,n.end):void 0;if(Jt(t,n))return t[n]}function it(t){return t instanceof ut?uc(t):typeof t==="string"?t:typeof t?.start==="function"?t.text:void 0}var Te=(t)=>Array.isArray(t)?t:void 0;var qt=(t)=>typeof t==="number"&&Number.isInteger(t)&&t>=0?t:void 0;function ni(t){try{return JSON.parse(String(t))}catch(n){return xs(String(n))}}function ii(t,n){if(n==="0<3")return String(t).padEnd(3,"0");if(n==="+")return(Number(t)>=0?"+":"")+t;if(n==="?")return JSON.stringify(t);let e=/^0?(\d*)(?:\.(\d+))?([xXb]?)$/.exec(n);if(!e)return String(t);let i=e[3]?Number(t).toString(e[3]==="b"?2:16):e[2]?Number(t).toFixed(Number(e[2])):String(t);return(e[3]==="X"?i.toUpperCase():i).padStart(Number(e[1]),n.startsWith("0")?"0":" ")}var rt=(t)=>typeof t==="string"&&[...t].length===1?t.codePointAt(0)??0:Math.trunc(Number(t)),{MAX_SAFE_INTEGER:Gf,MIN_SAFE_INTEGER:Yf}=Number;var ri=(t)=>t!=null&&/^[+-]?\d+$/.test(t)?Number(t):void 0,Ts=(t)=>t!==""&&Number.isFinite(+t)?+t:void 0,As=(t,n)=>{let e=parseInt(String(t),n);return Number.isNaN(e)?void 0:e};var zt=(t,n,e)=>Math.min(e,Math.max(n,t));var Jf=String.fromCodePoint;function pc(t,n){return typeof t==="function"?t(n):Array.isArray(t)?t.includes(n):t===n}var Qt=(t,n)=>typeof t!=="string"&&typeof n!=="function"?n.every((e,i)=>t[i]===e):typeof n==="string"?t.startsWith(n):pc(n,t[0]);function Ae(t,n){if(!Qt(t,n))return;let e=typeof n==="function"||typeof t==="string"&&Array.isArray(n)?1:n.length;return t.slice(e)}function Es(t){let n=typeof t==="string"?Re(t):t;return(n instanceof Uint8Array?n:new Uint8Array(n)).toBase64()}function Je(t){if(typeof t!=="string"||/\s/.test(t))return;try{return Uint8Array.fromBase64(t)}catch(n){if(!(n instanceof SyntaxError))throw n}}var qe=(t)=>{let n=0;for(let e of t)n=n*256+e;return n},si=(t)=>qe([...t].reverse());var Ss=(t)=>Ai(t,"warn");function Rs(t,n){let e=[];for(let i=0;i<t.length;i+=n)e.push(t.slice(i,i+n));return Ge(e)}class ai{defaults=new Map;kinds=new Map;values=new Map;storage;pending=new Map;watch;load(t){for(let e of t.settings??[]){let i=e.options?.[0],r=e.type==="select"?i&&typeof i==="object"&&"value"in i?i.value:i:e.type==="bool"?!1:e.type==="list"?[]:["integer","number"].includes(e.type)?e.min??0:"";this.defaults.set(e.key,e.default??r??null),this.kinds.set(e.key,e.type)}let n=dt("settings.on_change");if(n!=="unsupported"&&"pending"in n)this.watch=n.pending.tag}absorb({results:t}){let n=[],e=[];for(let{call:i,answer:r}of t){let s=String(i);if(s===this.watch){if(r!=="unsupported"&&"ok"in r){let l=r.ok;for(let[a,f]of Object.entries(l?.changed??{}))this.values.set(a,f),n.push(a)}}else if(this.pending.has(s))e.push([this.pending.get(s),r]),this.pending.delete(s)}return{settings:n,replies:e,touched:()=>n.length>0}}ask(t,n,e){let i=dt(t,n);if(i!=="unsupported"&&"pending"in i){this.pending.set(i.pending.tag,e);return}return i}read_all(){for(let t of this.defaults.keys())this.setting(t)}setting(t){if(!this.values.has(t)){let n=dt("settings.get",{key:t});if(n!=="unsupported"&&"ok"in n&&n.ok!=null)this.values.set(t,n.ok)}return this.values.get(t)??this.defaults.get(t)}declares(t){return this.defaults.has(t)}default_of(t){return this.defaults.get(t)}kind_of(t){return this.kinds.get(t)}string(t){let n=this.setting(t);return typeof n==="string"||typeof n==="number"?String(n):""}set(t,n){this.values.set(t,n),Z("settings.set",{key:t,value:n})}boolean(t){return this.setting(t)===!0}}function li(t){return t.storage??=new Map}function ci(t,n){let e=li(t);if(!e.has(n)){let i=dt("storage.get",{key:n});if(i!=="unsupported"&&"ok"in i)e.set(n,i.ok)}return ve(e.get(n))??void 0}function Os(t,n,e){li(t).set(n,ve(e)),Z("storage.set",{key:n,value:e})}function Cs(t,n){li(t).set(n,null),Z("storage.delete",{key:n})}function _c(t,n){return Number(t.setting(n))||0}function Qe(t,n){return Math.round(_c(t,n))}function Ns(){let t=dt("app.now");return t!=="unsupported"&&"ok"in t?t.ok:0}function Is(t){let n=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t.trim())?.[1];if(!n)return;return parseInt(n.length===3?n.replace(/./g,"$&$&"):n,16)}function Us(t){return{rows:[...t]}}function P(t){return{cells:[...t]}}function ui(t,n){return{kind:t,text:K(n,4000)}}function hi(t){return ui("muted",t)}function Ms(t){return ui("heading",t)}function Bs(t,n,e){return{kind:"input",id:t,text:K(n,64),value:e}}function tn(t,n,e,i,r,s){return{kind:"number",id:t,text:K(n,64),value:yc(e),min:i,max:r,step:s}}function bc(t,n){return{kind:"color",id:t,value:en(n)??""}}function di(t,n,e,i){return Ee(t,n,bc(e,i))}function en(t){if(typeof t!=="string")return;let n=Is(t);return n==null?void 0:"#"+n.toString(16).padStart(6,"0")}function yc(t){return String(t)}function Ds(t,n){return{kind:"grid",columns:zt(t,1,8),cells:[...n]}}function Ls(t){return ui("caption",t)}function Ee(t,n,e){return kc(t,n,[e])}function kc(t,n,e){return{kind:"setting",text:K(t,200),description:K(n,600),cells:[...e]}}function zs(t,n,e,i){return{kind:"toggle",id:t,text:K(n,200),description:K(e,600),checked:i}}function Fs(t,n,e){return{kind:"empty",icon:t,text:K(n,200),description:K(e,600)}}function K(t,n){if(t==null||t.length<=n)return t;let e=0,i=0;for(let r of t){if(++e>n)return t.slice(0,i)+"…";if(e<n)i+=r.length}return t}function $s(t,n){Z("ui.set_slot",{slot:t,tree:n})}function pi(t){Z("ui.toast",{text:K(t,400)})}var _i=`{
 "groups": [
  {
   "group": "unix",
   "title": "Unix oneko",
   "asset": "atlas-unix",
   "variants": [
    {
     "key": "unix.bsd",
     "name": "BSD daemon",
     "at": [
      0,
      0
     ]
    },
    {
     "key": "unix.sakura",
     "name": "Sakura",
     "at": [
      256,
      0
     ]
    },
    {
     "key": "unix.tomoyo",
     "name": "Tomoyo",
     "at": [
      512,
      0
     ]
    }
   ]
  },
  {
   "group": "spicetify",
   "title": "spicetify-oneko",
   "asset": "atlas-spicetify",
   "variants": [
    {
     "key": "spicetify.maia",
     "name": "Maia",
     "at": [
      0,
      0
     ]
    },
    {
     "key": "spicetify.vaporwave",
     "name": "Vaporwave",
     "at": [
      256,
      0
     ]
    }
   ]
  },
  {
   "group": "nekots",
   "title": "neko-ts",
   "asset": "atlas-nekots",
   "variants": [
    {
     "key": "nekots.ace",
     "name": "Ace",
     "at": [
      0,
      0
     ]
    },
    {
     "key": "nekots.air",
     "name": "Air",
     "at": [
      256,
      0
     ]
    },
    {
     "key": "nekots.black",
     "name": "Black",
     "at": [
      512,
      0
     ]
    },
    {
     "key": "nekots.blue",
     "name": "Blue",
     "at": [
      768,
      0
     ]
    },
    {
     "key": "nekots.calico",
     "name": "Calico",
     "at": [
      1024,
      0
     ]
    },
    {
     "key": "nekots.colourful",
     "name": "Colourful",
     "at": [
      1280,
      0
     ]
    },
    {
     "key": "nekots.dave",
     "name": "Dave",
     "at": [
      1536,
      0
     ]
    },
    {
     "key": "nekots.dog",
     "name": "Dog",
     "at": [
      1792,
      0
     ]
    },
    {
     "key": "nekots.earth",
     "name": "Earth",
     "at": [
      0,
      128
     ]
    },
    {
     "key": "nekots.fancy",
     "name": "Fancy",
     "at": [
      256,
      128
     ]
    },
    {
     "key": "nekots.fire",
     "name": "Fire",
     "at": [
      512,
      128
     ]
    },
    {
     "key": "nekots.ghetto",
     "name": "Ghetto",
     "at": [
      768,
      128
     ]
    },
    {
     "key": "nekots.ghost",
     "name": "Ghost",
     "at": [
      1024,
      128
     ]
    },
    {
     "key": "nekots.jess",
     "name": "Jess",
     "at": [
      1280,
      128
     ]
    },
    {
     "key": "nekots.lucky",
     "name": "Lucky",
     "at": [
      1536,
      128
     ]
    },
    {
     "key": "nekots.lucy",
     "name": "Lucy",
     "at": [
      1792,
      128
     ]
    },
    {
     "key": "nekots.marmalade",
     "name": "Marmalade",
     "at": [
      0,
      256
     ]
    },
    {
     "key": "nekots.mermaid",
     "name": "Mermaid",
     "at": [
      256,
      256
     ]
    },
    {
     "key": "nekots.mike",
     "name": "Mike",
     "at": [
      512,
      256
     ]
    },
    {
     "key": "nekots.moka",
     "name": "Moka",
     "at": [
      768,
      256
     ]
    },
    {
     "key": "nekots.neko",
     "name": "Neko",
     "at": [
      1024,
      256
     ]
    },
    {
     "key": "nekots.neon",
     "name": "Neon",
     "at": [
      1280,
      256
     ]
    },
    {
     "key": "nekots.orange",
     "name": "Orange",
     "at": [
      1536,
      256
     ]
    },
    {
     "key": "nekots.peach",
     "name": "Peach",
     "at": [
      1792,
      256
     ]
    },
    {
     "key": "nekots.pink",
     "name": "Pink",
     "at": [
      0,
      384
     ]
    },
    {
     "key": "nekots.rainbow",
     "name": "Rainbow",
     "at": [
      256,
      384
     ]
    },
    {
     "key": "nekots.robot",
     "name": "Robot",
     "at": [
      512,
      384
     ]
    },
    {
     "key": "nekots.royal",
     "name": "Royal",
     "at": [
      768,
      384
     ]
    },
    {
     "key": "nekots.silversky",
     "name": "Silversky",
     "at": [
      1024,
      384
     ]
    },
    {
     "key": "nekots.socks",
     "name": "Socks",
     "at": [
      1280,
      384
     ]
    },
    {
     "key": "nekots.spirit",
     "name": "Spirit",
     "at": [
      1536,
      384
     ]
    },
    {
     "key": "nekots.tabby",
     "name": "Tabby",
     "at": [
      1792,
      384
     ]
    },
    {
     "key": "nekots.usa",
     "name": "Usa",
     "at": [
      0,
      512
     ]
    },
    {
     "key": "nekots.valentine",
     "name": "Valentine",
     "at": [
      256,
      512
     ]
    },
    {
     "key": "nekots.water",
     "name": "Water",
     "at": [
      512,
      512
     ]
    }
   ]
  },
  {
   "group": "onekodb",
   "title": "oneko_db",
   "asset": "atlas-onekodb",
   "variants": [
    {
     "key": "onekodb.ace",
     "name": "Ace",
     "at": [
      0,
      0
     ]
    },
    {
     "key": "onekodb.black",
     "name": "Black",
     "at": [
      256,
      0
     ]
    },
    {
     "key": "onekodb.bunny",
     "name": "Bunny",
     "at": [
      512,
      0
     ]
    },
    {
     "key": "onekodb.calico",
     "name": "Calico",
     "at": [
      768,
      0
     ]
    },
    {
     "key": "onekodb.default",
     "name": "Default",
     "at": [
      1024,
      0
     ]
    },
    {
     "key": "onekodb.eevee",
     "name": "Eevee",
     "at": [
      1280,
      0
     ]
    },
    {
     "key": "onekodb.esmeralda",
     "name": "Esmeralda",
     "at": [
      1536,
      0
     ]
    },
    {
     "key": "onekodb.fox",
     "name": "Fox",
     "at": [
      1792,
      0
     ]
    },
    {
     "key": "onekodb.ghost",
     "name": "Ghost",
     "at": [
      0,
      128
     ]
    },
    {
     "key": "onekodb.gray",
     "name": "Gray",
     "at": [
      256,
      128
     ]
    },
    {
     "key": "onekodb.jess",
     "name": "Jess",
     "at": [
      512,
      128
     ]
    },
    {
     "key": "onekodb.kina",
     "name": "Kina",
     "at": [
      768,
      128
     ]
    },
    {
     "key": "onekodb.lucy",
     "name": "Lucy",
     "at": [
      1024,
      128
     ]
    },
    {
     "key": "onekodb.maia",
     "name": "Maia",
     "at": [
      1280,
      128
     ]
    },
    {
     "key": "onekodb.maria",
     "name": "Maria",
     "at": [
      1536,
      128
     ]
    },
    {
     "key": "onekodb.mike",
     "name": "Mike",
     "at": [
      1792,
      128
     ]
    },
    {
     "key": "onekodb.silver",
     "name": "Silver",
     "at": [
      0,
      256
     ]
    },
    {
     "key": "onekodb.silversky",
     "name": "Silversky",
     "at": [
      256,
      256
     ]
    },
    {
     "key": "onekodb.snuupy",
     "name": "Snuupy",
     "at": [
      512,
      256
     ]
    },
    {
     "key": "onekodb.spirit",
     "name": "Spirit",
     "at": [
      768,
      256
     ]
    },
    {
     "key": "onekodb.tora",
     "name": "Tora",
     "at": [
      1024,
      256
     ]
    },
    {
     "key": "onekodb.valentine",
     "name": "Valentine",
     "at": [
      1280,
      256
     ]
    }
   ]
  }
 ]
}
`;function Tc(){let n=[["Classic",[["classic.neko","Neko","asset:oneko.gif"],["classic.tora","Tora","asset:sheets/tora.png"],["classic.dog","Dog","asset:sheets/dog.png"],["classic.kuroneko","Kuroneko","asset:sheets/kuroneko.png"],["custom","Your own","asset:sheets/custom.png"]].map((i)=>{let r=i[0],s=i[1],l=i[2];return Object.assign(new gi,{key:r,name:s,src:l,origin:[0,0],source:"Classic"})})]],e=ni(_i)??void 0;for(let i of Te(e?.groups)??[]){let r=it(i?.title)??"",s=`asset:sheets/${it(i?.asset)??""}.png`,l=(Te(i?.variants)??[]).map((a)=>Object.assign(new gi,{key:it(a?.key)??"",name:it(a?.name)??"",src:s,origin:[rt(qt(a?.at[0])??0),rt(qt(a?.at[1])??0)],source:r}));n.push([r,l])}return n}function Ac(t){let n=ys(ni(_i));if(n==null)return;let e=Te(n?.groups);if(e==null)return;for(let i of e){let r=Te(i?.variants);if(r==null)return;for(let s of r)if(s?.key===t){let l=s?.at,a=it(i?.asset);if(a==null)return;let f=qt(l[0]);if(f==null)return;let o=qt(l[1]);if(o==null)return;return[a,rt(f),rt(o)]}}return}function Ec(t){return 1000/Math.trunc(zt(t,1,60))}function Sc(t){if(t==="idle")return[[-3,-3]];if(t==="alert")return[[-7,-3]];if(t==="scratchSelf")return[[-5,0],[-6,0],[-7,0]];if(t==="scratchWallN")return[[0,0],[0,-1]];if(t==="scratchWallS")return[[-7,-1],[-6,-2]];if(t==="scratchWallE")return[[-2,-2],[-2,-3]];if(t==="scratchWallW")return[[-4,0],[-4,-1]];if(t==="tired")return[[-3,-2]];if(t==="sleeping")return[[-2,0],[-2,-1]];if(t==="N")return[[-1,-2],[-1,-3]];if(t==="NE")return[[0,-2],[0,-3]];if(t==="E")return[[-3,0],[-3,-1]];if(t==="SE")return[[-5,-1],[-5,-2]];if(t==="S")return[[-6,-3],[-7,-2]];if(t==="SW")return[[-5,-3],[-6,-1]];if(t==="W")return[[-4,-2],[-4,-3]];if(t==="NW")return[[-1,0],[-1,-1]];return[[-3,-3]]}function Rc(t){if(Qt(t,[137,80,78,71,13,10,26,10])&&t.length>=24){let n=qe(t.slice(16,20)),e=qe(t.slice(20,24));return[n,e]}if((Qt(t,vi)||Qt(t,Ti))&&t.length>=10){let n=rt(si([t[6],t[7]])),e=rt(si([t[8],t[9]]));return[n,e]}return}function nn(t){let n=en(t);if(n==null)return;let e=As(n.slice(1),16);if(e==null)return;return[Math.trunc(e>>16),e>>8&255,e&255]}function Oc(t,[n,e],i,r){try{let s=ms(new Uint8Array(t)),l=new Uint8Array(131072);for(let a=0;a<128&&a+e<s.height;a++)for(let f=0;f<256&&f+n<s.width;f++){let o=4*((a+e)*s.width+n+f),c=4*(a*256+f),d=s.data[o],h=s.data[o+1],u=s.data[o+2];l.set(d===h&&h===u&&d===255?i:d===h&&h===u&&!d?r:[d,h,u],c),l[c+3]=s.data[o+3]}return ti({data:l,width:256,height:128,channels:4})}catch(s){Ss("Sheet conversion failed: "+(s instanceof Error?s.message:String(s)));return}}class gi{key="";name="";src="";origin=[];source=""}class rn{seed;constructor(t=1n){this.seed=t}static create(t){return new rn(BigInt(t)|1n)}next(){let t=this.seed;return t=BigInt.asUintN(64,t^t<<13n),t^=t>>7n,this.seed=BigInt.asUintN(64,t^t<<17n),Number(this.seed>>11n)/9007199254740992}}class wi{x=0;y=0;mouse_x=0;mouse_y=0;frame_count=0;idle_time=0;idle_animation=void 0;idle_animation_frame=0;sprite=[];speed=0;random=new rn;static create(t,n){return Object.assign(new wi,{x:32,y:32,mouse_x:0,mouse_y:0,frame_count:0,idle_time:0,idle_animation:void 0,idle_animation_frame:0,sprite:[0,0],speed:n,random:rn.create(t)})}setSprite(t,n){let e=Sc(t);this.sprite=e[Math.trunc(n%rt(e.length))]}resetIdleAnimation(){this.idle_animation=void 0,this.idle_animation_frame=0}idle(t,n){if(this.idle_time+=1,this.idle_time>10&&Math.floor(this.random.next()*200)===0&&this.idle_animation==null){let i=["sleeping","scratchSelf"];if(this.x<32)i.push("scratchWallW");if(this.y<32)i.push("scratchWallN");if(this.x>t-32)i.push("scratchWallE");if(this.y>n-32)i.push("scratchWallS");let r=Math.trunc(Math.floor(this.random.next()*i.length));this.idle_animation=i[Math.min(r,i.length-1)]}let e=this.idle_animation;if(e!=null&&e==="sleeping"){if(this.idle_animation_frame<8)this.setSprite("tired",0);else if(this.setSprite("sleeping",Math.trunc(this.idle_animation_frame/4)),this.idle_animation_frame>192)this.resetIdleAnimation()}else if(e!=null){if(this.setSprite(e,this.idle_animation_frame),this.idle_animation_frame>9)this.resetIdleAnimation()}else{this.setSprite("idle",0);return}this.idle_animation_frame+=1}frame(t,n){this.frame_count+=1;let e=this.x-this.mouse_x,i=this.y-this.mouse_y,r=Math.sqrt(e*e+i*i);if(r<this.speed||r<48){this.idle(t,n);return}if(this.idle_animation=void 0,this.idle_animation_frame=0,this.idle_time>1){this.setSprite("alert",0),this.idle_time=Math.min(this.idle_time,7),this.idle_time-=1;return}let s="";if(i/r>0.5)s+="N";if(i/r<-0.5)s+="S";if(e/r>0.5)s+="W";if(e/r<-0.5)s+="E";let l=this.frame_count;this.setSprite(s,l),this.x-=e/r*this.speed,this.y-=i/r*this.speed,this.x=Math.min(Math.max(this.x,16),t-16),this.y=Math.min(Math.max(this.y,16),n-16)}asleep(){return this.idle_animation==="sleeping"&&this.idle_animation_frame>=8}}var N=new ai,Ft="",xt=[],js=void 0,mi="",te=void 0,Ps=void 0,Hs=void 0,Se=void 0;function Zs(){return zt(Qe(N,"size"),16,128)}function an(){return zt(Qe(N,"speed"),1,100)}function sn(){return zt(Qe(N,"fps"),1,60)}function Xs(){return N.boolean("pet")}function Ws(){return ci(N,"picked")??"classic.neko"}function on(){Nc(),Cc()}function Cc(){let t=nn(N.string("fur_color"))??[255,255,255],n=nn(N.string("outline_color"))??[0,0,0];if(Lt(t,[255,255,255])&&Lt(n,[0,0,0])){Se=void 0;return}let e=`${Ft}|${xt[0]}|${xt[1]}|${ii(t,"?")}|${ii(n,"?")}`,i=Hs;if(i!=null){let[l,a]=i;if(l===e){Ft=a,xt=[0,0];return}}Se=e;let r=Ft,s=N.ask("assets.get",{name:r},`sheet:${e}`);if(s!=null)xi(`sheet:${e}`,s)}function xi(t,n){if(!Jt(n,"ok"))return;let e=n.ok,i=Ae(t,"sheet:");if(i!=null){if(!Lt(Se,i))return;let r=nn(N.string("fur_color"))??[255,255,255],s=nn(N.string("outline_color"))??[0,0,0],l=ks(it(Ye(e,"bytes_base64")),Je);if(l==null)return;let a=l,f=String(i).split("|").slice(1).map((b)=>ri(b)??0),o=[f[0]??0,f[1]??0],c=Oc(a,o,r,s);if(c==null){pi("Couldn't recolour this sheet; showing its own colours");return}let h={bytes_base64:Es(c)},u=`held:${i}`,p=N.ask("overlay.picture",h,u);if(p!=null)xi(u,p)}else{let r=Ae(t,"held:");if(r!=null){let s=it(Ye(e,"image"));if(s==null)return;let l=s;if(Hs=[r,l],Lt(Se,r))Se=void 0,Ft=l,xt=[0,0],ht()}}}function Nc(){xt=[0,0];let t=Ws(),n=Ac(t);if(n!=null){let i=n[0],r=n[1],s=n[2];Ft=i,xt=[r,s];return}let e=Ae(t,"classic.")??t;Ft=Ic(e)}function Ic(t){if(["tora","dog","kuroneko"].includes(t))return t;if(t!=="custom")return"neko";let n=N.ask("assets.get",{name:"custom"},"custom"),e=Jt(n,"ok")?it(Ye(n.ok,"bytes_base64")):void 0,i=e==null?void 0:Je(e),r=i&&Rc(i);if(r?.[0]===256&&r[1]===128)return"custom";let s=r?`, and it is ${r[0]} x ${r[1]}`:"";return pi(`Couldn't use sheets/custom.png: it has to be a 256 x 128 PNG or GIF in oneko.gif's layout${s}; showing the classic cat`),"neko"}function bi(){let t=Tc(),n=Ws(),e=t.find(([,u])=>u.some((p)=>p.key===n)),i=e?.[1].find((u)=>u.key===n),r=e?.[0]??"Classic",s=js??r,l=(u,p)=>[u*32,p*32,32,32],a=(u,p)=>{let[b,m]=p,g=l(b,m),k=g[0],w=g[1],_=g[2],y=g[3];return[u.origin[0]+k,u.origin[1]+w,_,y]},f=(u)=>({kind:"tile",id:`pick.${u.key}`,src:u.src,text:u.name,crop:a(u,[3,3]),hover_crop:a(u,[3,0]),pixelated:!0,width:80,selected:u.key===n}),o=[];if(i!=null)o.push(P([{kind:"image",src:i.src,crop:a(i,[7,3]),pixelated:!0,width:96,height:96,text:i.name},Ms(`Chosen: ${i.name}`),hi(i.source)]));o.push(P([Ee("Size","Size in pixels. 32 is the original; other sizes scale its pixels without smoothing.",tn("size","",Zs(),16,128,8))])),o.push(P([Ee("Speed","Pixels a tick. 10 is the original (nekoSpeed).",tn("speed","",an(),1,100,1))])),o.push(P([Ee("Fps","Framerate of your buddy: ticks a second. 10 is oneko.js's pace; Equicord's CursorBuddy starts at 24.",tn("fps","",sn(),1,60,1))])),o.push(P([di("Fur Color","Fur hex color for Oneko","colour.fur",N.string("fur_color"))])),o.push(P([di("Outline Color","Outline hex color for Oneko","colour.outline",N.string("outline_color"))])),o.push(P([zs("pet","Petting","It can be petted: it takes clicks on itself.",Xs())]));let c=t.map((u)=>u[1].length).reduce((u,p)=>u+p,0);o.push(P([Bs("search",`Search ${c} sheets`,mi)]));let d=mi.trim().toLowerCase(),h=(u,p)=>{for(let b of Rs(p,28))u.push(P([Ds(7,b.map((m)=>f(m)))]))};if(d.length===0){let u=t.map((b)=>{let m=b[0];return it(m)});o.push(P([{kind:"select",id:"group",options:u,value:s}]));let p=t.filter((b)=>b[0]===s).flatMap((b)=>b[1]);h(o,p)}else{let u=!1;for(let[p,b]of t){let m=b.filter((g)=>g.name.toLowerCase().includes(d));if(m.length!==0)u=!0,o.push(P([Ls(p)])),h(o,m)}if(!u)o.push(P([Fs("search","No sheet is called that","Try another name.")]))}o.push(P([hi("Each sheet's source and licence: sheets/LICENSE-sheets.txt in the plugin. Your own sheet: replace sheets/custom.png with a 256 x 128 PNG in the same layout.")])),$s("settings.page",Us(o))}function ht(){let t=te;if(t==null)return;let n=Zs(),e=t.asleep()?Math.max(Math.trunc(sn()/2),1):sn(),i={id:"neko",image:Ft,x:t.x-n/2,y:t.y-n/2,width:n,height:n,crop:[rt(xt[0])-t.sprite[0]*32,rt(xt[1])-t.sprite[1]*32,32,32],clickable:Xs()};Z("overlay.set",{sprites:[i],fps:e})}function Uc(){N.load(ws);for(let n of["size","speed","pet"]){let e=vs(ci(N,n),(i)=>i!=null);if(e!=null){if(Lt(N.setting(n),N.default_of(n)))N.set(n,e);Cs(N,n)}}on(),bi();let t=Ns();te=wi.create(t,an()),ht()}function Mc(t){let n=N.absorb(t),e=n.touched();for(let[i,r]of n.replies)xi(i,r);if(e){on(),bi();let i=an(),r=te;if(r!=null)r.speed=i;ht()}}function Bc(t){if(t.kind==="overlay_frame"){let{at_ms:n,pointer:e,width:i,height:r}=t,s=Ec(sn()),l=te;if(l==null)return;if(e!=null){let[o,c]=e;l.mouse_x=o,l.mouse_y=c}let a=Ps??n+s,f=0;while(n>=a&&f<10)l.frame(i,r),a+=s,f+=1;if(n>=a)a=n+s;Ps=a,ht()}else if(t.kind==="widget"&&t.slot==="settings.page"){let{id:n,value:e}=t;if(n==="group")js=e;else if(n==="size"||n==="speed"||n==="fps"){let i=Ts(e.trim());if(i!=null){N.set(n,Math.trunc(Math.round(i)));let r=an(),s=te;if(s!=null)s.speed=r;ht()}}else if(n==="pet")N.set("pet",e==="true"),ht();else if(n==="colour.fur"||n==="colour.outline"){let i=en(e);if(i!=null){let r=n==="colour.fur"?"fur_color":"outline_color";N.set(r,i),on(),ht()}}else if(n==="search")mi=e;else{let i=Ae(n,"pick.");if(i!=null)Os(N,"picked",i),on(),ht()}bi()}else if(t.kind==="overlay_click"){let n=te;if(n!=null)n.resetIdleAnimation(),n.idle_time=0,n.setSprite("alert",0);ht()}}dn({activate:Uc,input:Bc,event(t){if(t.results.length)Mc(t)}});})();

// # Libraries included in the bundle
//
// ## omggif 1.0.10
//
// (c) Dean McNamee <dean@gmail.com>, 2013.
//
// https://github.com/deanm/omggif
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to
// deal in the Software without restriction, including without limitation the
// rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
// sell copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
// FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
// IN THE SOFTWARE.
//
// ## fast-png 6.4.0
//
// MIT License
//
// Copyright (c) 2015 Michaël Zasso
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
//
// ## iobuffer 5.4.0
//
// The MIT License (MIT)
//
// Copyright (c) 2015 Michaël Zasso
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
//
// ## pako 2.2.0
//
// (The MIT License)
//
// Copyright (C) 2014-2017 by Vitaly Puzrin and Andrei Tuputcyn
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
// THE SOFTWARE.
//
//
// // (C) 1995-2013 Jean-loup Gailly and Mark Adler
// // (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
// //
// // This software is provided 'as-is', without any express or implied
// // warranty. In no event will the authors be held liable for any damages
// // arising from the use of this software.
// //
// // Permission is granted to anyone to use this software for any purpose,
// // including commercial applications, and to alter it and redistribute it
// // freely, subject to the following restrictions:
// //
// // 1. The origin of this software must not be misrepresented; you must not
// //   claim that you wrote the original software. If you use this software
// //   in a product, an acknowledgment in the product documentation would be
// //   appreciated but is not required.
// // 2. Altered source versions must be plainly marked as such, and must not be
// //   misrepresented as being the original software.
// // 3. This notice may not be removed or altered from any source distribution.
//
