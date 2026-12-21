(()=>{var $s=Object.create;var{getPrototypeOf:Hs,defineProperty:xi,getOwnPropertyNames:Zs}=Object;var wi=Object.prototype.hasOwnProperty;function js(t){return this[t]}var Ws,Xs,Ks=(t,n,e)=>{var i=t!=null&&typeof t==="object";if(i){var r=n?Ws??=new WeakMap:Xs??=new WeakMap,s=r.get(t);if(s)return s}e=t!=null?$s(Hs(t)):{};let l=n||!t||!t.__esModule||!wi.call(t,"default")?xi(e,"default",{value:t,enumerable:!0}):e;if(t&&typeof t==="object"||typeof t==="function"){for(let a of Zs(t))if(!wi.call(l,a))xi(l,a,{get:js.bind(t,a),enumerable:!0})}if(i)r.set(t,l);return l};var Gs=(t,n)=>()=>(n||t((n={exports:{}}).exports,n),n.exports);var hs=Gs(function(qn){function Ql(t,n,e,s){var r=0,s=s===void 0?{}:s,l=s.loop===void 0?null:s.loop,a=s.palette===void 0?null:s.palette;if(n<=0||e<=0||n>65535||e>65535)throw Error("Width/Height invalid.");function f(m){var _=m.length;if(_<2||_>256||_&_-1)throw Error("Invalid code/color length, must be power of 2 and 2 .. 256.");return _}t[r++]=71,t[r++]=73,t[r++]=70,t[r++]=56,t[r++]=57,t[r++]=97;var o=0,c=0;if(a!==null){var u=f(a);while(u>>=1)++o;if(u=1<<o,--o,s.background!==void 0){if(c=s.background,c>=u)throw Error("Background index out of range.");if(c===0)throw Error("Background index explicitly passed as 0.")}}if(t[r++]=n&255,t[r++]=n>>8&255,t[r++]=e&255,t[r++]=e>>8&255,t[r++]=(a!==null?128:0)|o,t[r++]=c,t[r++]=0,a!==null)for(var d=0,h=a.length;d<h;++d){var p=a[d];t[r++]=p>>16&255,t[r++]=p>>8&255,t[r++]=p&255}if(l!==null){if(l<0||l>65535)throw Error("Loop count invalid.");t[r++]=33,t[r++]=255,t[r++]=11,t[r++]=78,t[r++]=69,t[r++]=84,t[r++]=83,t[r++]=67,t[r++]=65,t[r++]=80,t[r++]=69,t[r++]=50,t[r++]=46,t[r++]=48,t[r++]=3,t[r++]=1,t[r++]=l&255,t[r++]=l>>8&255,t[r++]=0}var y=!1;this.addFrame=function(m,_,k,x,g,b){if(y===!0)--r,y=!1;if(b=b===void 0?{}:b,m<0||_<0||m>65535||_>65535)throw Error("x/y invalid.");if(k<=0||x<=0||k>65535||x>65535)throw Error("Width/Height invalid.");if(g.length<k*x)throw Error("Not enough pixels for the frame size.");var S=!0,w=b.palette;if(w===void 0||w===null)S=!1,w=a;if(w===void 0||w===null)throw Error("Must supply either a local or global palette.");var T=f(w),A=0;while(T>>=1)++A;T=1<<A;var v=b.delay===void 0?0:b.delay,E=b.disposal===void 0?0:b.disposal;if(E<0||E>3)throw Error("Disposal out of range.");var z=!1,Y=0;if(b.transparent!==void 0&&b.transparent!==null){if(z=!0,Y=b.transparent,Y<0||Y>=T)throw Error("Transparent color index.")}if(E!==0||z||v!==0)t[r++]=33,t[r++]=249,t[r++]=4,t[r++]=E<<2|(z===!0?1:0),t[r++]=v&255,t[r++]=v>>8&255,t[r++]=Y,t[r++]=0;if(t[r++]=44,t[r++]=m&255,t[r++]=m>>8&255,t[r++]=_&255,t[r++]=_>>8&255,t[r++]=k&255,t[r++]=k>>8&255,t[r++]=x&255,t[r++]=x>>8&255,t[r++]=S===!0?128|A-1:0,S===!0)for(var G=0,it=w.length;G<it;++G){var V=w[G];t[r++]=V>>16&255,t[r++]=V>>8&255,t[r++]=V&255}return r=tc(t,r,A<2?2:A,g),r},this.end=function(){if(y===!1)t[r++]=59,y=!0;return r},this.getOutputBuffer=function(){return t},this.setOutputBuffer=function(m){t=m},this.getOutputBufferPosition=function(){return r},this.setOutputBufferPosition=function(m){r=m}}function tc(t,n,e,i){t[n++]=e;var r=n++,s=1<<e,l=s-1,a=s+1,f=a+1,o=e+1,c=0,u=0;function d(b){while(c>=b)if(t[n++]=u&255,u>>=8,c-=8,n===r+256)t[r]=255,r=n++}function h(b){u|=b<<c,c+=o,d(8)}var p=i[0]&l,y={};h(s);for(var m=1,_=i.length;m<_;++m){var k=i[m]&l,x=p<<8|k,g=y[x];if(g===void 0){u|=p<<c,c+=o;while(c>=8)if(t[n++]=u&255,u>>=8,c-=8,n===r+256)t[r]=255,r=n++;if(f===4096)h(s),f=a+1,o=e+1,y={};else{if(f>=1<<o)++o;y[x]=f++}p=k}else p=g}if(h(p),h(a),d(1),r+1===n)t[r]=0;else t[r]=n-r-1,t[n++]=0;return n}function ec(t){var n=0;if(t[n++]!==71||t[n++]!==73||t[n++]!==70||t[n++]!==56||(t[n++]+1&253)!==56||t[n++]!==97)throw Error("Invalid GIF 87a/89a header.");var e=t[n++]|t[n++]<<8,i=t[n++]|t[n++]<<8,r=t[n++],s=r>>7,l=r&7,a=1<<l+1,f=t[n++];t[n++];var o=null,c=null;if(s)o=n,c=a,n+=a*3;var u=!0,d=[],h=0,p=null,y=0,m=null;this.width=e,this.height=i;while(u&&n<t.length)switch(t[n++]){case 33:switch(t[n++]){case 255:if(t[n]!==11||t[n+1]==78&&t[n+2]==69&&t[n+3]==84&&t[n+4]==83&&t[n+5]==67&&t[n+6]==65&&t[n+7]==80&&t[n+8]==69&&t[n+9]==50&&t[n+10]==46&&t[n+11]==48&&t[n+12]==3&&t[n+13]==1&&t[n+16]==0)n+=14,m=t[n++]|t[n++]<<8,n++;else{n+=12;while(!0){var _=t[n++];if(!(_>=0))throw Error("Invalid block size");if(_===0)break;n+=_}}break;case 249:if(t[n++]!==4||t[n+4]!==0)throw Error("Invalid graphics extension block.");var k=t[n++];if(h=t[n++]|t[n++]<<8,p=t[n++],(k&1)===0)p=null;y=k>>2&7,n++;break;case 254:while(!0){var _=t[n++];if(!(_>=0))throw Error("Invalid block size");if(_===0)break;n+=_}break;default:throw Error("Unknown graphic control label: 0x"+t[n-1].toString(16))}break;case 44:var x=t[n++]|t[n++]<<8,g=t[n++]|t[n++]<<8,b=t[n++]|t[n++]<<8,S=t[n++]|t[n++]<<8,w=t[n++],T=w>>7,A=w>>6&1,v=w&7,E=1<<v+1,z=o,Y=c,G=!1;if(T){var G=!0;z=n,Y=E,n+=E*3}var it=n;n++;while(!0){var _=t[n++];if(!(_>=0))throw Error("Invalid block size");if(_===0)break;n+=_}d.push({x,y:g,width:b,height:S,has_local_palette:G,palette_offset:z,palette_size:Y,data_offset:it,data_length:n-it,transparent_index:p,interlaced:!!A,delay:h,disposal:y});break;case 59:u=!1;break;default:throw Error("Unknown gif block: 0x"+t[n-1].toString(16))}this.numFrames=function(){return d.length},this.loopCount=function(){return m},this.frameInfo=function(V){if(V<0||V>=d.length)throw Error("Frame index out of range.");return d[V]},this.decodeAndBlitFrameBGRA=function(V,rt){var R=this.frameInfo(V),qt=R.width*R.height,xt=new Uint8Array(qt);fs(t,R.data_offset,xt,qt);var{palette_offset:wt,transparent_index:yt}=R;if(yt===null)yt=256;var st=R.width,bt=e-st,kt=st,Qt=(R.y*e+R.x)*4,on=((R.y+R.height)*e+R.x)*4,M=Qt,vt=bt*4;if(R.interlaced===!0)vt+=e*4*7;var Et=8;for(var At=0,an=xt.length;At<an;++At){var ot=xt[At];if(kt===0){if(M+=vt,kt=st,M>=on)vt=bt*4+e*4*(Et-1),M=Qt+(st+bt)*(Et<<1),Et>>=1}if(ot===yt)M+=4;else{var ln=t[wt+ot*3],cn=t[wt+ot*3+1],fn=t[wt+ot*3+2];rt[M++]=fn,rt[M++]=cn,rt[M++]=ln,rt[M++]=255}--kt}},this.decodeAndBlitFrameRGBA=function(V,rt){var R=this.frameInfo(V),qt=R.width*R.height,xt=new Uint8Array(qt);fs(t,R.data_offset,xt,qt);var{palette_offset:wt,transparent_index:yt}=R;if(yt===null)yt=256;var st=R.width,bt=e-st,kt=st,Qt=(R.y*e+R.x)*4,on=((R.y+R.height)*e+R.x)*4,M=Qt,vt=bt*4;if(R.interlaced===!0)vt+=e*4*7;var Et=8;for(var At=0,an=xt.length;At<an;++At){var ot=xt[At];if(kt===0){if(M+=vt,kt=st,M>=on)vt=bt*4+e*4*(Et-1),M=Qt+(st+bt)*(Et<<1),Et>>=1}if(ot===yt)M+=4;else{var ln=t[wt+ot*3],cn=t[wt+ot*3+1],fn=t[wt+ot*3+2];rt[M++]=ln,rt[M++]=cn,rt[M++]=fn,rt[M++]=255}--kt}}}function fs(t,n,e,i){var r=t[n++],s=1<<r,l=s+1,a=l+1,f=r+1,o=(1<<f)-1,c=0,u=0,d=0,h=t[n++],p=new Int32Array(4096),y=null;while(!0){while(c<16){if(h===0)break;if(u|=t[n++]<<c,c+=8,h===1)h=t[n++];else--h}if(c<f)break;var m=u&o;if(u>>=f,c-=f,m===s){a=l+1,f=r+1,o=(1<<f)-1,y=null;continue}else if(m===l)break;var _=m<a?m:y,k=0,x=_;while(x>s)x=p[x]>>8,++k;var g=x,b=d+k+(_!==m?1:0);if(b>i){console.log("Warning, gif stream longer than expected.");return}e[d++]=g,d+=k;var S=d;if(_!==m)e[d++]=g;x=_;while(k--)x=p[x],e[--S]=x&255,x>>=8;if(y!==null&&a<4096){if(p[a++]=y<<8|g,a>=o+1&&f<12)++f,o=o<<1|1}y=m}if(d!==i)console.log("Warning, gif stream shorter than expected.");return e}try{qn.GifWriter=Ql,qn.GifReader=ec}catch(t){}});var yi=[71,73,70,56,55,97],bi=[71,73,70,56,57,97];var hn=(t)=>yapfast.register(t),ht=(t,...n)=>yapfast.call(t,...n),j=(t,n)=>{let e=yapfast.post;e(t,n)},Se=(t)=>yapfast.encodeUtf8(t),Te=(t,n=!1)=>yapfast.decodeUtf8(t,n);function ki(t,n="info"){j("log",{level:n,message:t})}var vi=globalThis;vi.TextEncoder??=class{encode(t){return Se(t)}};vi.TextDecoder??=class{encoding;constructor(t){this.encoding=t}decode(t){return this.encoding==="latin1"?Array.from(t,(n)=>String.fromCharCode(n)).join(""):Te(t,!0)}};function dn(t,n="utf8"){return new TextDecoder(n).decode(t)}var Vs=new TextEncoder;function Ei(t){return Vs.encode(t)}var Ys=8192,Js=(()=>{let t=new Uint8Array(4),n=new Uint32Array(t.buffer);return!((n[0]=1)&t[0])})(),un={int8:globalThis.Int8Array,uint8:globalThis.Uint8Array,int16:globalThis.Int16Array,uint16:globalThis.Uint16Array,int32:globalThis.Int32Array,uint32:globalThis.Uint32Array,uint64:globalThis.BigUint64Array,int64:globalThis.BigInt64Array,float32:globalThis.Float32Array,float64:globalThis.Float64Array};class St{buffer;byteLength;byteOffset;length;offset;lastWrittenByte;littleEndian;_data;_mark;_marks;constructor(t=Ys,n={}){let e=!1;if(typeof t==="number")t=new ArrayBuffer(t);else e=!0,this.lastWrittenByte=t.byteLength;let i=n.offset?n.offset>>>0:0,r=t.byteLength-i,s=i;if(ArrayBuffer.isView(t)||t instanceof St){if(t.byteLength!==t.buffer.byteLength)s=t.byteOffset+i;t=t.buffer}if(e)this.lastWrittenByte=r;else this.lastWrittenByte=0;this.buffer=t,this.length=r,this.byteLength=r,this.byteOffset=s,this.offset=0,this.littleEndian=!0,this._data=new DataView(this.buffer,s,r),this._mark=0,this._marks=[]}available(t=1){return this.offset+t<=this.length}isLittleEndian(){return this.littleEndian}setLittleEndian(){return this.littleEndian=!0,this}isBigEndian(){return!this.littleEndian}setBigEndian(){return this.littleEndian=!1,this}skip(t=1){return this.offset+=t,this}back(t=1){return this.offset-=t,this}seek(t){return this.offset=t,this}mark(){return this._mark=this.offset,this}reset(){return this.offset=this._mark,this}pushMark(){return this._marks.push(this.offset),this}popMark(){let t=this._marks.pop();if(t===void 0)throw Error("Mark stack empty");return this.seek(t),this}rewind(){return this.offset=0,this}ensureAvailable(t=1){if(!this.available(t)){let e=(this.offset+t)*2,i=new Uint8Array(e);i.set(new Uint8Array(this.buffer)),this.buffer=i.buffer,this.length=e,this.byteLength=e,this._data=new DataView(this.buffer)}return this}readBoolean(){return this.readUint8()!==0}readInt8(){return this._data.getInt8(this.offset++)}readUint8(){return this._data.getUint8(this.offset++)}readByte(){return this.readUint8()}readBytes(t=1){return this.readArray(t,"uint8")}readArray(t,n){let e=un[n].BYTES_PER_ELEMENT*t,i=this.byteOffset+this.offset,r=this.buffer.slice(i,i+e);if(this.littleEndian===Js&&n!=="uint8"&&n!=="int8"){let l=new Uint8Array(this.buffer.slice(i,i+e));l.reverse();let a=new un[n](l.buffer);return this.offset+=e,a.reverse(),a}let s=new un[n](r);return this.offset+=e,s}readInt16(){let t=this._data.getInt16(this.offset,this.littleEndian);return this.offset+=2,t}readUint16(){let t=this._data.getUint16(this.offset,this.littleEndian);return this.offset+=2,t}readInt32(){let t=this._data.getInt32(this.offset,this.littleEndian);return this.offset+=4,t}readUint32(){let t=this._data.getUint32(this.offset,this.littleEndian);return this.offset+=4,t}readFloat32(){let t=this._data.getFloat32(this.offset,this.littleEndian);return this.offset+=4,t}readFloat64(){let t=this._data.getFloat64(this.offset,this.littleEndian);return this.offset+=8,t}readBigInt64(){let t=this._data.getBigInt64(this.offset,this.littleEndian);return this.offset+=8,t}readBigUint64(){let t=this._data.getBigUint64(this.offset,this.littleEndian);return this.offset+=8,t}readChar(){return String.fromCharCode(this.readInt8())}readChars(t=1){let n="";for(let e=0;e<t;e++)n+=this.readChar();return n}readUtf8(t=1){return dn(this.readBytes(t))}decodeText(t=1,n="utf8"){return dn(this.readBytes(t),n)}writeBoolean(t){return this.writeUint8(t?255:0),this}writeInt8(t){return this.ensureAvailable(1),this._data.setInt8(this.offset++,t),this._updateLastWrittenByte(),this}writeUint8(t){return this.ensureAvailable(1),this._data.setUint8(this.offset++,t),this._updateLastWrittenByte(),this}writeByte(t){return this.writeUint8(t)}writeBytes(t){this.ensureAvailable(t.length);for(let n=0;n<t.length;n++)this._data.setUint8(this.offset++,t[n]);return this._updateLastWrittenByte(),this}writeInt16(t){return this.ensureAvailable(2),this._data.setInt16(this.offset,t,this.littleEndian),this.offset+=2,this._updateLastWrittenByte(),this}writeUint16(t){return this.ensureAvailable(2),this._data.setUint16(this.offset,t,this.littleEndian),this.offset+=2,this._updateLastWrittenByte(),this}writeInt32(t){return this.ensureAvailable(4),this._data.setInt32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeUint32(t){return this.ensureAvailable(4),this._data.setUint32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeFloat32(t){return this.ensureAvailable(4),this._data.setFloat32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeFloat64(t){return this.ensureAvailable(8),this._data.setFloat64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeBigInt64(t){return this.ensureAvailable(8),this._data.setBigInt64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeBigUint64(t){return this.ensureAvailable(8),this._data.setBigUint64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeChar(t){return this.writeUint8(t.charCodeAt(0))}writeChars(t){for(let n=0;n<t.length;n++)this.writeUint8(t.charCodeAt(n));return this}writeUtf8(t){return this.writeBytes(Ei(t))}toArray(){return new Uint8Array(this.buffer,this.byteOffset,this.lastWrittenByte)}getWrittenByteLength(){return this.lastWrittenByte-this.byteOffset}_updateLastWrittenByte(){if(this.offset>this.lastWrittenByte)this.lastWrittenByte=this.offset}}/*! pako 2.2.0 https://github.com/nodeca/pako @license (MIT AND Zlib) */function jt(t){let n=t.length;while(--n>=0)t[n]=0}var qs=0,hr=1,Qs=2,to=3,eo=258,Dn=29,ue=256,oe=ue+1+Dn,Pt=30,zn=19,dr=2*oe+1,Tt=15,pn=16,no=7,Fn=256,ur=16,pr=17,gr=18,Cn=new Uint8Array([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0]),Ne=new Uint8Array([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13]),io=new Uint8Array([0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7]),_r=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),ro=512,lt=Array((oe+2)*2);jt(lt);var ie=Array(Pt*2);jt(ie);var ae=Array(ro);jt(ae);var le=Array(eo-to+1);jt(le);var Pn=Array(Dn);jt(Pn);var Be=Array(Pt);jt(Be);function gn(t,n,e,i,r){this.static_tree=t,this.extra_bits=n,this.extra_base=e,this.elems=i,this.max_length=r,this.has_stree=t&&t.length}var mr,xr,wr;function _n(t,n){this.dyn_tree=t,this.max_code=0,this.stat_desc=n}var yr=(t)=>t<256?ae[t]:ae[256+(t>>>7)],ce=(t,n)=>{t.pending_buf[t.pending++]=n&255,t.pending_buf[t.pending++]=n>>>8&255},F=(t,n,e)=>{if(t.bi_valid>pn-e)t.bi_buf|=n<<t.bi_valid&65535,ce(t,t.bi_buf),t.bi_buf=n>>pn-t.bi_valid,t.bi_valid+=e-pn;else t.bi_buf|=n<<t.bi_valid&65535,t.bi_valid+=e},Q=(t,n,e)=>{F(t,e[n*2],e[n*2+1])},br=(t,n)=>{let e=0;do e|=t&1,t>>>=1,e<<=1;while(--n>0);return e>>>1},so=(t)=>{if(t.bi_valid===16)ce(t,t.bi_buf),t.bi_buf=0,t.bi_valid=0;else if(t.bi_valid>=8)t.pending_buf[t.pending++]=t.bi_buf&255,t.bi_buf>>=8,t.bi_valid-=8},oo=(t,n)=>{let{dyn_tree:e,max_code:i}=n,r=n.stat_desc.static_tree,s=n.stat_desc.has_stree,l=n.stat_desc.extra_bits,a=n.stat_desc.extra_base,f=n.stat_desc.max_length,o,c,u,d,h,p,y=0;for(d=0;d<=Tt;d++)t.bl_count[d]=0;e[t.heap[t.heap_max]*2+1]=0;for(o=t.heap_max+1;o<dr;o++){if(c=t.heap[o],d=e[e[c*2+1]*2+1]+1,d>f)d=f,y++;if(e[c*2+1]=d,c>i)continue;if(t.bl_count[d]++,h=0,c>=a)h=l[c-a];if(p=e[c*2],t.opt_len+=p*(d+h),s)t.static_len+=p*(r[c*2+1]+h)}if(y===0)return;do{d=f-1;while(t.bl_count[d]===0)d--;t.bl_count[d]--,t.bl_count[d+1]+=2,t.bl_count[f]--,y-=2}while(y>0);for(d=f;d!==0;d--){c=t.bl_count[d];while(c!==0){if(u=t.heap[--o],u>i)continue;if(e[u*2+1]!==d)t.opt_len+=(d-e[u*2+1])*e[u*2],e[u*2+1]=d;c--}}},kr=(t,n,e)=>{let i=Array(Tt+1),r=0,s,l;for(s=1;s<=Tt;s++)r=r+e[s-1]<<1,i[s]=r;for(l=0;l<=n;l++){let a=t[l*2+1];if(a===0)continue;t[l*2]=br(i[a]++,a)}},ao=()=>{let t,n,e,i,r,s=Array(Tt+1);e=0;for(i=0;i<Dn-1;i++){Pn[i]=e;for(t=0;t<1<<Cn[i];t++)le[e++]=i}le[e-1]=i,r=0;for(i=0;i<16;i++){Be[i]=r;for(t=0;t<1<<Ne[i];t++)ae[r++]=i}r>>=7;for(;i<Pt;i++){Be[i]=r<<7;for(t=0;t<1<<Ne[i]-7;t++)ae[256+r++]=i}for(n=0;n<=Tt;n++)s[n]=0;t=0;while(t<=143)lt[t*2+1]=8,t++,s[8]++;while(t<=255)lt[t*2+1]=9,t++,s[9]++;while(t<=279)lt[t*2+1]=7,t++,s[7]++;while(t<=287)lt[t*2+1]=8,t++,s[8]++;kr(lt,oe+1,s);for(t=0;t<Pt;t++)ie[t*2+1]=5,ie[t*2]=br(t,5);mr=new gn(lt,Cn,ue+1,oe,Tt),xr=new gn(ie,Ne,0,Pt,Tt),wr=new gn([],io,0,zn,no)},vr=(t)=>{let n;for(n=0;n<oe;n++)t.dyn_ltree[n*2]=0;for(n=0;n<Pt;n++)t.dyn_dtree[n*2]=0;for(n=0;n<zn;n++)t.bl_tree[n*2]=0;t.dyn_ltree[Fn*2]=1,t.opt_len=t.static_len=0,t.sym_next=t.matches=0},Er=(t)=>{if(t.bi_valid>8)ce(t,t.bi_buf);else if(t.bi_valid>0)t.pending_buf[t.pending++]=t.bi_buf;t.bi_buf=0,t.bi_valid=0},Ai=(t,n,e,i)=>{let r=n*2,s=e*2;return t[r]<t[s]||t[r]===t[s]&&i[n]<=i[e]},mn=(t,n,e)=>{let i=t.heap[e],r=e<<1;while(r<=t.heap_len){if(r<t.heap_len&&Ai(n,t.heap[r+1],t.heap[r],t.depth))r++;if(Ai(n,i,t.heap[r],t.depth))break;t.heap[e]=t.heap[r],e=r,r<<=1}t.heap[e]=i},Si=(t,n,e)=>{let i,r,s=0,l,a;if(t.sym_next!==0)do if(i=t.pending_buf[t.sym_buf+s++]&255,i+=(t.pending_buf[t.sym_buf+s++]&255)<<8,r=t.pending_buf[t.sym_buf+s++],i===0)Q(t,r,n);else{if(l=le[r],Q(t,l+ue+1,n),a=Cn[l],a!==0)r-=Pn[l],F(t,r,a);if(i--,l=yr(i),Q(t,l,e),a=Ne[l],a!==0)i-=Be[l],F(t,i,a)}while(s<t.sym_next);Q(t,Fn,n)},On=(t,n)=>{let e=n.dyn_tree,i=n.stat_desc.static_tree,r=n.stat_desc.has_stree,s=n.stat_desc.elems,l,a,f=-1,o;t.heap_len=0,t.heap_max=dr;for(l=0;l<s;l++)if(e[l*2]!==0)t.heap[++t.heap_len]=f=l,t.depth[l]=0;else e[l*2+1]=0;while(t.heap_len<2)if(o=t.heap[++t.heap_len]=f<2?++f:0,e[o*2]=1,t.depth[o]=0,t.opt_len--,r)t.static_len-=i[o*2+1];n.max_code=f;for(l=t.heap_len>>1;l>=1;l--)mn(t,e,l);o=s;do l=t.heap[1],t.heap[1]=t.heap[t.heap_len--],mn(t,e,1),a=t.heap[1],t.heap[--t.heap_max]=l,t.heap[--t.heap_max]=a,e[o*2]=e[l*2]+e[a*2],t.depth[o]=(t.depth[l]>=t.depth[a]?t.depth[l]:t.depth[a])+1,e[l*2+1]=e[a*2+1]=o,t.heap[1]=o++,mn(t,e,1);while(t.heap_len>=2);t.heap[--t.heap_max]=t.heap[1],oo(t,n),kr(e,f,t.bl_count)},Ti=(t,n,e)=>{let i,r=-1,s,l=n[1],a=0,f=7,o=4;if(l===0)f=138,o=3;n[(e+1)*2+1]=65535;for(i=0;i<=e;i++){if(s=l,l=n[(i+1)*2+1],++a<f&&s===l)continue;else if(a<o)t.bl_tree[s*2]+=a;else if(s!==0){if(s!==r)t.bl_tree[s*2]++;t.bl_tree[ur*2]++}else if(a<=10)t.bl_tree[pr*2]++;else t.bl_tree[gr*2]++;if(a=0,r=s,l===0)f=138,o=3;else if(s===l)f=6,o=3;else f=7,o=4}},Ci=(t,n,e)=>{let i,r=-1,s,l=n[1],a=0,f=7,o=4;if(l===0)f=138,o=3;for(i=0;i<=e;i++){if(s=l,l=n[(i+1)*2+1],++a<f&&s===l)continue;else if(a<o)do Q(t,s,t.bl_tree);while(--a!==0);else if(s!==0){if(s!==r)Q(t,s,t.bl_tree),a--;Q(t,ur,t.bl_tree),F(t,a-3,2)}else if(a<=10)Q(t,pr,t.bl_tree),F(t,a-3,3);else Q(t,gr,t.bl_tree),F(t,a-11,7);if(a=0,r=s,l===0)f=138,o=3;else if(s===l)f=6,o=3;else f=7,o=4}},lo=(t)=>{let n;Ti(t,t.dyn_ltree,t.l_desc.max_code),Ti(t,t.dyn_dtree,t.d_desc.max_code),On(t,t.bl_desc);for(n=zn-1;n>=3;n--)if(t.bl_tree[_r[n]*2+1]!==0)break;return t.opt_len+=3*(n+1)+5+5+4,n},co=(t,n,e,i)=>{let r;F(t,n-257,5),F(t,e-1,5),F(t,i-4,4);for(r=0;r<i;r++)F(t,t.bl_tree[_r[r]*2+1],3);Ci(t,t.dyn_ltree,n-1),Ci(t,t.dyn_dtree,e-1)},fo=(t)=>{let n=4093624447,e;for(e=0;e<=31;e++,n>>>=1)if(n&1&&t.dyn_ltree[e*2]!==0)return 0;if(t.dyn_ltree[18]!==0||t.dyn_ltree[20]!==0||t.dyn_ltree[26]!==0)return 1;for(e=32;e<ue;e++)if(t.dyn_ltree[e*2]!==0)return 1;return 0},Oi=!1,ho=(t)=>{if(!Oi)ao(),Oi=!0;t.l_desc=new _n(t.dyn_ltree,mr),t.d_desc=new _n(t.dyn_dtree,xr),t.bl_desc=new _n(t.bl_tree,wr),t.bi_buf=0,t.bi_valid=0,vr(t)},Ar=(t,n,e,i)=>{if(F(t,(qs<<1)+(i?1:0),3),Er(t),ce(t,e),ce(t,~e),e)t.pending_buf.set(t.window.subarray(n,n+e),t.pending);t.pending+=e},uo=(t)=>{F(t,hr<<1,3),Q(t,Fn,lt),so(t)},po=(t,n,e,i)=>{let r,s,l=0;if(t.level>0){if(t.strm.data_type===2)t.strm.data_type=fo(t);if(On(t,t.l_desc),On(t,t.d_desc),l=lo(t),r=t.opt_len+3+7>>>3,s=t.static_len+3+7>>>3,s<=r)r=s}else r=s=e+5;if(e+4<=r&&n!==-1)Ar(t,n,e,i);else if(t.strategy===4||s===r)F(t,(hr<<1)+(i?1:0),3),Si(t,lt,ie);else F(t,(Qs<<1)+(i?1:0),3),co(t,t.l_desc.max_code+1,t.d_desc.max_code+1,l+1),Si(t,t.dyn_ltree,t.dyn_dtree);if(vr(t),i)Er(t)},go=(t,n,e)=>{if(t.pending_buf[t.sym_buf+t.sym_next++]=n,t.pending_buf[t.sym_buf+t.sym_next++]=n>>8,t.pending_buf[t.sym_buf+t.sym_next++]=e,n===0)t.dyn_ltree[e*2]++;else t.matches++,n--,t.dyn_ltree[(le[e]+ue+1)*2]++,t.dyn_dtree[yr(n)*2]++;return t.sym_next===t.sym_end},_o=ho,mo=Ar,xo=po,wo=go,yo=uo,bo={_tr_init:_o,_tr_stored_block:mo,_tr_flush_block:xo,_tr_tally:wo,_tr_align:yo},ko=(t,n,e,i)=>{let r=t&65535|0,s=t>>>16&65535|0,l=0;while(e!==0){l=e>2000?2000:e,e-=l;do r=r+n[i++]|0,s=s+r|0;while(--l);r%=65521,s%=65521}return r|s<<16|0},fe=ko,vo=()=>{let t,n=[];for(var e=0;e<256;e++){t=e;for(var i=0;i<8;i++)t=t&1?3988292384^t>>>1:t>>>1;n[e]=t}return n},Eo=new Uint32Array(vo()),Ao=(t,n,e,i)=>{let r=Eo,s=i+e;t^=-1;for(let l=i;l<s;l++)t=t>>>8^r[(t^n[l])&255];return t^-1},B=Ao,Rt={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"},Wt={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_MEM_ERROR:-4,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8},{_tr_init:So,_tr_stored_block:Rn,_tr_flush_block:To,_tr_tally:pt,_tr_align:Co}=bo,{Z_NO_FLUSH:gt,Z_PARTIAL_FLUSH:Oo,Z_FULL_FLUSH:Ro,Z_FINISH:W,Z_BLOCK:Ri,Z_OK:L,Z_STREAM_END:Ii,Z_STREAM_ERROR:tt,Z_DATA_ERROR:Io,Z_BUF_ERROR:xn,Z_DEFAULT_COMPRESSION:Uo,Z_FILTERED:No,Z_HUFFMAN_ONLY:Ce,Z_RLE:Bo,Z_FIXED:Mo,Z_DEFAULT_STRATEGY:Lo,Z_UNKNOWN:Do,Z_DEFLATED:De}=Wt,zo=9,Fo=15,Po=8,$o=29,Ho=256,In=Ho+1+$o,Zo=30,jo=19,Wo=2*In+1,Xo=15,C=3,ut=258,et=ut+C+1,Ko=32,Ht=42,$n=57,Un=69,Nn=73,Bn=91,Mn=103,Ct=113,ee=666,D=1,Xt=2,It=3,Kt=4,Go=3,Ot=(t,n)=>(t.msg=Rt[n],n),Ui=(t)=>t*2-(t>4?9:0),dt=(t)=>{let n=t.length;while(--n>=0)t[n]=0},Vo=(t)=>{let n,e,i,r=t.w_size;n=t.hash_size,i=n;do e=t.head[--i],t.head[i]=e>=r?e-r:0;while(--n);n=r,i=n;do e=t.prev[--i],t.prev[i]=e>=r?e-r:0;while(--n)},Hn=(t,n,e)=>(n<<t.hash_shift^e)&t.hash_mask,Ut=(t,n)=>{let e;if(t.legacy_hash)e=t.ins_h=Hn(t,t.ins_h,t.window[n+C-1]);else{let r=t.window,s=r[n]|r[n+1]<<8|r[n+2]<<16|r[n+3]<<24;e=t.ins_h=Math.imul(s,66521)+66521>>>16&t.hash_mask}let i=t.prev[n&t.w_mask]=t.head[e];return t.head[e]=n,i},H=(t)=>{let n=t.state,e=n.pending;if(e>t.avail_out)e=t.avail_out;if(e===0)return;if(t.output.set(n.pending_buf.subarray(n.pending_out,n.pending_out+e),t.next_out),t.next_out+=e,n.pending_out+=e,t.total_out+=e,t.avail_out-=e,n.pending-=e,n.pending===0)n.pending_out=0},Z=(t,n)=>{To(t,t.block_start>=0?t.block_start:-1,t.strstart-t.block_start,n),t.block_start=t.strstart,H(t.strm)},O=(t,n)=>{t.pending_buf[t.pending++]=n},te=(t,n)=>{t.pending_buf[t.pending++]=n>>>8&255,t.pending_buf[t.pending++]=n&255},Ln=(t,n,e,i)=>{let r=t.avail_in;if(r>i)r=i;if(r===0)return 0;if(t.avail_in-=r,n.set(t.input.subarray(t.next_in,t.next_in+r),e),t.state.wrap===1)t.adler=fe(t.adler,n,r,e);else if(t.state.wrap===2)t.adler=B(t.adler,n,r,e);return t.next_in+=r,t.total_in+=r,r},Sr=(t,n)=>{let{max_chain_length:e,strstart:i}=t,r,s,{prev_length:l,nice_match:a}=t,f=t.strstart>t.w_size-et?t.strstart-(t.w_size-et):0,{window:o,w_mask:c,prev:u}=t,d=t.strstart+ut,h=o[i+l-1],p=o[i+l];if(t.prev_length>=t.good_match)e>>=2;if(a>t.lookahead)a=t.lookahead;do{if(r=n,o[r+l]!==p||o[r+l-1]!==h||o[r]!==o[i]||o[++r]!==o[i+1])continue;i+=2,r++;do;while(o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&i<d);if(s=ut-(d-i),i=d-ut,s>l){if(t.match_start=n,l=s,s>=a)break;h=o[i+l-1],p=o[i+l]}}while((n=u[n&c])>f&&--e!==0);if(l<=t.lookahead)return l;return t.lookahead},Zt=(t)=>{let n=t.w_size,e,i,r;do{if(i=t.window_size-t.lookahead-t.strstart,t.strstart>=n+(n-et)){if(t.window.set(t.window.subarray(n,n+n-i),0),t.match_start-=n,t.strstart-=n,t.block_start-=n,t.insert>t.strstart)t.insert=t.strstart;Vo(t),i+=n}if(t.strm.avail_in===0)break;if(e=Ln(t.strm,t.window,t.strstart+t.lookahead,i),t.lookahead+=e,!t.legacy_hash){if(t.lookahead+t.insert>C){r=t.strstart-t.insert;while(t.insert)if(Ut(t,r),r++,t.insert--,t.lookahead+t.insert<=C)break}}else if(t.lookahead+t.insert>=C){r=t.strstart-t.insert,t.ins_h=t.window[r],t.ins_h=Hn(t,t.ins_h,t.window[r+1]);while(t.insert)if(Ut(t,r),r++,t.insert--,t.lookahead+t.insert<C)break}}while(t.lookahead<et&&t.strm.avail_in!==0)},Tr=(t,n)=>{let e=t.pending_buf_size-5>t.w_size?t.w_size:t.pending_buf_size-5,i,r,s,l=0,a=t.strm.avail_in;do{if(i=65535,s=t.bi_valid+42>>3,t.strm.avail_out<s)break;if(s=t.strm.avail_out-s,r=t.strstart-t.block_start,i>r+t.strm.avail_in)i=r+t.strm.avail_in;if(i>s)i=s;if(i<e&&(i===0&&n!==W||n===gt||i!==r+t.strm.avail_in))break;if(l=n===W&&i===r+t.strm.avail_in?1:0,Rn(t,0,0,l),t.pending_buf[t.pending-4]=i,t.pending_buf[t.pending-3]=i>>8,t.pending_buf[t.pending-2]=~i,t.pending_buf[t.pending-1]=~i>>8,H(t.strm),r){if(r>i)r=i;t.strm.output.set(t.window.subarray(t.block_start,t.block_start+r),t.strm.next_out),t.strm.next_out+=r,t.strm.avail_out-=r,t.strm.total_out+=r,t.block_start+=r,i-=r}if(i)Ln(t.strm,t.strm.output,t.strm.next_out,i),t.strm.next_out+=i,t.strm.avail_out-=i,t.strm.total_out+=i}while(l===0);if(a-=t.strm.avail_in,a){if(a>=t.w_size)t.matches=2,t.window.set(t.strm.input.subarray(t.strm.next_in-t.w_size,t.strm.next_in),0),t.strstart=t.w_size,t.insert=t.strstart;else{if(t.window_size-t.strstart<=a){if(t.strstart-=t.w_size,t.window.set(t.window.subarray(t.w_size,t.w_size+t.strstart),0),t.matches<2)t.matches++;if(t.insert>t.strstart)t.insert=t.strstart}t.window.set(t.strm.input.subarray(t.strm.next_in-a,t.strm.next_in),t.strstart),t.strstart+=a,t.insert+=a>t.w_size-t.insert?t.w_size-t.insert:a}t.block_start=t.strstart}if(t.high_water<t.strstart)t.high_water=t.strstart;if(l)return Kt;if(n!==gt&&n!==W&&t.strm.avail_in===0&&t.strstart===t.block_start)return Xt;if(s=t.window_size-t.strstart,t.strm.avail_in>s&&t.block_start>=t.w_size){if(t.block_start-=t.w_size,t.strstart-=t.w_size,t.window.set(t.window.subarray(t.w_size,t.w_size+t.strstart),0),t.matches<2)t.matches++;if(s+=t.w_size,t.insert>t.strstart)t.insert=t.strstart}if(s>t.strm.avail_in)s=t.strm.avail_in;if(s)Ln(t.strm,t.window,t.strstart,s),t.strstart+=s,t.insert+=s>t.w_size-t.insert?t.w_size-t.insert:s;if(t.high_water<t.strstart)t.high_water=t.strstart;if(s=t.bi_valid+42>>3,s=t.pending_buf_size-s>65535?65535:t.pending_buf_size-s,e=s>t.w_size?t.w_size:s,r=t.strstart-t.block_start,r>=e||(r||n===W)&&n!==gt&&t.strm.avail_in===0&&r<=s)i=r>s?s:r,l=n===W&&t.strm.avail_in===0&&i===r?1:0,Rn(t,t.block_start,i,l),t.block_start+=i,H(t.strm);return l?It:D},wn=(t,n)=>{let e,i;for(;;){if(t.lookahead<et){if(Zt(t),t.lookahead<et&&n===gt)return D;if(t.lookahead===0)break}if(e=0,t.lookahead>=C)e=Ut(t,t.strstart);if(e!==0&&t.strstart-e<=t.w_size-et)t.match_length=Sr(t,e);if(t.match_length>=C){if(i=pt(t,t.strstart-t.match_start,t.match_length-C),t.lookahead-=t.match_length,t.match_length<=t.max_lazy_match&&t.lookahead>=C){t.match_length--;do t.strstart++,e=Ut(t,t.strstart);while(--t.match_length!==0);t.strstart++}else if(t.strstart+=t.match_length,t.match_length=0,t.legacy_hash)t.ins_h=t.window[t.strstart],t.ins_h=Hn(t,t.ins_h,t.window[t.strstart+1])}else i=pt(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++;if(i){if(Z(t,!1),t.strm.avail_out===0)return D}}if(t.insert=t.strstart<C-1?t.strstart:C-1,n===W){if(Z(t,!0),t.strm.avail_out===0)return It;return Kt}if(t.sym_next){if(Z(t,!1),t.strm.avail_out===0)return D}return Xt},zt=(t,n)=>{let e,i,r;for(;;){if(t.lookahead<et){if(Zt(t),t.lookahead<et&&n===gt)return D;if(t.lookahead===0)break}if(e=0,t.lookahead>=C)e=Ut(t,t.strstart);if(t.prev_length=t.match_length,t.prev_match=t.match_start,t.match_length=C-1,e!==0&&t.prev_length<t.max_lazy_match&&t.strstart-e<=t.w_size-et){if(t.match_length=Sr(t,e),t.match_length<=5&&(t.strategy===No||t.match_length===C&&t.strstart-t.match_start>4096))t.match_length=C-1}if(t.prev_length>=C&&t.match_length<=t.prev_length){r=t.strstart+t.lookahead-C,i=pt(t,t.strstart-1-t.prev_match,t.prev_length-C),t.lookahead-=t.prev_length-1,t.prev_length-=2;do if(++t.strstart<=r)e=Ut(t,t.strstart);while(--t.prev_length!==0);if(t.match_available=0,t.match_length=C-1,t.strstart++,i){if(Z(t,!1),t.strm.avail_out===0)return D}}else if(t.match_available){if(i=pt(t,0,t.window[t.strstart-1]),i)Z(t,!1);if(t.strstart++,t.lookahead--,t.strm.avail_out===0)return D}else t.match_available=1,t.strstart++,t.lookahead--}if(t.match_available)i=pt(t,0,t.window[t.strstart-1]),t.match_available=0;if(t.insert=t.strstart<C-1?t.strstart:C-1,n===W){if(Z(t,!0),t.strm.avail_out===0)return It;return Kt}if(t.sym_next){if(Z(t,!1),t.strm.avail_out===0)return D}return Xt},Yo=(t,n)=>{let e,i,r,s,l=t.window;for(;;){if(t.lookahead<=ut){if(Zt(t),t.lookahead<=ut&&n===gt)return D;if(t.lookahead===0)break}if(t.match_length=0,t.lookahead>=C&&t.strstart>0){if(r=t.strstart-1,i=l[r],i===l[++r]&&i===l[++r]&&i===l[++r]){s=t.strstart+ut;do;while(i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&r<s);if(t.match_length=ut-(s-r),t.match_length>t.lookahead)t.match_length=t.lookahead}}if(t.match_length>=C)e=pt(t,1,t.match_length-C),t.lookahead-=t.match_length,t.strstart+=t.match_length,t.match_length=0;else e=pt(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++;if(e){if(Z(t,!1),t.strm.avail_out===0)return D}}if(t.insert=0,n===W){if(Z(t,!0),t.strm.avail_out===0)return It;return Kt}if(t.sym_next){if(Z(t,!1),t.strm.avail_out===0)return D}return Xt},Jo=(t,n)=>{let e;for(;;){if(t.lookahead===0){if(Zt(t),t.lookahead===0){if(n===gt)return D;break}}if(t.match_length=0,e=pt(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++,e){if(Z(t,!1),t.strm.avail_out===0)return D}}if(t.insert=0,n===W){if(Z(t,!0),t.strm.avail_out===0)return It;return Kt}if(t.sym_next){if(Z(t,!1),t.strm.avail_out===0)return D}return Xt};function J(t,n,e,i,r){this.good_length=t,this.max_lazy=n,this.nice_length=e,this.max_chain=i,this.func=r}var ne=[new J(0,0,0,0,Tr),new J(4,4,8,4,wn),new J(4,5,16,8,wn),new J(4,6,32,32,wn),new J(4,4,16,16,zt),new J(8,16,32,32,zt),new J(8,16,128,128,zt),new J(8,32,128,256,zt),new J(32,128,258,1024,zt),new J(32,258,258,4096,zt)],qo=(t)=>{t.window_size=2*t.w_size,dt(t.head),t.max_lazy_match=ne[t.level].max_lazy,t.good_match=ne[t.level].good_length,t.nice_match=ne[t.level].nice_length,t.max_chain_length=ne[t.level].max_chain,t.strstart=0,t.block_start=0,t.lookahead=0,t.insert=0,t.match_length=t.prev_length=C-1,t.match_available=0,t.ins_h=0};function Qo(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=De,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.legacy_hash=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new Uint16Array(Wo*2),this.dyn_dtree=new Uint16Array((2*Zo+1)*2),this.bl_tree=new Uint16Array((2*jo+1)*2),dt(this.dyn_ltree),dt(this.dyn_dtree),dt(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new Uint16Array(Xo+1),this.heap=new Uint16Array(2*In+1),dt(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new Uint16Array(2*In+1),dt(this.depth),this.sym_buf=0,this.lit_bufsize=0,this.sym_next=0,this.sym_end=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}var pe=(t)=>{if(!t)return 1;let n=t.state;if(!n||n.strm!==t||n.status!==Ht&&n.status!==$n&&n.status!==Un&&n.status!==Nn&&n.status!==Bn&&n.status!==Mn&&n.status!==Ct&&n.status!==ee)return 1;return 0},Cr=(t)=>{if(pe(t))return Ot(t,tt);t.total_in=t.total_out=0,t.data_type=Do;let n=t.state;if(n.pending=0,n.pending_out=0,n.wrap<0)n.wrap=-n.wrap;return n.status=n.wrap===2?$n:n.wrap?Ht:Ct,t.adler=n.wrap===2?0:1,n.last_flush=-2,So(n),L},Or=(t)=>{let n=Cr(t);if(n===L)qo(t.state);return n},ta=(t,n)=>{if(pe(t)||t.state.wrap!==2)return tt;return t.state.gzhead=n,L},Rr=(t,n,e,i,r,s,l)=>{if(!t)return tt;let a=1;if(n===Uo)n=6;if(i<0)a=0,i=-i;else if(i>15)a=2,i-=16;if(r<1||r>zo||e!==De||i<8||i>15||n<0||n>9||s<0||s>Mo||i===8&&a!==1)return Ot(t,tt);if(i===8)i=9;let f=new Qo;if(t.state=f,f.strm=t,f.status=Ht,f.wrap=a,f.gzhead=null,f.w_bits=i,f.w_size=1<<f.w_bits,f.w_mask=f.w_size-1,f.legacy_hash=l?1:0,f.hash_bits=r+7,!f.legacy_hash&&f.hash_bits<15)f.hash_bits=15;return f.hash_size=1<<f.hash_bits,f.hash_mask=f.hash_size-1,f.hash_shift=~~((f.hash_bits+C-1)/C),f.window=new Uint8Array(f.w_size*2),f.head=new Uint16Array(f.hash_size),f.prev=new Uint16Array(f.w_size),f.lit_bufsize=1<<r+6,f.pending_buf_size=f.lit_bufsize*4,f.pending_buf=new Uint8Array(f.pending_buf_size),f.sym_buf=f.lit_bufsize,f.sym_end=(f.lit_bufsize-1)*3,f.level=n,f.strategy=s,f.method=e,Or(t)},ea=(t,n)=>Rr(t,n,De,Fo,Po,Lo),na=(t,n)=>{if(pe(t)||n>Ri||n<0)return t?Ot(t,tt):tt;let e=t.state;if(!t.output||t.avail_in!==0&&!t.input||e.status===ee&&n!==W)return Ot(t,t.avail_out===0?xn:tt);let i=e.last_flush;if(e.last_flush=n,e.pending!==0){if(H(t),t.avail_out===0)return e.last_flush=-1,L}else if(t.avail_in===0&&Ui(n)<=Ui(i)&&n!==W)return Ot(t,xn);if(e.status===ee&&t.avail_in!==0)return Ot(t,xn);if(e.status===Ht&&e.wrap===0)e.status=Ct;if(e.status===Ht){let r=De+(e.w_bits-8<<4)<<8,s=-1;if(e.strategy>=Ce||e.level<2)s=0;else if(e.level<6)s=1;else if(e.level===6)s=2;else s=3;if(r|=s<<6,e.strstart!==0)r|=Ko;if(r+=31-r%31,te(e,r),e.strstart!==0)te(e,t.adler>>>16),te(e,t.adler&65535);if(t.adler=1,e.status=Ct,H(t),e.pending!==0)return e.last_flush=-1,L}if(e.status===$n)if(t.adler=0,O(e,31),O(e,139),O(e,8),!e.gzhead){if(O(e,0),O(e,0),O(e,0),O(e,0),O(e,0),O(e,e.level===9?2:e.strategy>=Ce||e.level<2?4:0),O(e,Go),e.status=Ct,H(t),e.pending!==0)return e.last_flush=-1,L}else{if(O(e,(e.gzhead.text?1:0)+(e.gzhead.hcrc?2:0)+(!e.gzhead.extra?0:4)+(!e.gzhead.name?0:8)+(!e.gzhead.comment?0:16)),O(e,e.gzhead.time&255),O(e,e.gzhead.time>>8&255),O(e,e.gzhead.time>>16&255),O(e,e.gzhead.time>>24&255),O(e,e.level===9?2:e.strategy>=Ce||e.level<2?4:0),O(e,e.gzhead.os&255),e.gzhead.extra&&e.gzhead.extra.length)O(e,e.gzhead.extra.length&255),O(e,e.gzhead.extra.length>>8&255);if(e.gzhead.hcrc)t.adler=B(t.adler,e.pending_buf,e.pending,0);e.gzindex=0,e.status=Un}if(e.status===Un){if(e.gzhead.extra){let r=e.pending,s=(e.gzhead.extra.length&65535)-e.gzindex;while(e.pending+s>e.pending_buf_size){let a=e.pending_buf_size-e.pending;if(e.pending_buf.set(e.gzhead.extra.subarray(e.gzindex,e.gzindex+a),e.pending),e.pending=e.pending_buf_size,e.gzhead.hcrc&&e.pending>r)t.adler=B(t.adler,e.pending_buf,e.pending-r,r);if(e.gzindex+=a,H(t),e.pending!==0)return e.last_flush=-1,L;r=0,s-=a}let l=new Uint8Array(e.gzhead.extra);if(e.pending_buf.set(l.subarray(e.gzindex,e.gzindex+s),e.pending),e.pending+=s,e.gzhead.hcrc&&e.pending>r)t.adler=B(t.adler,e.pending_buf,e.pending-r,r);e.gzindex=0}e.status=Nn}if(e.status===Nn){if(e.gzhead.name){let r=e.pending,s;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>r)t.adler=B(t.adler,e.pending_buf,e.pending-r,r);if(H(t),e.pending!==0)return e.last_flush=-1,L;r=0}if(e.gzindex<e.gzhead.name.length)s=e.gzhead.name.charCodeAt(e.gzindex++)&255;else s=0;O(e,s)}while(s!==0);if(e.gzhead.hcrc&&e.pending>r)t.adler=B(t.adler,e.pending_buf,e.pending-r,r);e.gzindex=0}e.status=Bn}if(e.status===Bn){if(e.gzhead.comment){let r=e.pending,s;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>r)t.adler=B(t.adler,e.pending_buf,e.pending-r,r);if(H(t),e.pending!==0)return e.last_flush=-1,L;r=0}if(e.gzindex<e.gzhead.comment.length)s=e.gzhead.comment.charCodeAt(e.gzindex++)&255;else s=0;O(e,s)}while(s!==0);if(e.gzhead.hcrc&&e.pending>r)t.adler=B(t.adler,e.pending_buf,e.pending-r,r)}e.status=Mn}if(e.status===Mn){if(e.gzhead.hcrc){if(e.pending+2>e.pending_buf_size){if(H(t),e.pending!==0)return e.last_flush=-1,L}O(e,t.adler&255),O(e,t.adler>>8&255),t.adler=0}if(e.status=Ct,H(t),e.pending!==0)return e.last_flush=-1,L}if(t.avail_in!==0||e.lookahead!==0||n!==gt&&e.status!==ee){let r=e.level===0?Tr(e,n):e.strategy===Ce?Jo(e,n):e.strategy===Bo?Yo(e,n):ne[e.level].func(e,n);if(r===It||r===Kt)e.status=ee;if(r===D||r===It){if(t.avail_out===0)e.last_flush=-1;return L}if(r===Xt){if(n===Oo)Co(e);else if(n!==Ri){if(Rn(e,0,0,!1),n===Ro){if(dt(e.head),e.lookahead===0)e.strstart=0,e.block_start=0,e.insert=0}}if(H(t),t.avail_out===0)return e.last_flush=-1,L}}if(n!==W)return L;if(e.wrap<=0)return Ii;if(e.wrap===2)O(e,t.adler&255),O(e,t.adler>>8&255),O(e,t.adler>>16&255),O(e,t.adler>>24&255),O(e,t.total_in&255),O(e,t.total_in>>8&255),O(e,t.total_in>>16&255),O(e,t.total_in>>24&255);else te(e,t.adler>>>16),te(e,t.adler&65535);if(H(t),e.wrap>0)e.wrap=-e.wrap;return e.pending!==0?L:Ii},ia=(t)=>{if(pe(t))return tt;let n=t.state.status;return t.state=null,n===Ct?Ot(t,Io):L},ra=(t,n)=>{let e=n.length;if(pe(t))return tt;let i=t.state,r=i.wrap;if(r===2||r===1&&i.status!==Ht||i.lookahead)return tt;if(r===1)t.adler=fe(t.adler,n,e,0);if(i.wrap=0,e>=i.w_size){if(r===0)dt(i.head),i.strstart=0,i.block_start=0,i.insert=0;let f=new Uint8Array(i.w_size);f.set(n.subarray(e-i.w_size,e),0),n=f,e=i.w_size}let{avail_in:s,next_in:l,input:a}=t;t.avail_in=e,t.next_in=0,t.input=n,Zt(i);while(i.lookahead>=C){let f=i.strstart,o=i.lookahead-(C-1);do Ut(i,f),f++;while(--o);i.strstart=f,i.lookahead=C-1,Zt(i)}return i.strstart+=i.lookahead,i.block_start=i.strstart,i.insert=i.lookahead,i.lookahead=0,i.match_length=i.prev_length=C-1,i.match_available=0,t.next_in=l,t.input=a,t.avail_in=s,i.wrap=r,L},sa=ea,oa=Rr,aa=Or,la=Cr,ca=ta,fa=na,ha=ia,da=ra,ua="pako deflate (from Nodeca project)",re={deflateInit:sa,deflateInit2:oa,deflateReset:aa,deflateResetKeep:la,deflateSetHeader:ca,deflate:fa,deflateEnd:ha,deflateSetDictionary:da,deflateInfo:ua},pa=(t,n)=>Object.prototype.hasOwnProperty.call(t,n),ga=function(t){let n=Array.prototype.slice.call(arguments,1);while(n.length){let e=n.shift();if(!e)continue;if(typeof e!=="object")throw TypeError(e+"must be non-object");for(let i in e)if(pa(e,i))t[i]=e[i]}return t},_a=(t)=>{let n=0;for(let i=0,r=t.length;i<r;i++)n+=t[i].length;let e=new Uint8Array(n);for(let i=0,r=0,s=t.length;i<s;i++){let l=t[i];e.set(l,r),r+=l.length}return e},ze={assign:ga,flattenChunks:_a},Ir=!0;try{String.fromCharCode.apply(null,new Uint8Array(1))}catch(t){Ir=!1}var he=new Uint8Array(256);for(let t=0;t<256;t++)he[t]=t>=252?6:t>=248?5:t>=240?4:t>=224?3:t>=192?2:1;he[254]=he[255]=1;var ma=(t)=>{if(typeof TextEncoder==="function"&&TextEncoder.prototype.encode)return new TextEncoder().encode(t);let n,e,i,r,s,l=t.length,a=0;for(r=0;r<l;r++){if(e=t.charCodeAt(r),(e&64512)===55296&&r+1<l){if(i=t.charCodeAt(r+1),(i&64512)===56320)e=65536+(e-55296<<10)+(i-56320),r++}a+=e<128?1:e<2048?2:e<65536?3:4}n=new Uint8Array(a);for(s=0,r=0;s<a;r++){if(e=t.charCodeAt(r),(e&64512)===55296&&r+1<l){if(i=t.charCodeAt(r+1),(i&64512)===56320)e=65536+(e-55296<<10)+(i-56320),r++}if(e<128)n[s++]=e;else if(e<2048)n[s++]=192|e>>>6,n[s++]=128|e&63;else if(e<65536)n[s++]=224|e>>>12,n[s++]=128|e>>>6&63,n[s++]=128|e&63;else n[s++]=240|e>>>18,n[s++]=128|e>>>12&63,n[s++]=128|e>>>6&63,n[s++]=128|e&63}return n},xa=(t,n)=>{if(n<65534){if(t.subarray&&Ir)return String.fromCharCode.apply(null,t.length===n?t:t.subarray(0,n))}let e="";for(let i=0;i<n;i++)e+=String.fromCharCode(t[i]);return e},wa=(t,n)=>{let e=n||t.length;if(typeof TextDecoder==="function"&&TextDecoder.prototype.decode)return new TextDecoder().decode(t.subarray(0,n));let i,r,s=Array(e*2);for(r=0,i=0;i<e;){let l=t[i++];if(l<128){s[r++]=l;continue}let a=he[l];if(a>4){s[r++]=65533,i+=a-1;continue}l&=a===2?31:a===3?15:7;while(a>1&&i<e)l=l<<6|t[i++]&63,a--;if(a>1){s[r++]=65533;continue}if(l<65536)s[r++]=l;else l-=65536,s[r++]=55296|l>>10&1023,s[r++]=56320|l&1023}return xa(s,r)},ya=(t,n)=>{if(n=n||t.length,n>t.length)n=t.length;let e=n-1;while(e>=0&&(t[e]&192)===128)e--;if(e<0)return n;if(e===0)return n;return e+he[t[e]]>n?e:n},de={string2buf:ma,buf2string:wa,utf8border:ya};function ba(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}var Ur=ba,Nr=Object.prototype.toString,{Z_NO_FLUSH:ka,Z_SYNC_FLUSH:va,Z_FULL_FLUSH:Ea,Z_FINISH:Aa,Z_OK:Me,Z_STREAM_END:Sa,Z_DEFAULT_COMPRESSION:Ta,Z_DEFAULT_STRATEGY:Ca,Z_DEFLATED:Oa}=Wt,Ra={level:Ta,method:Oa,chunkSize:16384,windowBits:15,memLevel:8,strategy:Ca,legacyHash:!0};function ge(t){this.options=ze.assign({},Ra,t||{});let n=this.options;if(n.raw&&n.windowBits>0)n.windowBits=-n.windowBits;else if(n.gzip&&n.windowBits>0&&n.windowBits<16)n.windowBits+=16;this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new Ur,this.strm.avail_out=0;let e=re.deflateInit2(this.strm,n.level,n.method,n.windowBits,n.memLevel,n.strategy,n.legacyHash);if(e!==Me)throw Error(Rt[e]);if(n.header)re.deflateSetHeader(this.strm,n.header);if(n.dictionary){let i;if(typeof n.dictionary==="string")i=de.string2buf(n.dictionary);else if(Nr.call(n.dictionary)==="[object ArrayBuffer]")i=new Uint8Array(n.dictionary);else i=n.dictionary;if(e=re.deflateSetDictionary(this.strm,i),e!==Me)throw Error(Rt[e]);this._dict_set=!0}}ge.prototype.push=function(t,n){let e=this.strm,i=this.options.chunkSize,r,s;if(this.ended)return!1;if(n===~~n)s=n;else s=n===!0?Aa:ka;if(typeof t==="string")e.input=de.string2buf(t);else if(Nr.call(t)==="[object ArrayBuffer]")e.input=new Uint8Array(t);else e.input=t;e.next_in=0,e.avail_in=e.input.length;for(;;){if(e.avail_out===0)e.output=new Uint8Array(i),e.next_out=0,e.avail_out=i;if((s===va||s===Ea)&&e.avail_out<=6){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(r=re.deflate(e,s),r===Sa){if(e.next_out>0)this.onData(e.output.subarray(0,e.next_out));return r=re.deflateEnd(this.strm),this.onEnd(r),this.ended=!0,r===Me}if(e.avail_out===0){this.onData(e.output);continue}if(s>0&&e.next_out>0){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(e.avail_in===0)break}return!0};ge.prototype.onData=function(t){this.chunks.push(t)};ge.prototype.onEnd=function(t){if(t===Me)this.result=ze.flattenChunks(this.chunks);this.chunks=[],this.err=t,this.msg=this.strm.msg};function Zn(t,n){let e=new ge(n);if(e.push(t,!0),e.err)throw e.msg||Rt[e.err];return e.result}function Ia(t,n){return n=n||{},n.raw=!0,Zn(t,n)}function Ua(t,n){return n=n||{},n.gzip=!0,Zn(t,n)}var Na=ge,Ba=Zn,Ma=Ia,La=Ua,Da=Wt,za={Deflate:Na,deflate:Ba,deflateRaw:Ma,gzip:La,constants:Da},Oe=16209,Fa=16191,Pa=function(n,e){let i,r,s,l,a,f,o,c,u,d,h,p,y,m,_,k,x,g,b,S,w,T,A,v,E=n.state;i=n.next_in,A=n.input,r=i+(n.avail_in-5),s=n.next_out,v=n.output,l=s-(e-n.avail_out),a=s+(n.avail_out-257),f=E.dmax,o=E.wsize,c=E.whave,u=E.wnext,d=E.window,h=E.hold,p=E.bits,y=E.lencode,m=E.distcode,_=(1<<E.lenbits)-1,k=(1<<E.distbits)-1;t:do{if(p<15)h+=A[i++]<<p,p+=8,h+=A[i++]<<p,p+=8;x=y[h&_];e:for(;;){if(g=x>>>24,h>>>=g,p-=g,g=x>>>16&255,g===0)v[s++]=x&65535;else if(g&16){if(b=x&65535,g&=15,g){if(p<g)h+=A[i++]<<p,p+=8;b+=h&(1<<g)-1,h>>>=g,p-=g}if(p<15)h+=A[i++]<<p,p+=8,h+=A[i++]<<p,p+=8;x=m[h&k];n:for(;;){if(g=x>>>24,h>>>=g,p-=g,g=x>>>16&255,g&16){if(S=x&65535,g&=15,p<g){if(h+=A[i++]<<p,p+=8,p<g)h+=A[i++]<<p,p+=8}if(S+=h&(1<<g)-1,S>f){n.msg="invalid distance too far back",E.mode=Oe;break t}if(h>>>=g,p-=g,g=s-l,S>g){if(g=S-g,g>c){if(E.sane){n.msg="invalid distance too far back",E.mode=Oe;break t}}if(w=0,T=d,u===0){if(w+=o-g,g<b){b-=g;do v[s++]=d[w++];while(--g);w=s-S,T=v}}else if(u<g){if(w+=o+u-g,g-=u,g<b){b-=g;do v[s++]=d[w++];while(--g);if(w=0,u<b){g=u,b-=g;do v[s++]=d[w++];while(--g);w=s-S,T=v}}}else if(w+=u-g,g<b){b-=g;do v[s++]=d[w++];while(--g);w=s-S,T=v}while(b>2)v[s++]=T[w++],v[s++]=T[w++],v[s++]=T[w++],b-=3;if(b){if(v[s++]=T[w++],b>1)v[s++]=T[w++]}}else{w=s-S;do v[s++]=v[w++],v[s++]=v[w++],v[s++]=v[w++],b-=3;while(b>2);if(b){if(v[s++]=v[w++],b>1)v[s++]=v[w++]}}}else if((g&64)===0){x=m[(x&65535)+(h&(1<<g)-1)];continue n}else{n.msg="invalid distance code",E.mode=Oe;break t}break}}else if((g&64)===0){x=y[(x&65535)+(h&(1<<g)-1)];continue e}else if(g&32){E.mode=Fa;break t}else{n.msg="invalid literal/length code",E.mode=Oe;break t}break}}while(i<r&&s<a);b=p>>3,i-=b,p-=b<<3,h&=(1<<p)-1,n.next_in=i,n.next_out=s,n.avail_in=i<r?5+(r-i):5-(i-r),n.avail_out=s<a?257+(a-s):257-(s-a),E.hold=h,E.bits=p;return},Ft=15,Ni=852,Bi=592,Mi=0,yn=1,Li=2,$a=new Uint16Array([3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0]),Ha=new Uint8Array([16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,199,75]),Za=new Uint16Array([1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0]),ja=new Uint8Array([16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64]),Wa=(t,n,e,i,r,s,l,a)=>{let f=a.bits,o=0,c=0,u=0,d=0,h=0,p=0,y=0,m=0,_=0,k=0,x,g,b,S,w,T=null,A,v=new Uint16Array(Ft+1),E=new Uint16Array(Ft+1),z=null,Y,G,it;for(o=0;o<=Ft;o++)v[o]=0;for(c=0;c<i;c++)v[n[e+c]]++;h=f;for(d=Ft;d>=1;d--)if(v[d]!==0)break;if(h>d)h=d;if(d===0)return r[s++]=20971520,r[s++]=20971520,a.bits=1,0;for(u=1;u<d;u++)if(v[u]!==0)break;if(h<u)h=u;m=1;for(o=1;o<=Ft;o++)if(m<<=1,m-=v[o],m<0)return-1;if(m>0&&(t===Mi||d!==1))return-1;E[1]=0;for(o=1;o<Ft;o++)E[o+1]=E[o]+v[o];for(c=0;c<i;c++)if(n[e+c]!==0)l[E[n[e+c]]++]=c;if(t===Mi)T=z=l,A=20;else if(t===yn)T=$a,z=Ha,A=257;else T=Za,z=ja,A=0;if(k=0,c=0,o=u,w=s,p=h,y=0,b=-1,_=1<<h,S=_-1,t===yn&&_>Ni||t===Li&&_>Bi)return 1;for(;;){if(Y=o-y,l[c]+1<A)G=0,it=l[c];else if(l[c]>=A)G=z[l[c]-A],it=T[l[c]-A];else G=96,it=0;x=1<<o-y,g=1<<p,u=g;do g-=x,r[w+(k>>y)+g]=Y<<24|G<<16|it|0;while(g!==0);x=1<<o-1;while(k&x)x>>=1;if(x!==0)k&=x-1,k+=x;else k=0;if(c++,--v[o]===0){if(o===d)break;o=n[e+l[c]]}if(o>h&&(k&S)!==b){if(y===0)y=h;w+=u,p=o-y,m=1<<p;while(p+y<d){if(m-=v[p+y],m<=0)break;p++,m<<=1}if(_+=1<<p,t===yn&&_>Ni||t===Li&&_>Bi)return 1;b=k&S,r[b]=h<<24|p<<16|w-s|0}}if(k!==0)r[w+k]=o-y<<24|4194304|0;return a.bits=h,0},se=Wa,Xa=0,Br=1,Mr=2,{Z_FINISH:Di,Z_BLOCK:Ka,Z_TREES:Re,Z_OK:Nt,Z_STREAM_END:Ga,Z_NEED_DICT:Va,Z_STREAM_ERROR:X,Z_DATA_ERROR:Lr,Z_MEM_ERROR:Dr,Z_BUF_ERROR:Ya,Z_DEFLATED:zi}=Wt,Fe=16180,Fi=16181,Pi=16182,$i=16183,Hi=16184,Zi=16185,ji=16186,Wi=16187,Xi=16188,Ki=16189,Le=16190,at=16191,bn=16192,Gi=16193,kn=16194,Vi=16195,Yi=16196,Ji=16197,qi=16198,Ie=16199,Ue=16200,Qi=16201,tr=16202,er=16203,nr=16204,ir=16205,vn=16206,rr=16207,sr=16208,U=16209,zr=16210,Fr=16211,Ja=852,qa=592,Qa=15,tl=Qa,or=(t)=>(t>>>24&255)+(t>>>8&65280)+((t&65280)<<8)+((t&255)<<24);function el(){this.strm=null,this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new Uint16Array(320),this.work=new Uint16Array(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}var Bt=(t)=>{if(!t)return 1;let n=t.state;if(!n||n.strm!==t||n.mode<Fe||n.mode>Fr)return 1;return 0},Pr=(t)=>{if(Bt(t))return X;let n=t.state;if(t.total_in=t.total_out=n.total=0,t.msg="",n.wrap)t.adler=n.wrap&1;return n.mode=Fe,n.last=0,n.havedict=0,n.flags=-1,n.dmax=32768,n.head=null,n.hold=0,n.bits=0,n.lencode=n.lendyn=new Int32Array(Ja),n.distcode=n.distdyn=new Int32Array(qa),n.sane=1,n.back=-1,Nt},$r=(t)=>{if(Bt(t))return X;let n=t.state;return n.wsize=0,n.whave=0,n.wnext=0,Pr(t)},Hr=(t,n)=>{let e;if(Bt(t))return X;let i=t.state;if(n<0)e=0,n=-n;else if(e=(n>>4)+5,n<48)n&=15;if(n&&(n<8||n>15))return X;if(i.window!==null&&i.wbits!==n)i.window=null;return i.wrap=e,i.wbits=n,$r(t)},Zr=(t,n)=>{if(!t)return X;let e=new el;t.state=e,e.strm=t,e.window=null,e.mode=Fe;let i=Hr(t,n);if(i!==Nt)t.state=null;return i},nl=(t)=>Zr(t,tl),ar=!0,En,An,il=(t)=>{if(ar){En=new Int32Array(512),An=new Int32Array(32);let n=0;while(n<144)t.lens[n++]=8;while(n<256)t.lens[n++]=9;while(n<280)t.lens[n++]=7;while(n<288)t.lens[n++]=8;se(Br,t.lens,0,288,En,0,t.work,{bits:9}),n=0;while(n<32)t.lens[n++]=5;se(Mr,t.lens,0,32,An,0,t.work,{bits:5}),ar=!1}t.lencode=En,t.lenbits=9,t.distcode=An,t.distbits=5},jr=(t,n,e,i)=>{let r,s=t.state;if(s.window===null)s.window=new Uint8Array(1<<s.wbits);if(s.wsize===0)s.wsize=1<<s.wbits,s.wnext=0,s.whave=0;if(i>=s.wsize)s.window.set(n.subarray(e-s.wsize,e),0),s.wnext=0,s.whave=s.wsize;else{if(r=s.wsize-s.wnext,r>i)r=i;if(s.window.set(n.subarray(e-i,e-i+r),s.wnext),i-=r,i)s.window.set(n.subarray(e-i,e),0),s.wnext=i,s.whave=s.wsize;else{if(s.wnext+=r,s.wnext===s.wsize)s.wnext=0;if(s.whave<s.wsize)s.whave+=r}}return 0},rl=(t,n)=>{let e,i,r,s,l,a,f,o,c,u,d,h,p,y,m=0,_,k,x,g,b,S,w,T,A=new Uint8Array(4),v,E,z=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]);if(Bt(t)||!t.output||!t.input&&t.avail_in!==0)return X;if(e=t.state,e.mode===at)e.mode=bn;l=t.next_out,r=t.output,f=t.avail_out,s=t.next_in,i=t.input,a=t.avail_in,o=e.hold,c=e.bits,u=a,d=f,T=Nt;t:for(;;)switch(e.mode){case Fe:if(e.wrap===0){e.mode=bn;break}while(c<16){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.wrap&2&&o===35615){if(e.wbits===0)e.wbits=15;e.check=0,A[0]=o&255,A[1]=o>>>8&255,e.check=B(e.check,A,2,0),o=0,c=0,e.mode=Fi;break}if(e.head)e.head.done=!1;if(!(e.wrap&1)||(((o&255)<<8)+(o>>8))%31){t.msg="incorrect header check",e.mode=U;break}if((o&15)!==zi){t.msg="unknown compression method",e.mode=U;break}if(o>>>=4,c-=4,w=(o&15)+8,e.wbits===0)e.wbits=w;if(w>15||w>e.wbits){t.msg="invalid window size",e.mode=U;break}e.dmax=1<<e.wbits,e.flags=0,t.adler=e.check=1,e.mode=o&512?Ki:at,o=0,c=0;break;case Fi:while(c<16){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.flags=o,(e.flags&255)!==zi){t.msg="unknown compression method",e.mode=U;break}if(e.flags&57344){t.msg="unknown header flags set",e.mode=U;break}if(e.head)e.head.text=o>>8&1;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,e.check=B(e.check,A,2,0);o=0,c=0,e.mode=Pi;case Pi:while(c<32){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.head)e.head.time=o;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,A[2]=o>>>16&255,A[3]=o>>>24&255,e.check=B(e.check,A,4,0);o=0,c=0,e.mode=$i;case $i:while(c<16){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.head)e.head.xflags=o&255,e.head.os=o>>8;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,e.check=B(e.check,A,2,0);o=0,c=0,e.mode=Hi;case Hi:if(e.flags&1024){while(c<16){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.length=o,e.head)e.head.extra_len=o;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,e.check=B(e.check,A,2,0);o=0,c=0}else if(e.head)e.head.extra=null;e.mode=Zi;case Zi:if(e.flags&1024){if(h=e.length,h>a)h=a;if(h){if(e.head){if(w=e.head.extra_len-e.length,!e.head.extra)e.head.extra=new Uint8Array(e.head.extra_len);e.head.extra.set(i.subarray(s,s+h),w)}if(e.flags&512&&e.wrap&4)e.check=B(e.check,i,h,s);a-=h,s+=h,e.length-=h}if(e.length)break t}e.length=0,e.mode=ji;case ji:if(e.flags&2048){if(a===0)break t;h=0;do if(w=i[s+h++],e.head&&w&&e.length<65536)e.head.name+=String.fromCharCode(w);while(w&&h<a);if(e.flags&512&&e.wrap&4)e.check=B(e.check,i,h,s);if(a-=h,s+=h,w)break t}else if(e.head)e.head.name=null;e.length=0,e.mode=Wi;case Wi:if(e.flags&4096){if(a===0)break t;h=0;do if(w=i[s+h++],e.head&&w&&e.length<65536)e.head.comment+=String.fromCharCode(w);while(w&&h<a);if(e.flags&512&&e.wrap&4)e.check=B(e.check,i,h,s);if(a-=h,s+=h,w)break t}else if(e.head)e.head.comment=null;e.mode=Xi;case Xi:if(e.flags&512){while(c<16){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.wrap&4&&o!==(e.check&65535)){t.msg="header crc mismatch",e.mode=U;break}o=0,c=0}if(e.head)e.head.hcrc=e.flags>>9&1,e.head.done=!0;t.adler=e.check=0,e.mode=at;break;case Ki:while(c<32){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}t.adler=e.check=or(o),o=0,c=0,e.mode=Le;case Le:if(e.havedict===0)return t.next_out=l,t.avail_out=f,t.next_in=s,t.avail_in=a,e.hold=o,e.bits=c,Va;t.adler=e.check=1,e.mode=at;case at:if(n===Ka||n===Re)break t;case bn:if(e.last){o>>>=c&7,c-=c&7,e.mode=vn;break}while(c<3){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}switch(e.last=o&1,o>>>=1,c-=1,o&3){case 0:e.mode=Gi;break;case 1:if(il(e),e.mode=Ie,n===Re){o>>>=2,c-=2;break t}break;case 2:e.mode=Yi;break;case 3:t.msg="invalid block type",e.mode=U}o>>>=2,c-=2;break;case Gi:o>>>=c&7,c-=c&7;while(c<32){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if((o&65535)!==(o>>>16^65535)){t.msg="invalid stored block lengths",e.mode=U;break}if(e.length=o&65535,o=0,c=0,e.mode=kn,n===Re)break t;case kn:e.mode=Vi;case Vi:if(h=e.length,h){if(h>a)h=a;if(h>f)h=f;if(h===0)break t;r.set(i.subarray(s,s+h),l),a-=h,s+=h,f-=h,l+=h,e.length-=h;break}e.mode=at;break;case Yi:while(c<14){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.nlen=(o&31)+257,o>>>=5,c-=5,e.ndist=(o&31)+1,o>>>=5,c-=5,e.ncode=(o&15)+4,o>>>=4,c-=4,e.nlen>286||e.ndist>30){t.msg="too many length or distance symbols",e.mode=U;break}e.have=0,e.mode=Ji;case Ji:while(e.have<e.ncode){while(c<3){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}e.lens[z[e.have++]]=o&7,o>>>=3,c-=3}while(e.have<19)e.lens[z[e.have++]]=0;if(e.lencode=e.lendyn,e.lenbits=7,v={bits:e.lenbits},T=se(Xa,e.lens,0,19,e.lencode,0,e.work,v),e.lenbits=v.bits,T){t.msg="invalid code lengths set",e.mode=U;break}e.have=0,e.mode=qi;case qi:while(e.have<e.nlen+e.ndist){for(;;){if(m=e.lencode[o&(1<<e.lenbits)-1],_=m>>>24,k=m>>>16&255,x=m&65535,_<=c)break;if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(x<16)o>>>=_,c-=_,e.lens[e.have++]=x;else{if(x===16){E=_+2;while(c<E){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(o>>>=_,c-=_,e.have===0){t.msg="invalid bit length repeat",e.mode=U;break}w=e.lens[e.have-1],h=3+(o&3),o>>>=2,c-=2}else if(x===17){E=_+3;while(c<E){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}o>>>=_,c-=_,w=0,h=3+(o&7),o>>>=3,c-=3}else{E=_+7;while(c<E){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}o>>>=_,c-=_,w=0,h=11+(o&127),o>>>=7,c-=7}if(e.have+h>e.nlen+e.ndist){t.msg="invalid bit length repeat",e.mode=U;break}while(h--)e.lens[e.have++]=w}}if(e.mode===U)break;if(e.lens[256]===0){t.msg="invalid code -- missing end-of-block",e.mode=U;break}if(e.lenbits=9,v={bits:e.lenbits},T=se(Br,e.lens,0,e.nlen,e.lencode,0,e.work,v),e.lenbits=v.bits,T){t.msg="invalid literal/lengths set",e.mode=U;break}if(e.distbits=6,e.distcode=e.distdyn,v={bits:e.distbits},T=se(Mr,e.lens,e.nlen,e.ndist,e.distcode,0,e.work,v),e.distbits=v.bits,T){t.msg="invalid distances set",e.mode=U;break}if(e.mode=Ie,n===Re)break t;case Ie:e.mode=Ue;case Ue:if(a>=6&&f>=258){if(t.next_out=l,t.avail_out=f,t.next_in=s,t.avail_in=a,e.hold=o,e.bits=c,Pa(t,d),l=t.next_out,r=t.output,f=t.avail_out,s=t.next_in,i=t.input,a=t.avail_in,o=e.hold,c=e.bits,e.mode===at)e.back=-1;break}e.back=0;for(;;){if(m=e.lencode[o&(1<<e.lenbits)-1],_=m>>>24,k=m>>>16&255,x=m&65535,_<=c)break;if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(k&&(k&240)===0){g=_,b=k,S=x;for(;;){if(m=e.lencode[S+((o&(1<<g+b)-1)>>g)],_=m>>>24,k=m>>>16&255,x=m&65535,g+_<=c)break;if(a===0)break t;a--,o+=i[s++]<<c,c+=8}o>>>=g,c-=g,e.back+=g}if(o>>>=_,c-=_,e.back+=_,e.length=x,k===0){e.mode=ir;break}if(k&32){e.back=-1,e.mode=at;break}if(k&64){t.msg="invalid literal/length code",e.mode=U;break}e.extra=k&15,e.mode=Qi;case Qi:if(e.extra){E=e.extra;while(c<E){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}e.length+=o&(1<<e.extra)-1,o>>>=e.extra,c-=e.extra,e.back+=e.extra}e.was=e.length,e.mode=tr;case tr:for(;;){if(m=e.distcode[o&(1<<e.distbits)-1],_=m>>>24,k=m>>>16&255,x=m&65535,_<=c)break;if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if((k&240)===0){g=_,b=k,S=x;for(;;){if(m=e.distcode[S+((o&(1<<g+b)-1)>>g)],_=m>>>24,k=m>>>16&255,x=m&65535,g+_<=c)break;if(a===0)break t;a--,o+=i[s++]<<c,c+=8}o>>>=g,c-=g,e.back+=g}if(o>>>=_,c-=_,e.back+=_,k&64){t.msg="invalid distance code",e.mode=U;break}e.offset=x,e.extra=k&15,e.mode=er;case er:if(e.extra){E=e.extra;while(c<E){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}e.offset+=o&(1<<e.extra)-1,o>>>=e.extra,c-=e.extra,e.back+=e.extra}if(e.offset>e.dmax){t.msg="invalid distance too far back",e.mode=U;break}e.mode=nr;case nr:if(f===0)break t;if(h=d-f,e.offset>h){if(h=e.offset-h,h>e.whave){if(e.sane){t.msg="invalid distance too far back",e.mode=U;break}}if(h>e.wnext)h-=e.wnext,p=e.wsize-h;else p=e.wnext-h;if(h>e.length)h=e.length;y=e.window}else y=r,p=l-e.offset,h=e.length;if(h>f)h=f;f-=h,e.length-=h;do r[l++]=y[p++];while(--h);if(e.length===0)e.mode=Ue;break;case ir:if(f===0)break t;r[l++]=e.length,f--,e.mode=Ue;break;case vn:if(e.wrap){while(c<32){if(a===0)break t;a--,o|=i[s++]<<c,c+=8}if(d-=f,t.total_out+=d,e.total+=d,e.wrap&4&&d)t.adler=e.check=e.flags?B(e.check,r,d,l-d):fe(e.check,r,d,l-d);if(d=f,e.wrap&4&&(e.flags?o:or(o))!==e.check){t.msg="incorrect data check",e.mode=U;break}o=0,c=0}e.mode=rr;case rr:if(e.wrap&&e.flags){while(c<32){if(a===0)break t;a--,o+=i[s++]<<c,c+=8}if(e.wrap&4&&o!==(e.total&4294967295)){t.msg="incorrect length check",e.mode=U;break}o=0,c=0}e.mode=sr;case sr:T=Ga;break t;case U:T=Lr;break t;case zr:return Dr;case Fr:default:return X}if(t.next_out=l,t.avail_out=f,t.next_in=s,t.avail_in=a,e.hold=o,e.bits=c,e.wsize||d!==t.avail_out&&e.mode<U&&(e.mode<vn||n!==Di)){if(jr(t,t.output,t.next_out,d-t.avail_out));}if(u-=t.avail_in,d-=t.avail_out,t.total_in+=u,t.total_out+=d,e.total+=d,e.wrap&4&&d)t.adler=e.check=e.flags?B(e.check,r,d,t.next_out-d):fe(e.check,r,d,t.next_out-d);if(t.data_type=e.bits+(e.last?64:0)+(e.mode===at?128:0)+(e.mode===Ie||e.mode===kn?256:0),(u===0&&d===0||n===Di)&&T===Nt)T=Ya;return T},sl=(t)=>{if(Bt(t))return X;let n=t.state;if(n.window)n.window=null;return t.state=null,Nt},ol=(t,n)=>{if(Bt(t))return X;let e=t.state;if((e.wrap&2)===0)return X;return e.head=n,n.done=!1,Nt},al=(t,n)=>{let e=n.length,i,r,s;if(Bt(t))return X;if(i=t.state,i.wrap!==0&&i.mode!==Le)return X;if(i.mode===Le){if(r=1,r=fe(r,n,e,0),r!==i.check)return Lr}if(s=jr(t,n,e,e),s)return i.mode=zr,Dr;return i.havedict=1,Nt},ll=$r,cl=Hr,fl=Pr,hl=nl,dl=Zr,ul=rl,pl=sl,gl=ol,_l=al,ml="pako inflate (from Nodeca project)",q={inflateReset:ll,inflateReset2:cl,inflateResetKeep:fl,inflateInit:hl,inflateInit2:dl,inflate:ul,inflateEnd:pl,inflateGetHeader:gl,inflateSetDictionary:_l,inflateInfo:ml};function xl(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}var wl=xl,Wr=Object.prototype.toString,{Z_NO_FLUSH:yl,Z_FINISH:lr,Z_OK:$t,Z_STREAM_END:Sn,Z_NEED_DICT:Tn,Z_STREAM_ERROR:bl,Z_DATA_ERROR:cr,Z_MEM_ERROR:kl,Z_BUF_ERROR:fr}=Wt,vl={chunkSize:65536,windowBits:15,to:""};function _e(t){this.options=ze.assign({},vl,t||{});let n=this.options;if(n.raw&&n.windowBits>=0&&n.windowBits<16){if(n.windowBits=-n.windowBits,n.windowBits===0)n.windowBits=-15}if(n.windowBits>=0&&n.windowBits<16&&!(t&&t.windowBits))n.windowBits+=32;if(n.windowBits>15&&n.windowBits<48){if((n.windowBits&15)===0)n.windowBits|=15}this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new Ur,this.strm.avail_out=0;let e=q.inflateInit2(this.strm,n.windowBits);if(e!==$t)throw Error(Rt[e]);if(this.header=new wl,q.inflateGetHeader(this.strm,this.header),n.dictionary){if(typeof n.dictionary==="string")n.dictionary=de.string2buf(n.dictionary);else if(Wr.call(n.dictionary)==="[object ArrayBuffer]")n.dictionary=new Uint8Array(n.dictionary);if(n.raw){if(e=q.inflateSetDictionary(this.strm,n.dictionary),e!==$t)throw Error(Rt[e])}}}_e.prototype.push=function(t,n){let e=this.strm,i=this.options.chunkSize,r=this.options.dictionary,s,l,a;if(this.ended)return!1;if(n===~~n)l=n;else l=n===!0?lr:yl;if(Wr.call(t)==="[object ArrayBuffer]")e.input=new Uint8Array(t);else e.input=t;e.next_in=0,e.avail_in=e.input.length;for(;;){if(e.avail_out===0)e.output=new Uint8Array(i),e.next_out=0,e.avail_out=i;if(s=q.inflate(e,l),s===Tn&&r){if(s=q.inflateSetDictionary(e,r),s===$t)s=q.inflate(e,l);else if(s===cr)s=Tn}while(e.avail_in>0&&s===Sn&&e.state.wrap&2&&e.state.flags!==0&&e.input[e.next_in]!==0)q.inflateReset(e),s=q.inflate(e,l);switch(s){case bl:case cr:case Tn:case kl:return this.onEnd(s),this.ended=!0,!1}if(a=e.avail_out,e.next_out){if(e.avail_out===0||s===Sn||l>0)if(this.options.to==="string"){let f=de.utf8border(e.output,e.next_out),o=e.next_out-f,c=de.buf2string(e.output,f);if(e.next_out=o,e.avail_out=i-o,o)e.output.set(e.output.subarray(f,f+o),0);this.onData(c)}else this.onData(e.output.length===e.next_out?e.output:e.output.subarray(0,e.next_out)),e.avail_out=0,e.next_out=0}if((s===$t||s===fr)&&a===0)continue;if(s===Sn)return s=q.inflateEnd(this.strm),this.onEnd(s),this.ended=!0,!0;if(e.avail_in===0){if(l===lr)return s=q.inflateEnd(this.strm),this.onEnd(s===$t?fr:s),this.ended=!0,!1;break}}return!0};_e.prototype.onData=function(t){this.chunks.push(t)};_e.prototype.onEnd=function(t){if(t===$t)if(this.options.to==="string")this.result=this.chunks.join("");else this.result=ze.flattenChunks(this.chunks);this.chunks=[],this.err=t,this.msg=this.strm.msg};function jn(t,n){let e=new _e(n);if(e.push(t,!0),e.err)throw e.msg||Rt[e.err];return e.result}function El(t,n){return n=n||{},n.raw=!0,jn(t,n)}var Al=_e,Sl=jn,Tl=El,Cl=jn,Ol=Wt,Rl={Inflate:Al,inflate:Sl,inflateRaw:Tl,ungzip:Cl,constants:Ol},{Deflate:Wc,deflate:Il,deflateRaw:Xc,gzip:Kc}=za,{Inflate:Ul,inflate:Nl,inflateRaw:Gc,ungzip:Vc}=Rl;var Xr=Il;var Wn=Ul,Kr=Nl;var Vr=[];for(let t=0;t<256;t++){let n=t;for(let e=0;e<8;e++)if(n&1)n=3988292384^n>>>1;else n=n>>>1;Vr[t]=n}var Gr=4294967295;function Bl(t,n,e){let i=t;for(let r=0;r<e;r++)i=Vr[(i^n[r])&255]^i>>>8;return i}function Yr(t,n){return(Bl(Gr,t,n)^Gr)>>>0}function Xn(t,n,e){let i=t.readUint32(),r=Yr(new Uint8Array(t.buffer,t.byteOffset+t.offset-n-4,n),n);if(r!==i)throw Error(`CRC mismatch for chunk ${e}. Expected ${i}, found ${r}`)}function _t(t,n){t.writeUint32(Yr(new Uint8Array(t.buffer,t.byteOffset+t.offset-n,n),n))}function Pe(t,n,e){for(let i=0;i<e;i++)n[i]=t[i]}function $e(t,n,e,i){let r=0;for(;r<i;r++)n[r]=t[r];for(;r<e;r++)n[r]=t[r]+n[r-i]&255}function He(t,n,e,i){let r=0;if(e.length===0)for(;r<i;r++)n[r]=t[r];else for(;r<i;r++)n[r]=t[r]+e[r]&255}function Ze(t,n,e,i,r){let s=0;if(e.length===0){for(;s<r;s++)n[s]=t[s];for(;s<i;s++)n[s]=t[s]+(n[s-r]>>1)&255}else{for(;s<r;s++)n[s]=t[s]+(e[s]>>1)&255;for(;s<i;s++)n[s]=t[s]+(n[s-r]+e[s]>>1)&255}}function je(t,n,e,i,r){let s=0;if(e.length===0){for(;s<r;s++)n[s]=t[s];for(;s<i;s++)n[s]=t[s]+n[s-r]&255}else{for(;s<r;s++)n[s]=t[s]+e[s]&255;for(;s<i;s++)n[s]=t[s]+Ml(n[s-r],e[s],e[s-r])&255}}function Ml(t,n,e){let i=t+n-e,r=Math.abs(i-t),s=Math.abs(i-n),l=Math.abs(i-e);if(r<=s&&r<=l)return t;else if(s<=l)return n;else return e}function Jr(t,n,e,i,r,s){switch(t){case 0:Pe(n,e,r);break;case 1:$e(n,e,r,s);break;case 2:He(n,e,i,r);break;case 3:Ze(n,e,i,r,s);break;case 4:je(n,e,i,r,s);break;default:throw Error(`Unsupported filter: ${t}`)}}var Ll=new Uint16Array([255]),Dl=new Uint8Array(Ll.buffer),zl=Dl[0]===255;function qr(t){let{data:n,width:e,height:i,channels:r,depth:s}=t,l=[{x:0,y:0,xStep:8,yStep:8},{x:4,y:0,xStep:8,yStep:8},{x:0,y:4,xStep:4,yStep:8},{x:2,y:0,xStep:4,yStep:4},{x:0,y:2,xStep:2,yStep:4},{x:1,y:0,xStep:2,yStep:2},{x:0,y:1,xStep:1,yStep:2}],a=Math.ceil(s/8)*r,f=new Uint8Array(i*e*a),o=0;for(let c=0;c<7;c++){let u=l[c],d=Math.ceil((e-u.x)/u.xStep),h=Math.ceil((i-u.y)/u.yStep);if(d<=0||h<=0)continue;let p=d*a,y=new Uint8Array(p);for(let m=0;m<h;m++){let _=n[o++],k=n.subarray(o,o+p);o+=p;let x=new Uint8Array(p);Jr(_,k,x,y,p,a),y.set(x);for(let g=0;g<d;g++){let b=u.x+g*u.xStep,S=u.y+m*u.yStep;if(b>=e||S>=i)continue;for(let w=0;w<a;w++)f[(S*e+b)*a+w]=x[g*a+w]}}}if(s===16){let c=new Uint16Array(f.buffer);if(zl)for(let u=0;u<c.length;u++)c[u]=Fl(c[u]);return c}else return f}function Fl(t){return(t&255)<<8|t>>8&255}var Pl=new Uint16Array([255]),$l=new Uint8Array(Pl.buffer),Hl=$l[0]===255,Zl=new Uint8Array(0);function Kn(t){let{data:n,width:e,height:i,channels:r,depth:s}=t,l=Math.ceil(s/8)*r,a=Math.ceil(s/8*r*e),f=new Uint8Array(i*a),o=Zl,c=0,u,d;for(let h=0;h<i;h++){switch(u=n.subarray(c+1,c+1+a),d=f.subarray(h*a,(h+1)*a),n[c]){case 0:Pe(u,d,a);break;case 1:$e(u,d,a,l);break;case 2:He(u,d,o,a);break;case 3:Ze(u,d,o,a,l);break;case 4:je(u,d,o,a,l);break;default:throw Error(`Unsupported filter: ${n[c]}`)}o=d,c+=a+1}if(s===16){let h=new Uint16Array(f.buffer);if(Hl)for(let p=0;p<h.length;p++)h[p]=jl(h[p]);return h}else return f}function jl(t){return(t&255)<<8|t>>8&255}var me=Uint8Array.of(137,80,78,71,13,10,26,10);function Qr(t){t.writeBytes(me)}function Gn(t){if(!ts(t.readBytes(me.length)))throw Error("wrong PNG signature")}function ts(t){if(t.length<me.length)return!1;for(let n=0;n<me.length;n++)if(t[n]!==me[n])return!1;return!0}var Vn="tEXt",es=0,ns=new TextDecoder("latin1");function is(t){if(rs(t),t.length===0||t.length>79)throw Error("keyword length must be between 1 and 79")}var Wl=/^[\u0000-\u00FF]*$/;function rs(t){if(!Wl.test(t))throw Error("invalid latin1 text")}function ss(t,n,e){let i=Yn(n);t[i]=Xl(n,e-i.length-1)}function os(t,n,e){is(n),rs(e);let i=n.length+1+e.length;t.writeUint32(i),t.writeChars(Vn),t.writeChars(n),t.writeByte(es),t.writeChars(e),_t(t,i+4)}function Yn(t){t.mark();while(t.readByte()!==es);let n=t.offset;t.reset();let e=ns.decode(t.readBytes(n-t.offset-1));return t.skip(1),is(e),e}function Xl(t,n){return ns.decode(t.readBytes(n))}var N={UNKNOWN:-1,GREYSCALE:0,TRUECOLOUR:2,INDEXED_COLOUR:3,GREYSCALE_ALPHA:4,TRUECOLOUR_ALPHA:6},Gt={UNKNOWN:-1,DEFLATE:0},xe={UNKNOWN:-1,ADAPTIVE:0},nt={UNKNOWN:-1,NO_INTERLACE:0,ADAM7:1},we={NONE:0,BACKGROUND:1,PREVIOUS:2},We={SOURCE:0,OVER:1};class Xe extends St{_checkCrc;_inflator;_png;_apng;_end;_hasPalette;_palette;_hasTransparency;_transparency;_compressionMethod;_filterMethod;_interlaceMethod;_colorType;_isAnimated;_numberOfFrames;_numberOfPlays;_frames;_writingDataChunks;constructor(t,n={}){super(t);let{checkCrc:e=!1}=n;this._checkCrc=e,this._inflator=new Wn,this._png={width:-1,height:-1,channels:-1,data:new Uint8Array(0),depth:1,text:{}},this._apng={width:-1,height:-1,channels:-1,depth:1,numberOfFrames:1,numberOfPlays:0,text:{},frames:[]},this._end=!1,this._hasPalette=!1,this._palette=[],this._hasTransparency=!1,this._transparency=new Uint16Array(0),this._compressionMethod=Gt.UNKNOWN,this._filterMethod=xe.UNKNOWN,this._interlaceMethod=nt.UNKNOWN,this._colorType=N.UNKNOWN,this._isAnimated=!1,this._numberOfFrames=1,this._numberOfPlays=0,this._frames=[],this._writingDataChunks=!1,this.setBigEndian()}decode(){Gn(this);while(!this._end){let t=this.readUint32(),n=this.readChars(4);this.decodeChunk(t,n)}return this.decodeImage(),this._png}decodeApng(){Gn(this);while(!this._end){let t=this.readUint32(),n=this.readChars(4);this.decodeApngChunk(t,n)}return this.decodeApngImage(),this._apng}decodeChunk(t,n){let e=this.offset;switch(n){case"IHDR":this.decodeIHDR();break;case"PLTE":this.decodePLTE(t);break;case"IDAT":this.decodeIDAT(t);break;case"IEND":this._end=!0;break;case"tRNS":this.decodetRNS(t);break;case"iCCP":this.decodeiCCP(t);break;case Vn:ss(this._png.text,this,t);break;case"pHYs":this.decodepHYs();break;default:this.skip(t);break}if(this.offset-e!==t)throw Error(`Length mismatch while decoding chunk ${n}`);if(this._checkCrc)Xn(this,t+4,n);else this.skip(4)}decodeApngChunk(t,n){let e=this.offset;if(n!=="fdAT"&&n!=="IDAT"&&this._writingDataChunks)this.pushDataToFrame();switch(n){case"acTL":this.decodeACTL();break;case"fcTL":this.decodeFCTL();break;case"fdAT":this.decodeFDAT(t);break;default:this.decodeChunk(t,n),this.offset=e+t;break}if(this.offset-e!==t)throw Error(`Length mismatch while decoding chunk ${n}`);if(this._checkCrc)Xn(this,t+4,n);else this.skip(4)}decodeIHDR(){let t=this._png;t.width=this.readUint32(),t.height=this.readUint32(),t.depth=Kl(this.readUint8());let n=this.readUint8();this._colorType=n;let e;switch(n){case N.GREYSCALE:e=1;break;case N.TRUECOLOUR:e=3;break;case N.INDEXED_COLOUR:e=1;break;case N.GREYSCALE_ALPHA:e=2;break;case N.TRUECOLOUR_ALPHA:e=4;break;case N.UNKNOWN:default:throw Error(`Unknown color type: ${n}`)}if(this._png.channels=e,this._compressionMethod=this.readUint8(),this._compressionMethod!==Gt.DEFLATE)throw Error(`Unsupported compression method: ${this._compressionMethod}`);this._filterMethod=this.readUint8(),this._interlaceMethod=this.readUint8()}decodeACTL(){this._numberOfFrames=this.readUint32(),this._numberOfPlays=this.readUint32(),this._isAnimated=!0}decodeFCTL(){let t={sequenceNumber:this.readUint32(),width:this.readUint32(),height:this.readUint32(),xOffset:this.readUint32(),yOffset:this.readUint32(),delayNumber:this.readUint16(),delayDenominator:this.readUint16(),disposeOp:this.readUint8(),blendOp:this.readUint8(),data:new Uint8Array(0)};this._frames.push(t)}decodePLTE(t){if(t%3!==0)throw RangeError(`PLTE field length must be a multiple of 3. Got ${t}`);let n=t/3;this._hasPalette=!0;let e=[];this._palette=e;for(let i=0;i<n;i++)e.push([this.readUint8(),this.readUint8(),this.readUint8()])}decodeIDAT(t){this._writingDataChunks=!0;let n=t,e=this.offset+this.byteOffset;if(this._inflator.push(new Uint8Array(this.buffer,e,n)),this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);this.skip(t)}decodeFDAT(t){this._writingDataChunks=!0;let n=t,e=this.offset+this.byteOffset;if(e+=4,n-=4,this._inflator.push(new Uint8Array(this.buffer,e,n)),this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);this.skip(t)}decodetRNS(t){switch(this._colorType){case N.GREYSCALE:case N.TRUECOLOUR:{if(t%2!==0)throw RangeError(`tRNS chunk length must be a multiple of 2. Got ${t}`);if(t/2>this._png.width*this._png.height)throw Error(`tRNS chunk contains more alpha values than there are pixels (${t/2} vs ${this._png.width*this._png.height})`);this._hasTransparency=!0,this._transparency=new Uint16Array(t/2);for(let n=0;n<t/2;n++)this._transparency[n]=this.readUint16();break}case N.INDEXED_COLOUR:{if(t>this._palette.length)throw Error(`tRNS chunk contains more alpha values than there are palette colors (${t} vs ${this._palette.length})`);let n=0;for(;n<t;n++){let e=this.readByte();this._palette[n].push(e)}for(;n<this._palette.length;n++)this._palette[n].push(255);break}case N.UNKNOWN:case N.GREYSCALE_ALPHA:case N.TRUECOLOUR_ALPHA:default:throw Error(`tRNS chunk is not supported for color type ${this._colorType}`)}}decodeiCCP(t){let n=Yn(this),e=this.readUint8();if(e!==Gt.DEFLATE)throw Error(`Unsupported iCCP compression method: ${e}`);let i=this.readBytes(t-n.length-2);this._png.iccEmbeddedProfile={name:n,profile:Kr(i)}}decodepHYs(){let t=this.readUint32(),n=this.readUint32(),e=this.readByte();this._png.resolution={x:t,y:n,unit:e}}decodeApngImage(){this._apng.width=this._png.width,this._apng.height=this._png.height,this._apng.channels=this._png.channels,this._apng.depth=this._png.depth,this._apng.numberOfFrames=this._numberOfFrames,this._apng.numberOfPlays=this._numberOfPlays,this._apng.text=this._png.text,this._apng.resolution=this._png.resolution;for(let t=0;t<this._numberOfFrames;t++){let n={sequenceNumber:this._frames[t].sequenceNumber,delayNumber:this._frames[t].delayNumber,delayDenominator:this._frames[t].delayDenominator,data:this._apng.depth===8?new Uint8Array(this._apng.width*this._apng.height*this._apng.channels):new Uint16Array(this._apng.width*this._apng.height*this._apng.channels)},e=this._frames.at(t);if(e){if(e.data=Kn({data:e.data,width:e.width,height:e.height,channels:this._apng.channels,depth:this._apng.depth}),this._hasPalette)this._apng.palette=this._palette;if(this._hasTransparency)this._apng.transparency=this._transparency;if(t===0||e.xOffset===0&&e.yOffset===0&&e.width===this._png.width&&e.height===this._png.height)n.data=e.data;else{let i=this._apng.frames.at(t-1);this.disposeFrame(e,i,n),this.addFrameDataToCanvas(n,e)}this._apng.frames.push(n)}}return this._apng}disposeFrame(t,n,e){switch(t.disposeOp){case we.NONE:break;case we.BACKGROUND:for(let i=0;i<this._png.height;i++)for(let r=0;r<this._png.width;r++){let s=(i*t.width+r)*this._png.channels;for(let l=0;l<this._png.channels;l++)e.data[s+l]=0}break;case we.PREVIOUS:e.data.set(n.data);break;default:throw Error("Unknown disposeOp")}}addFrameDataToCanvas(t,n){let e=1<<this._png.depth,i=(r,s)=>{let l=((r+n.yOffset)*this._png.width+n.xOffset+s)*this._png.channels,a=(r*n.width+s)*this._png.channels;return{index:l,frameIndex:a}};switch(n.blendOp){case We.SOURCE:for(let r=0;r<n.height;r++)for(let s=0;s<n.width;s++){let{index:l,frameIndex:a}=i(r,s);for(let f=0;f<this._png.channels;f++)t.data[l+f]=n.data[a+f]}break;case We.OVER:for(let r=0;r<n.height;r++)for(let s=0;s<n.width;s++){let{index:l,frameIndex:a}=i(r,s);for(let f=0;f<this._png.channels;f++){let o=n.data[a+this._png.channels-1]/e,c=f%(this._png.channels-1)===0?1:n.data[a+f],u=Math.floor(o*c+(1-o)*t.data[l+f]);t.data[l+f]+=u}}break;default:throw Error("Unknown blendOp")}}decodeImage(){if(this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);let t=this._isAnimated?(this._frames?.at(0)).data:this._inflator.result;if(this._filterMethod!==xe.ADAPTIVE)throw Error(`Filter method ${this._filterMethod} not supported`);if(this._interlaceMethod===nt.NO_INTERLACE)this._png.data=Kn({data:t,width:this._png.width,height:this._png.height,channels:this._png.channels,depth:this._png.depth});else if(this._interlaceMethod===nt.ADAM7)this._png.data=qr({data:t,width:this._png.width,height:this._png.height,channels:this._png.channels,depth:this._png.depth});else throw Error(`Interlace method ${this._interlaceMethod} not supported`);if(this._hasPalette)this._png.palette=this._palette;if(this._hasTransparency)this._png.transparency=this._transparency}pushDataToFrame(){let t=this._inflator.result,n=this._frames.at(-1);if(n)n.data=t;else this._frames.push({sequenceNumber:0,width:this._png.width,height:this._png.height,xOffset:0,yOffset:0,delayNumber:0,delayDenominator:0,disposeOp:we.NONE,blendOp:We.SOURCE,data:t});this._inflator=new Wn,this._writingDataChunks=!1}}function Kl(t){if(t!==1&&t!==2&&t!==4&&t!==8&&t!==16)throw Error(`invalid bit depth: ${t}`);return t}var Gl={level:3};class Ke extends St{_png;_zlibOptions;_colorType;_interlaceMethod;constructor(t,n={}){super();this._colorType=N.UNKNOWN,this._zlibOptions={...Gl,...n.zlib},this._png=this._checkData(t),this._interlaceMethod=(n.interlace==="Adam7"?nt.ADAM7:nt.NO_INTERLACE)??nt.NO_INTERLACE,this.setBigEndian()}encode(){if(Qr(this),this.encodeIHDR(),this._png.palette){if(this.encodePLTE(),this._png.palette[0].length===4)this.encodeTRNS()}if(this.encodeData(),this._png.text)for(let[t,n]of Object.entries(this._png.text))os(this,t,n);return this.encodeIEND(),this.toArray()}encodeIHDR(){this.writeUint32(13),this.writeChars("IHDR"),this.writeUint32(this._png.width),this.writeUint32(this._png.height),this.writeByte(this._png.depth),this.writeByte(this._colorType),this.writeByte(Gt.DEFLATE),this.writeByte(xe.ADAPTIVE),this.writeByte(this._interlaceMethod),_t(this,17)}encodeIEND(){this.writeUint32(0),this.writeChars("IEND"),_t(this,4)}encodePLTE(){let t=this._png.palette?.length*3;this.writeUint32(t),this.writeChars("PLTE");for(let n of this._png.palette)this.writeByte(n[0]),this.writeByte(n[1]),this.writeByte(n[2]);_t(this,4+t)}encodeTRNS(){let t=this._png.palette.filter((n)=>n.at(-1)!==255);this.writeUint32(t.length),this.writeChars("tRNS");for(let n of t)this.writeByte(n.at(-1));_t(this,4+t.length)}encodeIDAT(t){this.writeUint32(t.length),this.writeChars("IDAT"),this.writeBytes(t),_t(this,t.length+4)}encodeData(){let{width:t,height:n,channels:e,depth:i,data:r}=this._png,s=i<=8?Math.ceil(t*i/8)*e:Math.ceil(t*i/8*e/2),l=new St().setBigEndian(),a=0;if(this._interlaceMethod===nt.NO_INTERLACE)for(let c=0;c<n;c++)if(l.writeByte(0),i===16)a=ql(r,l,s,a);else a=Yl(r,l,s,a);else if(this._interlaceMethod===nt.ADAM7)a=Jl(this._png,r,l,a);let f=l.toArray(),o=Xr(f,this._zlibOptions);this.encodeIDAT(o)}_checkData(t){let{colorType:n,channels:e,depth:i}=Vl(t,t.palette),r={width:as(t.width,"width"),height:as(t.height,"height"),channels:e,data:t.data,depth:i,text:t.text,palette:t.palette};this._colorType=n;let s=i<8?Math.ceil(r.width*i/8)*r.height*e:r.width*r.height*e;if(r.data.length!==s)throw RangeError(`wrong data size. Found ${r.data.length}, expected ${s}`);return r}}function as(t,n){if(Number.isInteger(t)&&t>0)return t;throw TypeError(`${n} must be a positive integer`)}function Vl(t,n){let{channels:e=4,depth:i=8}=t;if(e!==4&&e!==3&&e!==2&&e!==1)throw RangeError(`unsupported number of channels: ${e}`);let r={channels:e,depth:i,colorType:N.UNKNOWN};switch(e){case 4:r.colorType=N.TRUECOLOUR_ALPHA;break;case 3:r.colorType=N.TRUECOLOUR;break;case 1:if(n)r.colorType=N.INDEXED_COLOUR;else r.colorType=N.GREYSCALE;break;case 2:r.colorType=N.GREYSCALE_ALPHA;break;default:throw Error("unsupported number of channels")}return r}function Yl(t,n,e,i){for(let r=0;r<e;r++)n.writeByte(t[i++]);return i}function Jl(t,n,e,i){let r=[{x:0,y:0,xStep:8,yStep:8},{x:4,y:0,xStep:8,yStep:8},{x:0,y:4,xStep:4,yStep:8},{x:2,y:0,xStep:4,yStep:4},{x:0,y:2,xStep:2,yStep:4},{x:1,y:0,xStep:2,yStep:2},{x:0,y:1,xStep:1,yStep:2}],{width:s,height:l,channels:a,depth:f}=t,o=0;if(f===16)o=a*f/8/2;else o=a*f/8;for(let c=0;c<7;c++){let u=r[c],d=Math.floor((s-u.x+u.xStep-1)/u.xStep),h=Math.floor((l-u.y+u.yStep-1)/u.yStep);if(d<=0||h<=0)continue;let p=d*o;for(let y=0;y<h;y++){let m=u.y+y*u.yStep,_=f<=8?new Uint8Array(p):new Uint16Array(p),k=0;for(let x=0;x<d;x++){let g=u.x+x*u.xStep;if(g<s&&m<l){let b=(m*s+g)*o;for(let S=0;S<o;S++)_[k++]=n[b+S]}}if(e.writeByte(0),f===8)e.writeBytes(_);else if(f===16)for(let x of _)e.writeByte(x>>8&255),e.writeByte(x&255)}}return i}function ql(t,n,e,i){for(let r=0;r<e;r++)n.writeUint16(t[i++]);return i}var ls;(function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.METRE=1]="METRE"})(ls||(ls={}));function cs(t,n){return new Xe(t,n).decode()}function Jn(t,n){return new Ke(t,n).encode()}var us=Ks(hs(),1);function ds(t,n){if(!t||!n)throw Error("that picture is empty");if(t*n>2000000)throw Error("that picture is "+t+" x "+n+", more than the 2 million pixels this plugin can hold at once; use a smaller one")}function ps(t){if(t[0]===71){let o=new us.GifReader(t),{width:c,height:u}=o;ds(c,u);let d=new Uint8Array(c*u*4);return o.decodeAndBlitFrameRGBA(0,d),{width:c,height:u,data:d}}let n=new DataView(t.buffer,t.byteOffset,t.byteLength);ds(n.getUint32(16),n.getUint32(20));let{width:e,height:i,channels:r,depth:s,data:l,palette:a}=cs(t);if(r===4&&s===8)return{width:e,height:i,data:l};let f=new Uint8Array(e*i*4);for(let o=0;o<e*i;o++){let c=o*r;if(a){let d=s===8?l[o]:l[o*s>>3]>>8-s-o*s%8&(1<<s)-1,[h,p,y,m=255]=a[d];f.set([h,p,y,m],o*4);continue}let u=s===16?256:1;f[o*4]=l[c]/u,f[o*4+1]=l[c+(r>=3?1:0)]/u,f[o*4+2]=l[c+(r>=3?2:0)]/u,f[o*4+3]=r%2?255:l[c+r-1]/u}return{width:e,height:i,data:f}}var gs={settings:[{key:"size",type:"integer",default:32},{key:"speed",type:"integer",default:10},{key:"fps",type:"integer",default:10},{key:"fur_color",type:"string",default:"#ffffff"},{key:"outline_color",type:"string",default:"#000000"},{key:"pet",type:"bool",default:!1}]};function ye(t){if(t instanceof RegExp)return new RegExp(t.source,t.flags);if(t==null||typeof t!=="object")return t;if(ArrayBuffer.isView(t))return t.slice();if(Array.isArray(t))return t.map(ye);let n=Object.create(Object.getPrototypeOf(t));for(let e of Object.keys(t))Object.defineProperty(n,e,{value:ye(t[e]),writable:!0,configurable:!0,enumerable:!0});return n}var Mt=(t,n)=>t===n||(ArrayBuffer.isView(t)||ArrayBuffer.isView(n))&&t?.length===n?.length&&t?.every((e,i)=>e===n[i])||t==null&&n==null||t!=null&&n!=null&&typeof t==="object"&&typeof n==="object"&&Array.isArray(t)===Array.isArray(n)&&Object.keys(t).length===Object.keys(n).length&&Object.keys(t).every((e)=>Vt(n,e)&&Mt(t[e],n[e])),Vt=(t,n)=>t!=null&&Object.hasOwn(t,n);var Qn=(t)=>({failure:t}),ic=(t)=>Vt(t,"failure");function Ge(t,n){let e=String(n);if(Vt(t,e))return t[e]}function ct(t){return typeof t==="string"?t:void 0}var be=(t)=>Array.isArray(t)?t:void 0;var Yt=(t)=>typeof t==="number"&&Number.isInteger(t)&&t>=0?t:void 0;function _s(t){try{return JSON.parse(String(t))}catch(n){return Qn(String(n))}}function ti(t){let n=typeof t==="string"?_s(t):sc(t);return ic(n)?void 0:n}function rc(t){return Te(t instanceof Uint8Array?t:new Uint8Array(t),!1)}function sc(t){let n=ws(t);return typeof n==="string"?_s(n):n}var{MAX_SAFE_INTEGER:$f,MIN_SAFE_INTEGER:Hf}=Number;var ei=(t)=>t!=null&&/^[+-]?\d+$/.test(t)?Number(t):void 0,ms=(t)=>t!==""&&Number.isFinite(+t)?+t:void 0,xs=(t,n)=>{let e=parseInt(String(t),n);return Number.isNaN(e)?void 0:e};var Lt=(t,n,e)=>Math.min(e,Math.max(n,t));function oc(t,n){return typeof t==="function"?t(n):Array.isArray(t)?t.includes(n):t===n}var ke=(t,n)=>typeof t!=="string"&&typeof n!=="function"?n.every((e,i)=>t[i]===e):typeof n==="string"?t.startsWith(n):oc(n,t[0]);function ve(t,n){if(!ke(t,n))return;let e=typeof n==="function"||typeof t==="string"&&Array.isArray(n)?1:n.length;return t.slice(e)}var ws=(t)=>rc(t)??Qn("invalid UTF-8");function ys(t){let n=typeof t==="string"?Se(t):t;return(n instanceof Uint8Array?n:new Uint8Array(n)).toBase64()}function Ve(t){if(typeof t!=="string"||/\s/.test(t))return;try{return Uint8Array.fromBase64(t)}catch(n){if(!(n instanceof SyntaxError))throw n}}var Ye=(t)=>{let n=0;for(let e of t)n=n*256+e;return n},ni=(t)=>Ye([...t].reverse());var bs=(t)=>ki(t,"warn");function ks(t,n){let e=[];for(let i=0;i<t.length;i+=n)e.push(t.slice(i,i+n));return e}class ri{defaults=new Map;kinds=new Map;values=new Map;storage;pending=new Map;watch;load(t){for(let e of t.settings??[]){let i=e.options?.[0],r=e.type==="select"?i&&typeof i==="object"&&"value"in i?i.value:i:e.type==="bool"?!1:e.type==="list"?[]:["integer","number"].includes(e.type)?e.min??0:"";this.defaults.set(e.key,e.default??r??null),this.kinds.set(e.key,e.type)}let n=ht("settings.on_change");if(n!=="unsupported"&&"pending"in n)this.watch=n.pending.tag}absorb({results:t}){let n=[],e=[];for(let{call:i,answer:r}of t){let s=String(i);if(s===this.watch){if(r!=="unsupported"&&"ok"in r){let l=r.ok;for(let[a,f]of Object.entries(l?.changed??{}))this.values.set(a,f),n.push(a)}}else if(this.pending.has(s))e.push([this.pending.get(s),r]),this.pending.delete(s)}return{settings:n,replies:e,touched:()=>n.length>0}}ask(t,n,e){let i=ht(t,n);if(i!=="unsupported"&&"pending"in i){this.pending.set(i.pending.tag,e);return}return i}readAll(){for(let t of this.defaults.keys())this.setting(t)}setting(t){if(!this.values.has(t)){let n=ht("settings.get",{key:t});if(n!=="unsupported"&&"ok"in n&&n.ok!=null)this.values.set(t,n.ok)}return this.values.get(t)??this.defaults.get(t)}declares(t){return this.defaults.has(t)}defaultFor(t){return this.defaults.get(t)}kindOf(t){return this.kinds.get(t)}string(t){let n=this.setting(t);return typeof n==="string"||typeof n==="number"?String(n):""}set(t,n){this.values.set(t,n),j("settings.set",{key:t,value:n})}boolean(t){return this.setting(t)===!0}}function si(t){return t.storage??=new Map}function oi(t,n){let e=si(t);if(!e.has(n)){let i=ht("storage.get",{key:n});if(i!=="unsupported"&&"ok"in i)e.set(n,i.ok)}return ye(e.get(n))??void 0}function vs(t,n,e){si(t).set(n,ye(e)),j("storage.set",{key:n,value:e})}function Es(t,n){si(t).set(n,null),j("storage.delete",{key:n})}function ac(t,n){return Number(t.setting(n))||0}function Je(t,n){return Math.round(ac(t,n))}function As(){let t=ht("app.now");return t!=="unsupported"&&"ok"in t?t.ok:0}function Ss(t){let n=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t.trim())?.[1];if(!n)return;return parseInt(n.length===3?n.replace(/./g,"$&$&"):n,16)}function Ts(t){return{rows:[...t]}}function P(t){return{cells:[...t]}}function li(t,n){return{kind:t,text:K(n,4000)}}function ci(t){return li("muted",t)}function Cs(t){return li("heading",t)}function Os(t,n,e){return{kind:"input",id:t,text:K(n,64),value:e}}function qe(t,n,e,i,r,s){return{kind:"number",id:t,text:K(n,64),value:uc(e),min:i,max:r,step:s}}function dc(t,n){return{kind:"color",id:t,value:Qe(n)??""}}function fi(t,n,e,i){return Ee(t,n,dc(e,i))}function Qe(t){if(typeof t!=="string")return;let n=Ss(t);return n==null?void 0:"#"+n.toString(16).padStart(6,"0")}function uc(t){return String(t)}function Rs(t,n){return{kind:"grid",columns:Lt(t,1,8),cells:[...n]}}function Is(t){return li("caption",t)}function Ee(t,n,e){return pc(t,n,[e])}function pc(t,n,e){return{kind:"setting",text:K(t,200),description:K(n,600),cells:[...e]}}function Us(t,n,e,i){return{kind:"toggle",id:t,text:K(n,200),description:K(e,600),checked:i}}function Ns(t,n,e){return{kind:"empty",icon:t,text:K(n,200),description:K(e,600)}}function K(t,n){if(t==null||t.length<=n)return t;let e=0,i=0;for(let r of t){if(++e>n)return t.slice(0,i)+"…";if(e<n)i+=r.length}return t}function Bs(t,n){j("ui.set_slot",{slot:t,tree:n})}function hi(t){j("ui.toast",{text:K(t,400)})}var di=`{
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
`;function _c(){let n=[["Classic",[["classic.neko","Neko","asset:oneko.gif"],["classic.tora","Tora","asset:sheets/tora.png"],["classic.dog","Dog","asset:sheets/dog.png"],["classic.kuroneko","Kuroneko","asset:sheets/kuroneko.png"],["custom","Your own","asset:sheets/custom.png"]].map(([i,r,s])=>Object.assign(new ui,{key:i,name:r,src:s,origin:[0,0],source:"Classic"}))]],e=ti(String(di));for(let i of be(e?.groups)??[]){let r=ct(i?.title)??"",s=`asset:sheets/${ct(i?.asset)??""}.png`,l=(be(i?.variants)??[]).map((a)=>Object.assign(new ui,{key:ct(a?.key)??"",name:ct(a?.name)??"",src:s,origin:[Math.trunc(Yt(a?.at[0])??0),Math.trunc(Yt(a?.at[1])??0)],source:r}));n.push([r,l])}return n}function mc(t){let n=ti(String(di));if(n==null)return;let e=be(n?.groups);if(e==null)return;for(let i of e){let r=be(i?.variants);if(r==null)return;for(let s of r)if(s?.key===t){let l=s?.at,a=ct(i?.asset);if(a==null)return;let f=Yt(l[0]);if(f==null)return;let o=Yt(l[1]);if(o==null)return;return[a,Math.trunc(f),Math.trunc(o)]}}return}function xc(t){return 1000/Math.trunc(Lt(t,1,60))}function wc(t){if(t==="idle")return[[-3,-3]];if(t==="alert")return[[-7,-3]];if(t==="scratchSelf")return[[-5,0],[-6,0],[-7,0]];if(t==="scratchWallN")return[[0,0],[0,-1]];if(t==="scratchWallS")return[[-7,-1],[-6,-2]];if(t==="scratchWallE")return[[-2,-2],[-2,-3]];if(t==="scratchWallW")return[[-4,0],[-4,-1]];if(t==="tired")return[[-3,-2]];if(t==="sleeping")return[[-2,0],[-2,-1]];if(t==="N")return[[-1,-2],[-1,-3]];if(t==="NE")return[[0,-2],[0,-3]];if(t==="E")return[[-3,0],[-3,-1]];if(t==="SE")return[[-5,-1],[-5,-2]];if(t==="S")return[[-6,-3],[-7,-2]];if(t==="SW")return[[-5,-3],[-6,-1]];if(t==="W")return[[-4,-2],[-4,-3]];if(t==="NW")return[[-1,0],[-1,-1]];return[[-3,-3]]}function yc(t){if(ke(t,[137,80,78,71,13,10,26,10])&&t.length>=24){let n=Ye(t.slice(16,20)),e=Ye(t.slice(20,24));return[n,e]}if((ke(t,yi)||ke(t,bi))&&t.length>=10){let n=Math.trunc(ni([t[6],t[7]])),e=Math.trunc(ni([t[8],t[9]]));return[n,e]}return}function tn(t){let n=Qe(t);if(n==null)return;let e=xs(n.slice(1),16);if(e==null)return;return[Math.trunc(e>>16),e>>8&255,e&255]}function bc(t,[n,e],i,r){try{let s=ps(new Uint8Array(t)),l=new Uint8Array(131072);for(let a=0;a<128&&a+e<s.height;a++)for(let f=0;f<256&&f+n<s.width;f++){let o=4*((a+e)*s.width+n+f),c=4*(a*256+f),u=s.data[o],d=s.data[o+1],h=s.data[o+2];l.set(u===d&&d===h&&u===255?i:u===d&&d===h&&!u?r:[u,d,h],c),l[c+3]=s.data[o+3]}return Jn({data:l,width:256,height:128,channels:4})}catch(s){bs("Sheet conversion failed: "+(s instanceof Error?s.message:String(s)));return}}class ui{key="";name="";src="";origin=[];source=""}class en{seed;constructor(t=1n){this.seed=t}static create(t){return new en(BigInt(t)|1n)}next(){let t=this.seed;return t=BigInt.asUintN(64,t^t<<13n),t^=t>>7n,this.seed=BigInt.asUintN(64,t^t<<17n),Number(this.seed>>11n)/9007199254740992}}class gi{x=0;y=0;mouse_x=0;mouse_y=0;frame_count=0;idle_time=0;idle_animation=void 0;idle_animation_frame=0;sprite=[];speed=0;random=new en;static create(t,n){return Object.assign(new gi,{x:32,y:32,mouse_x:0,mouse_y:0,frame_count:0,idle_time:0,idle_animation:void 0,idle_animation_frame:0,sprite:[0,0],speed:n,random:en.create(t)})}setSprite(t,n){let e=wc(t);this.sprite=e[Math.trunc(n%Math.trunc(e.length))]}resetIdleAnimation(){this.idle_animation=void 0,this.idle_animation_frame=0}idle(t,n){if(this.idle_time+=1,this.idle_time>10&&Math.floor(this.random.next()*200)===0&&this.idle_animation==null){let i=["sleeping","scratchSelf"];if(this.x<32)i.push("scratchWallW");if(this.y<32)i.push("scratchWallN");if(this.x>t-32)i.push("scratchWallE");if(this.y>n-32)i.push("scratchWallS");let r=Math.trunc(Math.floor(this.random.next()*i.length));this.idle_animation=i[Math.min(r,i.length-1)]}let e=this.idle_animation;if(e!=null&&e==="sleeping"){if(this.idle_animation_frame<8)this.setSprite("tired",0);else if(this.setSprite("sleeping",Math.trunc(this.idle_animation_frame/4)),this.idle_animation_frame>192)this.resetIdleAnimation()}else if(e!=null){if(this.setSprite(e,this.idle_animation_frame),this.idle_animation_frame>9)this.resetIdleAnimation()}else{this.setSprite("idle",0);return}this.idle_animation_frame+=1}frame(t,n){this.frame_count+=1;let e=this.x-this.mouse_x,i=this.y-this.mouse_y,r=Math.sqrt(e*e+i*i);if(r<this.speed||r<48){this.idle(t,n);return}if(this.idle_animation=void 0,this.idle_animation_frame=0,this.idle_time>1){this.setSprite("alert",0),this.idle_time=Math.min(this.idle_time,7),this.idle_time-=1;return}let s="";if(i/r>0.5)s+="N";if(i/r<-0.5)s+="S";if(e/r>0.5)s+="W";if(e/r<-0.5)s+="E";let l=this.frame_count;this.setSprite(s,l),this.x-=e/r*this.speed,this.y-=i/r*this.speed,this.x=Math.min(Math.max(this.x,16),t-16),this.y=Math.min(Math.max(this.y,16),n-16)}asleep(){return this.idle_animation==="sleeping"&&this.idle_animation_frame>=8}}var I=new ri,Dt="",mt=[],Ls=void 0,pi="",Jt=void 0,Ms=void 0,Ds=void 0,Ae=void 0;function zs(){return Lt(Je(I,"size"),16,128)}function sn(){return Lt(Je(I,"speed"),1,100)}function nn(){return Lt(Je(I,"fps"),1,60)}function Fs(){return I.boolean("pet")}function Ps(){return oi(I,"picked")??"classic.neko"}function rn(){vc(),kc()}function kc(){let t=tn(I.string("fur_color"))??[255,255,255],n=tn(I.string("outline_color"))??[0,0,0];if(Mt(t,[255,255,255])&&Mt(n,[0,0,0])){Ae=void 0;return}let e=`${Dt}|${mt[0]}|${mt[1]}|${JSON.stringify(t)}|${JSON.stringify(n)}`,i=Ds;if(i!=null){let[l,a]=i;if(l===e){Dt=a,mt=[0,0];return}}Ae=e;let r=Dt,s=I.ask("assets.get",{name:r},`sheet:${e}`);if(s!=null)_i(`sheet:${e}`,s)}function _i(t,n){if(!Vt(n,"ok"))return;let e=n.ok,i=ve(t,"sheet:");if(i!=null){if(!Mt(Ae,i))return;let r=tn(I.string("fur_color"))??[255,255,255],s=tn(I.string("outline_color"))??[0,0,0],l=ct(Ge(e,"bytes_base64")),a=l==null?void 0:Ve(l);if(a==null)return;let f=a,o=String(i).split("|").slice(1).map((m)=>ei(m)??0),c=[o[0]??0,o[1]??0],u=bc(f,c,r,s);if(u==null){hi("Couldn't recolour this sheet; showing its own colours");return}let h={bytes_base64:ys(u)},p=`held:${i}`,y=I.ask("overlay.picture",h,p);if(y!=null)_i(p,y)}else{let r=ve(t,"held:");if(r!=null){let s=ct(Ge(e,"image"));if(s==null)return;let l=s;if(Ds=[r,l],Mt(Ae,r))Ae=void 0,Dt=l,mt=[0,0],ft()}}}function vc(){mt=[0,0];let t=Ps(),n=mc(t);if(n!=null){let i=n[0],r=n[1],s=n[2];Dt=i,mt=[r,s];return}let e=ve(t,"classic.")??t;Dt=Ec(e)}function Ec(t){if(["tora","dog","kuroneko"].includes(t))return t;if(t!=="custom")return"neko";let n=I.ask("assets.get",{name:"custom"},"custom"),e=Vt(n,"ok")?ct(Ge(n.ok,"bytes_base64")):void 0,i=e==null?void 0:Ve(e),r=i&&yc(i);if(r?.[0]===256&&r[1]===128)return"custom";let s=r?`, and it is ${r[0]} x ${r[1]}`:"";return hi(`Couldn't use sheets/custom.png: it has to be a 256 x 128 PNG or GIF in oneko.gif's layout${s}; showing the classic cat`),"neko"}function mi(){let t=_c(),n=Ps(),e=t.find(([,h])=>h.some((p)=>p.key===n)),i=e?.[1].find((h)=>h.key===n),r=e?.[0]??"Classic",s=Ls??r,l=(h,p)=>[h*32,p*32,32,32],a=(h,p)=>{let[y,m]=p,_=l(y,m),k=_[0],x=_[1],g=_[2],b=_[3];return[h.origin[0]+k,h.origin[1]+x,g,b]},f=(h)=>({kind:"tile",id:`pick.${h.key}`,src:h.src,text:h.name,crop:a(h,[3,3]),hover_crop:a(h,[3,0]),pixelated:!0,width:80,selected:h.key===n}),o=[];if(i!=null)o.push(P([{kind:"image",src:i.src,crop:a(i,[7,3]),pixelated:!0,width:96,height:96,text:i.name},Cs(`Chosen: ${i.name}`),ci(i.source)]));o.push(P([Ee("Size","Size in pixels. 32 is the original; other sizes scale its pixels without smoothing.",qe("size","",zs(),16,128,8))])),o.push(P([Ee("Speed","Pixels a tick. 10 is the original (nekoSpeed).",qe("speed","",sn(),1,100,1))])),o.push(P([Ee("Fps","Framerate of your buddy: ticks a second. 10 is oneko.js's pace; Equicord's CursorBuddy starts at 24.",qe("fps","",nn(),1,60,1))])),o.push(P([fi("Fur Color","Fur hex color for Oneko","colour.fur",I.string("fur_color"))])),o.push(P([fi("Outline Color","Outline hex color for Oneko","colour.outline",I.string("outline_color"))])),o.push(P([Us("pet","Petting","It can be petted: it takes clicks on itself.",Fs())]));let c=t.map(([,h])=>h.length).reduce((h,p)=>h+p,0);o.push(P([Os("search",`Search ${c} sheets`,pi)]));let u=pi.trim().toLowerCase(),d=(h,p)=>{for(let y of ks(p,28))h.push(P([Rs(7,y.map((m)=>f(m)))]))};if(u.length===0){let h=t.map(([y])=>y);o.push(P([{kind:"select",id:"group",options:h,value:s}]));let p=t.filter(([y])=>y===s).flatMap(([,y])=>y);d(o,p)}else{let h=!1;for(let[p,y]of t){let m=y.filter((_)=>_.name.toLowerCase().includes(u));if(m.length!==0)h=!0,o.push(P([Is(p)])),d(o,m)}if(!h)o.push(P([Ns("search","No sheet is called that","Try another name.")]))}o.push(P([ci("Each sheet's source and licence: sheets/LICENSE-sheets.txt in the plugin. Your own sheet: replace sheets/custom.png with a 256 x 128 PNG in the same layout.")])),Bs("settings.page",Ts(o))}function ft(){let t=Jt;if(t==null)return;let n=zs(),e=t.asleep()?Math.max(Math.trunc(nn()/2),1):nn(),i={id:"neko",image:Dt,x:t.x-n/2,y:t.y-n/2,width:n,height:n,crop:[Math.trunc(mt[0])-t.sprite[0]*32,Math.trunc(mt[1])-t.sprite[1]*32,32,32],clickable:Fs()};j("overlay.set",{sprites:[i],fps:e})}function Ac(){I.load(gs);for(let n of["size","speed","pet"]){let e=oi(I,n),i=e!=null&&e!=null?e:void 0;if(i!=null){if(Mt(I.setting(n),I.defaultFor(n)))I.set(n,i);Es(I,n)}}rn(),mi();let t=As();Jt=gi.create(t,sn()),ft()}function Sc(t){let n=I.absorb(t),e=n.touched();for(let[i,r]of n.replies)_i(i,r);if(e){rn(),mi();let i=sn(),r=Jt;if(r!=null)r.speed=i;ft()}}function Tc(t){if(t.kind==="overlay_frame"){let{at_ms:n,pointer:e,width:i,height:r}=t,s=xc(nn()),l=Jt;if(l==null)return;if(e!=null){let[o,c]=e;l.mouse_x=o,l.mouse_y=c}let a=Ms??n+s,f=0;while(n>=a&&f<10)l.frame(i,r),a+=s,f+=1;if(n>=a)a=n+s;Ms=a,ft()}else if(t.kind==="widget"&&t.slot==="settings.page"){let{id:n,value:e}=t;if(n==="group")Ls=e;else if(n==="size"||n==="speed"||n==="fps"){let i=ms(e.trim());if(i!=null){I.set(n,Math.trunc(Math.round(i)));let r=sn(),s=Jt;if(s!=null)s.speed=r;ft()}}else if(n==="pet")I.set("pet",e==="true"),ft();else if(n==="colour.fur"||n==="colour.outline"){let i=Qe(e);if(i!=null){let r=n==="colour.fur"?"fur_color":"outline_color";I.set(r,i),rn(),ft()}}else if(n==="search")pi=e;else{let i=ve(n,"pick.");if(i!=null)vs(I,"picked",i),rn(),ft()}mi()}else if(t.kind==="overlay_click"){let n=Jt;if(n!=null)n.resetIdleAnimation(),n.idle_time=0,n.setSprite("alert",0);ft()}}hn({activate:Ac,input:Tc,event(t){if(t.results.length)Sc(t)}});})();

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
