(()=>{var no=Object.create;var{getPrototypeOf:io,defineProperty:Ci,getOwnPropertyNames:ro}=Object;var Ui=Object.prototype.hasOwnProperty;function so(t){return this[t]}var oo,ao,lo=(t,n,e)=>{var i=t!=null&&typeof t==="object";if(i){var r=n?oo??=new WeakMap:ao??=new WeakMap,s=r.get(t);if(s)return s}e=t!=null?no(io(t)):{};let l=n||!t||!t.__esModule||!Ui.call(t,"default")?Ci(e,"default",{value:t,enumerable:!0}):e;if(t&&typeof t==="object"||typeof t==="function"){for(let a of ro(t))if(!Ui.call(l,a))Ci(l,a,{get:so.bind(t,a),enumerable:!0})}if(i)r.set(t,l);return l};var ho=(t,n)=>()=>(n||t((n={exports:{}}).exports,n),n.exports);var zs=ho(function(xi){function xh(t,n,e,s){var r=0,s=s===void 0?{}:s,l=s.loop===void 0?null:s.loop,a=s.palette===void 0?null:s.palette;if(n<=0||e<=0||n>65535||e>65535)throw Error("Width/Height invalid.");function c(m){var g=m.length;if(g<2||g>256||g&g-1)throw Error("Invalid code/color length, must be power of 2 and 2 .. 256.");return g}t[r++]=71,t[r++]=73,t[r++]=70,t[r++]=56,t[r++]=57,t[r++]=97;var o=0,h=0;if(a!==null){var d=c(a);while(d>>=1)++o;if(d=1<<o,--o,s.background!==void 0){if(h=s.background,h>=d)throw Error("Background index out of range.");if(h===0)throw Error("Background index explicitly passed as 0.")}}if(t[r++]=n&255,t[r++]=n>>8&255,t[r++]=e&255,t[r++]=e>>8&255,t[r++]=(a!==null?128:0)|o,t[r++]=h,t[r++]=0,a!==null)for(var u=0,f=a.length;u<f;++u){var p=a[u];t[r++]=p>>16&255,t[r++]=p>>8&255,t[r++]=p&255}if(l!==null){if(l<0||l>65535)throw Error("Loop count invalid.");t[r++]=33,t[r++]=255,t[r++]=11,t[r++]=78,t[r++]=69,t[r++]=84,t[r++]=83,t[r++]=67,t[r++]=65,t[r++]=80,t[r++]=69,t[r++]=50,t[r++]=46,t[r++]=48,t[r++]=3,t[r++]=1,t[r++]=l&255,t[r++]=l>>8&255,t[r++]=0}var y=!1;this.addFrame=function(m,g,k,x,_,b){if(y===!0)--r,y=!1;if(b=b===void 0?{}:b,m<0||g<0||m>65535||g>65535)throw Error("x/y invalid.");if(k<=0||x<=0||k>65535||x>65535)throw Error("Width/Height invalid.");if(_.length<k*x)throw Error("Not enough pixels for the frame size.");var S=!0,w=b.palette;if(w===void 0||w===null)S=!1,w=a;if(w===void 0||w===null)throw Error("Must supply either a local or global palette.");var O=c(w),A=0;while(O>>=1)++A;O=1<<A;var v=b.delay===void 0?0:b.delay,E=b.disposal===void 0?0:b.disposal;if(E<0||E>3)throw Error("Disposal out of range.");var P=!1,st=0;if(b.transparent!==void 0&&b.transparent!==null){if(P=!0,st=b.transparent,st<0||st>=O)throw Error("Transparent color index.")}if(E!==0||P||v!==0)t[r++]=33,t[r++]=249,t[r++]=4,t[r++]=E<<2|(P===!0?1:0),t[r++]=v&255,t[r++]=v>>8&255,t[r++]=st,t[r++]=0;if(t[r++]=44,t[r++]=m&255,t[r++]=m>>8&255,t[r++]=g&255,t[r++]=g>>8&255,t[r++]=k&255,t[r++]=k>>8&255,t[r++]=x&255,t[r++]=x>>8&255,t[r++]=S===!0?128|A-1:0,S===!0)for(var et=0,pt=w.length;et<pt;++et){var nt=w[et];t[r++]=nt>>16&255,t[r++]=nt>>8&255,t[r++]=nt&255}return r=wh(t,r,A<2?2:A,_),r},this.end=function(){if(y===!1)t[r++]=59,y=!0;return r},this.getOutputBuffer=function(){return t},this.setOutputBuffer=function(m){t=m},this.getOutputBufferPosition=function(){return r},this.setOutputBufferPosition=function(m){r=m}}function wh(t,n,e,i){t[n++]=e;var r=n++,s=1<<e,l=s-1,a=s+1,c=a+1,o=e+1,h=0,d=0;function u(b){while(h>=b)if(t[n++]=d&255,d>>=8,h-=8,n===r+256)t[r]=255,r=n++}function f(b){d|=b<<h,h+=o,u(8)}var p=i[0]&l,y={};f(s);for(var m=1,g=i.length;m<g;++m){var k=i[m]&l,x=p<<8|k,_=y[x];if(_===void 0){d|=p<<h,h+=o;while(h>=8)if(t[n++]=d&255,d>>=8,h-=8,n===r+256)t[r]=255,r=n++;if(c===4096)f(s),c=a+1,o=e+1,y={};else{if(c>=1<<o)++o;y[x]=c++}p=k}else p=_}if(f(p),f(a),u(1),r+1===n)t[r]=0;else t[r]=n-r-1,t[n++]=0;return n}function yh(t){var n=0;if(t[n++]!==71||t[n++]!==73||t[n++]!==70||t[n++]!==56||(t[n++]+1&253)!==56||t[n++]!==97)throw Error("Invalid GIF 87a/89a header.");var e=t[n++]|t[n++]<<8,i=t[n++]|t[n++]<<8,r=t[n++],s=r>>7,l=r&7,a=1<<l+1,c=t[n++];t[n++];var o=null,h=null;if(s)o=n,h=a,n+=a*3;var d=!0,u=[],f=0,p=null,y=0,m=null;this.width=e,this.height=i;while(d&&n<t.length)switch(t[n++]){case 33:switch(t[n++]){case 255:if(t[n]!==11||t[n+1]==78&&t[n+2]==69&&t[n+3]==84&&t[n+4]==83&&t[n+5]==67&&t[n+6]==65&&t[n+7]==80&&t[n+8]==69&&t[n+9]==50&&t[n+10]==46&&t[n+11]==48&&t[n+12]==3&&t[n+13]==1&&t[n+16]==0)n+=14,m=t[n++]|t[n++]<<8,n++;else{n+=12;while(!0){var g=t[n++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;n+=g}}break;case 249:if(t[n++]!==4||t[n+4]!==0)throw Error("Invalid graphics extension block.");var k=t[n++];if(f=t[n++]|t[n++]<<8,p=t[n++],(k&1)===0)p=null;y=k>>2&7,n++;break;case 254:while(!0){var g=t[n++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;n+=g}break;default:throw Error("Unknown graphic control label: 0x"+t[n-1].toString(16))}break;case 44:var x=t[n++]|t[n++]<<8,_=t[n++]|t[n++]<<8,b=t[n++]|t[n++]<<8,S=t[n++]|t[n++]<<8,w=t[n++],O=w>>7,A=w>>6&1,v=w&7,E=1<<v+1,P=o,st=h,et=!1;if(O){var et=!0;P=n,st=E,n+=E*3}var pt=n;n++;while(!0){var g=t[n++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;n+=g}u.push({x,y:_,width:b,height:S,has_local_palette:et,palette_offset:P,palette_size:st,data_offset:pt,data_length:n-pt,transparent_index:p,interlaced:!!A,delay:f,disposal:y});break;case 59:d=!1;break;default:throw Error("Unknown gif block: 0x"+t[n-1].toString(16))}this.numFrames=function(){return u.length},this.loopCount=function(){return m},this.frameInfo=function(nt){if(nt<0||nt>=u.length)throw Error("Frame index out of range.");return u[nt]},this.decodeAndBlitFrameBGRA=function(nt,_t){var I=this.frameInfo(nt),ue=I.width*I.height,Ot=new Uint8Array(ue);Ds(t,I.data_offset,Ot,ue);var{palette_offset:Tt,transparent_index:Rt}=I;if(Rt===null)Rt=256;var gt=I.width,Nt=e-gt,It=gt,de=(I.y*e+I.x)*4,mn=((I.y+I.height)*e+I.x)*4,B=de,Ct=Nt*4;if(I.interlaced===!0)Ct+=e*4*7;var Ut=8;for(var Lt=0,xn=Ot.length;Lt<xn;++Lt){var mt=Ot[Lt];if(It===0){if(B+=Ct,It=gt,B>=mn)Ct=Nt*4+e*4*(Ut-1),B=de+(gt+Nt)*(Ut<<1),Ut>>=1}if(mt===Rt)B+=4;else{var wn=t[Tt+mt*3],yn=t[Tt+mt*3+1],bn=t[Tt+mt*3+2];_t[B++]=bn,_t[B++]=yn,_t[B++]=wn,_t[B++]=255}--It}},this.decodeAndBlitFrameRGBA=function(nt,_t){var I=this.frameInfo(nt),ue=I.width*I.height,Ot=new Uint8Array(ue);Ds(t,I.data_offset,Ot,ue);var{palette_offset:Tt,transparent_index:Rt}=I;if(Rt===null)Rt=256;var gt=I.width,Nt=e-gt,It=gt,de=(I.y*e+I.x)*4,mn=((I.y+I.height)*e+I.x)*4,B=de,Ct=Nt*4;if(I.interlaced===!0)Ct+=e*4*7;var Ut=8;for(var Lt=0,xn=Ot.length;Lt<xn;++Lt){var mt=Ot[Lt];if(It===0){if(B+=Ct,It=gt,B>=mn)Ct=Nt*4+e*4*(Ut-1),B=de+(gt+Nt)*(Ut<<1),Ut>>=1}if(mt===Rt)B+=4;else{var wn=t[Tt+mt*3],yn=t[Tt+mt*3+1],bn=t[Tt+mt*3+2];_t[B++]=wn,_t[B++]=yn,_t[B++]=bn,_t[B++]=255}--It}}}function Ds(t,n,e,i){var r=t[n++],s=1<<r,l=s+1,a=l+1,c=r+1,o=(1<<c)-1,h=0,d=0,u=0,f=t[n++],p=new Int32Array(4096),y=null;while(!0){while(h<16){if(f===0)break;if(d|=t[n++]<<h,h+=8,f===1)f=t[n++];else--f}if(h<c)break;var m=d&o;if(d>>=c,h-=c,m===s){a=l+1,c=r+1,o=(1<<c)-1,y=null;continue}else if(m===l)break;var g=m<a?m:y,k=0,x=g;while(x>s)x=p[x]>>8,++k;var _=x,b=u+k+(g!==m?1:0);if(b>i){console.log("Warning, gif stream longer than expected.");return}e[u++]=_,u+=k;var S=u;if(g!==m)e[u++]=_;x=g;while(k--)x=p[x],e[--S]=x&255,x>>=8;if(y!==null&&a<4096){if(p[a++]=y<<8|_,a>=o+1&&c<12)++c,o=o<<1|1}y=m}if(u!==i)console.log("Warning, gif stream shorter than expected.");return e}try{xi.GifWriter=xh,xi.GifReader=yh}catch(t){}});var Li=[71,73,70,56,55,97],Mi=[71,73,70,56,57,97];var kn=(t)=>yapfast.register(t),Mt=(t,...n)=>yapfast.call(t,...n),G=(t,n)=>{let e=yapfast.post;e(t,n)},vn=(t)=>yapfast.encodeUtf8(t),Bi=(t,n=!1)=>yapfast.decodeUtf8(t,n);function Di(t,n="info"){G("log",{level:n,message:t})}class V{constructor(t){this.values=t,this.index=0}[Symbol.iterator](){return this.remaining()[Symbol.iterator]()}remaining(){return this.values.slice(this.index)}next(){return this.values[this.index++]}count(){return Math.max(this.values.length-this.index,0)}take(t){return N(this.values.slice(this.index,t<0?t:this.index+t))}}function zi(t,n){return t.remaining().some(n)}function Kt(t,n){return N(t.remaining().flatMap((e)=>Pi(n(e))))}function Fi(t,n){let e=n<0?Math.max(t.index,t.values.length+n):t.index+n;return N(t.values.slice(e))}function $i(t){return fo(t,0,(n,e)=>n+e)}function fo(t,n,e){return t.remaining().reduce(e,n)}function Pi(t){return t==null?[]:t instanceof V?t.remaining():Array.isArray(t)?t:ArrayBuffer.isView(t)?Array.from(t):[t]}function it(t){return t==null?[]:t[Symbol.iterator]?t:Object.entries(t)}function N(t){return t instanceof V?t:new V(uo(t)?Object.entries(t):Pi(t))}var Y=(t)=>t instanceof V?t.remaining():[...t];var Gt=(t)=>Y(t).join("");function xt(t){if(t instanceof RegExp)return new RegExp(t.source,t.flags);if(t==null||typeof t!=="object"||t instanceof V)return t;if(ArrayBuffer.isView(t))return t.slice();if(Array.isArray(t))return t.map(xt);let n=Object.create(Object.getPrototypeOf(t));for(let e of Object.keys(t))Object.defineProperty(n,e,{value:xt(t[e]),writable:!0,configurable:!0,enumerable:!0});return n}var L=(t,n)=>t===n||(ArrayBuffer.isView(t)||ArrayBuffer.isView(n))&&t?.length===n?.length&&t?.every((e,i)=>e===n[i])||t==null&&n==null||t!=null&&n!=null&&typeof t==="object"&&typeof n==="object"&&Array.isArray(t)===Array.isArray(n)&&Object.keys(t).length===Object.keys(n).length&&Object.keys(t).every((e)=>Vt(n,e)&&L(t[e],n[e])),Vt=(t,n)=>t!=null&&Object.hasOwn(t,n),uo=(t)=>t!=null&&typeof t==="object"&&!Array.isArray(t)&&!ArrayBuffer.isView(t);var Yt=(t)=>t==null?0:t instanceof V?t.count():t.length??Object.keys(t).length;var ji=(t)=>({failure:t}),pe=(t)=>Vt(t,"failure"),wt=(t)=>pe(t)?void 0:t;class En{constructor(t){this.value=t}}function D(t){if(t==null||pe(t))throw new En(t);return t}function ot(t){if(t instanceof En)return t.value;throw t}var An=(t,n)=>t==null||pe(t)?n(t?.failure):t,rt=(t,n)=>t instanceof V?N(t.remaining().map((e)=>n(e))):t==null||pe(t)?t:n(t),_e=rt,Jt=(t,n)=>t instanceof V?N(t.remaining().filter(n)):t!=null&&n(t)?t:void 0;function je(t,n){if(t==null)return;if(n?.start!=null&&n[Symbol.iterator])return n.start>=0&&n.start<=t.length&&(n.end??0)<=t.length?t.slice(n.start,n.end):void 0;if(Vt(t,n))return t[n]}function j(t,n){if(typeof t==="string")return t+n;return t.push(n),t}var H=(t)=>t instanceof V?Gt(t):typeof t==="string"?t:typeof t?.start==="function"?t.text:void 0;var ge=(t)=>Array.isArray(t)?t:void 0;var qt=(t)=>Number.isInteger(t)&&t>=0?t:void 0;function Sn(t){try{return JSON.parse(t)}catch(n){return ji(String(n))}}var On=(t)=>typeof t==="object"?JSON.stringify(t):String(t);function me(t,n){if(n==="0<3")return String(t).padEnd(3,"0");if(n==="+")return(t>=0?"+":"")+t;if(n==="?")return JSON.stringify(t);let e=/^0?(\d*)(?:\.(\d+))?([xXb]?)$/.exec(n);if(!e)return String(t);let i=e[3]?Number(t).toString(e[3]==="b"?2:16):e[2]?Number(t).toFixed(Number(e[2])):String(t);return(e[3]==="X"?i.toUpperCase():i).padStart(Number(e[1]),n.startsWith("0")?"0":" ")}var J=(t)=>typeof t==="string"&&[...t].length===1?t.codePointAt(0)??0:Math.trunc(t),{MAX_SAFE_INTEGER:Gh,MIN_SAFE_INTEGER:Vh}=Number;var Tn=(t)=>/^[+-]?\d+$/.test(t)?Number(t):void 0,Hi=(t)=>t!==""&&Number.isFinite(+t)?+t:void 0,xe=(t,n)=>Number.isNaN(parseInt(t,n))?void 0:parseInt(t,n),Zi=(t,n)=>Math.max(0,t-n);var Bt=(t,n,e)=>Math.min(e,Math.max(n,t));var Dt=(t)=>N(Array.from(t));var Yh=String.fromCodePoint;function po(t){return t<0?void 0:t}function Rn(t,n){return typeof t==="function"?t(n):Array.isArray(t)?t.includes(n):t===n}function we(t,n){if(t instanceof V){while(t.count()){let e=t.next();if(n(e))return e}return}if(typeof t!=="string")return t.find(n);if(typeof n==="string")return po(t.indexOf(n));for(let e=0;e<t.length;e++)if(Rn(n,t[e]))return e}function Qt(t,n){if(t instanceof V)return t.values.includes(n);if(t?.start!=null&&t?.end!=null)return n>=t.start&&n<t.end;if(typeof t==="string"&&typeof n!=="string")return we(t,n)!=null;return Array.isArray(t)&&typeof n==="object"?t.some((e)=>L(e,n)):t?.includes(n)??!1}var te=(t,n)=>typeof t!=="string"&&typeof n!=="function"?n.every((e,i)=>t[i]===e):typeof n==="string"?t.startsWith(n):Rn(n,t[0]);var at=(t,n)=>te(t,n)?t.slice(typeof n==="string"?n.length:1):void 0;function Xi(t,n){if(typeof n==="string")return N(t.split(n));let e=[],i=0;for(let r=0;r<t.length;r++)if(Rn(n,t[r]))e.push(t.slice(i,r)),i=r+1;return e.push(t.slice(i)),N(e)}var Nn=vn;var Wi=(t)=>Bi(t instanceof Uint8Array?t:new Uint8Array(t),!0)??"";function Ki(t){let n=typeof t==="string"?vn(t):t;return(n instanceof Uint8Array?n:new Uint8Array(n)).toBase64()}function He(t){if(typeof t!=="string"||/\s/.test(t))return;try{return Uint8Array.fromBase64(t)}catch(n){if(!(n instanceof SyntaxError))throw n}}var Ze=(t)=>t.reduce((n,e)=>n*256+e,0),In=(t)=>Ze([...t].reverse());var Gi=(t)=>Di(t,"warn");var Vi=(t)=>t-Math.trunc(t);function Yi(t,n){let e=[];for(let i=0;i<t.length;i+=n)e.push(t.slice(i,i+n));return N(e)}globalThis.TextEncoder??=class{encode(t){return Nn(t)}};globalThis.TextDecoder??=class{constructor(t){this.latin=t==="latin1"}decode(t){return this.latin?Array.from(t,(n)=>String.fromCharCode(n)).join(""):Wi(t)}};function Cn(t,n="utf8"){return new TextDecoder(n).decode(t)}var _o=new TextEncoder;function Ji(t){return _o.encode(t)}var go=8192,mo=(()=>{let t=new Uint8Array(4),n=new Uint32Array(t.buffer);return!((n[0]=1)&t[0])})(),Un={int8:globalThis.Int8Array,uint8:globalThis.Uint8Array,int16:globalThis.Int16Array,uint16:globalThis.Uint16Array,int32:globalThis.Int32Array,uint32:globalThis.Uint32Array,uint64:globalThis.BigUint64Array,int64:globalThis.BigInt64Array,float32:globalThis.Float32Array,float64:globalThis.Float64Array};class zt{buffer;byteLength;byteOffset;length;offset;lastWrittenByte;littleEndian;_data;_mark;_marks;constructor(t=go,n={}){let e=!1;if(typeof t==="number")t=new ArrayBuffer(t);else e=!0,this.lastWrittenByte=t.byteLength;let i=n.offset?n.offset>>>0:0,r=t.byteLength-i,s=i;if(ArrayBuffer.isView(t)||t instanceof zt){if(t.byteLength!==t.buffer.byteLength)s=t.byteOffset+i;t=t.buffer}if(e)this.lastWrittenByte=r;else this.lastWrittenByte=0;this.buffer=t,this.length=r,this.byteLength=r,this.byteOffset=s,this.offset=0,this.littleEndian=!0,this._data=new DataView(this.buffer,s,r),this._mark=0,this._marks=[]}available(t=1){return this.offset+t<=this.length}isLittleEndian(){return this.littleEndian}setLittleEndian(){return this.littleEndian=!0,this}isBigEndian(){return!this.littleEndian}setBigEndian(){return this.littleEndian=!1,this}skip(t=1){return this.offset+=t,this}back(t=1){return this.offset-=t,this}seek(t){return this.offset=t,this}mark(){return this._mark=this.offset,this}reset(){return this.offset=this._mark,this}pushMark(){return this._marks.push(this.offset),this}popMark(){let t=this._marks.pop();if(t===void 0)throw Error("Mark stack empty");return this.seek(t),this}rewind(){return this.offset=0,this}ensureAvailable(t=1){if(!this.available(t)){let e=(this.offset+t)*2,i=new Uint8Array(e);i.set(new Uint8Array(this.buffer)),this.buffer=i.buffer,this.length=e,this.byteLength=e,this._data=new DataView(this.buffer)}return this}readBoolean(){return this.readUint8()!==0}readInt8(){return this._data.getInt8(this.offset++)}readUint8(){return this._data.getUint8(this.offset++)}readByte(){return this.readUint8()}readBytes(t=1){return this.readArray(t,"uint8")}readArray(t,n){let e=Un[n].BYTES_PER_ELEMENT*t,i=this.byteOffset+this.offset,r=this.buffer.slice(i,i+e);if(this.littleEndian===mo&&n!=="uint8"&&n!=="int8"){let l=new Uint8Array(this.buffer.slice(i,i+e));l.reverse();let a=new Un[n](l.buffer);return this.offset+=e,a.reverse(),a}let s=new Un[n](r);return this.offset+=e,s}readInt16(){let t=this._data.getInt16(this.offset,this.littleEndian);return this.offset+=2,t}readUint16(){let t=this._data.getUint16(this.offset,this.littleEndian);return this.offset+=2,t}readInt32(){let t=this._data.getInt32(this.offset,this.littleEndian);return this.offset+=4,t}readUint32(){let t=this._data.getUint32(this.offset,this.littleEndian);return this.offset+=4,t}readFloat32(){let t=this._data.getFloat32(this.offset,this.littleEndian);return this.offset+=4,t}readFloat64(){let t=this._data.getFloat64(this.offset,this.littleEndian);return this.offset+=8,t}readBigInt64(){let t=this._data.getBigInt64(this.offset,this.littleEndian);return this.offset+=8,t}readBigUint64(){let t=this._data.getBigUint64(this.offset,this.littleEndian);return this.offset+=8,t}readChar(){return String.fromCharCode(this.readInt8())}readChars(t=1){let n="";for(let e=0;e<t;e++)n+=this.readChar();return n}readUtf8(t=1){return Cn(this.readBytes(t))}decodeText(t=1,n="utf8"){return Cn(this.readBytes(t),n)}writeBoolean(t){return this.writeUint8(t?255:0),this}writeInt8(t){return this.ensureAvailable(1),this._data.setInt8(this.offset++,t),this._updateLastWrittenByte(),this}writeUint8(t){return this.ensureAvailable(1),this._data.setUint8(this.offset++,t),this._updateLastWrittenByte(),this}writeByte(t){return this.writeUint8(t)}writeBytes(t){this.ensureAvailable(t.length);for(let n=0;n<t.length;n++)this._data.setUint8(this.offset++,t[n]);return this._updateLastWrittenByte(),this}writeInt16(t){return this.ensureAvailable(2),this._data.setInt16(this.offset,t,this.littleEndian),this.offset+=2,this._updateLastWrittenByte(),this}writeUint16(t){return this.ensureAvailable(2),this._data.setUint16(this.offset,t,this.littleEndian),this.offset+=2,this._updateLastWrittenByte(),this}writeInt32(t){return this.ensureAvailable(4),this._data.setInt32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeUint32(t){return this.ensureAvailable(4),this._data.setUint32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeFloat32(t){return this.ensureAvailable(4),this._data.setFloat32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeFloat64(t){return this.ensureAvailable(8),this._data.setFloat64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeBigInt64(t){return this.ensureAvailable(8),this._data.setBigInt64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeBigUint64(t){return this.ensureAvailable(8),this._data.setBigUint64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeChar(t){return this.writeUint8(t.charCodeAt(0))}writeChars(t){for(let n=0;n<t.length;n++)this.writeUint8(t.charCodeAt(n));return this}writeUtf8(t){return this.writeBytes(Ji(t))}toArray(){return new Uint8Array(this.buffer,this.byteOffset,this.lastWrittenByte)}getWrittenByteLength(){return this.lastWrittenByte-this.byteOffset}_updateLastWrittenByte(){if(this.offset>this.lastWrittenByte)this.lastWrittenByte=this.offset}}/*! pako 2.2.0 https://github.com/nodeca/pako @license (MIT AND Zlib) */function ae(t){let n=t.length;while(--n>=0)t[n]=0}var xo=0,zr=1,wo=2,yo=3,bo=258,ii=29,Le=256,Oe=Le+1+ii,ie=30,ri=19,Fr=2*Oe+1,Ft=15,Ln=16,ko=7,si=256,$r=16,Pr=17,jr=18,Gn=new Uint8Array([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0]),Ye=new Uint8Array([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13]),vo=new Uint8Array([0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7]),Hr=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Eo=512,bt=Array((Oe+2)*2);ae(bt);var Ee=Array(ie*2);ae(Ee);var Te=Array(Eo);ae(Te);var Re=Array(bo-yo+1);ae(Re);var oi=Array(ii);ae(oi);var Je=Array(ie);ae(Je);function Mn(t,n,e,i,r){this.static_tree=t,this.extra_bits=n,this.extra_base=e,this.elems=i,this.max_length=r,this.has_stree=t&&t.length}var Zr,Xr,Wr;function Bn(t,n){this.dyn_tree=t,this.max_code=0,this.stat_desc=n}var Kr=(t)=>t<256?Te[t]:Te[256+(t>>>7)],Ne=(t,n)=>{t.pending_buf[t.pending++]=n&255,t.pending_buf[t.pending++]=n>>>8&255},Z=(t,n,e)=>{if(t.bi_valid>Ln-e)t.bi_buf|=n<<t.bi_valid&65535,Ne(t,t.bi_buf),t.bi_buf=n>>Ln-t.bi_valid,t.bi_valid+=e-Ln;else t.bi_buf|=n<<t.bi_valid&65535,t.bi_valid+=e},ct=(t,n,e)=>{Z(t,e[n*2],e[n*2+1])},Gr=(t,n)=>{let e=0;do e|=t&1,t>>>=1,e<<=1;while(--n>0);return e>>>1},Ao=(t)=>{if(t.bi_valid===16)Ne(t,t.bi_buf),t.bi_buf=0,t.bi_valid=0;else if(t.bi_valid>=8)t.pending_buf[t.pending++]=t.bi_buf&255,t.bi_buf>>=8,t.bi_valid-=8},So=(t,n)=>{let{dyn_tree:e,max_code:i}=n,r=n.stat_desc.static_tree,s=n.stat_desc.has_stree,l=n.stat_desc.extra_bits,a=n.stat_desc.extra_base,c=n.stat_desc.max_length,o,h,d,u,f,p,y=0;for(u=0;u<=Ft;u++)t.bl_count[u]=0;e[t.heap[t.heap_max]*2+1]=0;for(o=t.heap_max+1;o<Fr;o++){if(h=t.heap[o],u=e[e[h*2+1]*2+1]+1,u>c)u=c,y++;if(e[h*2+1]=u,h>i)continue;if(t.bl_count[u]++,f=0,h>=a)f=l[h-a];if(p=e[h*2],t.opt_len+=p*(u+f),s)t.static_len+=p*(r[h*2+1]+f)}if(y===0)return;do{u=c-1;while(t.bl_count[u]===0)u--;t.bl_count[u]--,t.bl_count[u+1]+=2,t.bl_count[c]--,y-=2}while(y>0);for(u=c;u!==0;u--){h=t.bl_count[u];while(h!==0){if(d=t.heap[--o],d>i)continue;if(e[d*2+1]!==u)t.opt_len+=(u-e[d*2+1])*e[d*2],e[d*2+1]=u;h--}}},Vr=(t,n,e)=>{let i=Array(Ft+1),r=0,s,l;for(s=1;s<=Ft;s++)r=r+e[s-1]<<1,i[s]=r;for(l=0;l<=n;l++){let a=t[l*2+1];if(a===0)continue;t[l*2]=Gr(i[a]++,a)}},Oo=()=>{let t,n,e,i,r,s=Array(Ft+1);e=0;for(i=0;i<ii-1;i++){oi[i]=e;for(t=0;t<1<<Gn[i];t++)Re[e++]=i}Re[e-1]=i,r=0;for(i=0;i<16;i++){Je[i]=r;for(t=0;t<1<<Ye[i];t++)Te[r++]=i}r>>=7;for(;i<ie;i++){Je[i]=r<<7;for(t=0;t<1<<Ye[i]-7;t++)Te[256+r++]=i}for(n=0;n<=Ft;n++)s[n]=0;t=0;while(t<=143)bt[t*2+1]=8,t++,s[8]++;while(t<=255)bt[t*2+1]=9,t++,s[9]++;while(t<=279)bt[t*2+1]=7,t++,s[7]++;while(t<=287)bt[t*2+1]=8,t++,s[8]++;Vr(bt,Oe+1,s);for(t=0;t<ie;t++)Ee[t*2+1]=5,Ee[t*2]=Gr(t,5);Zr=new Mn(bt,Gn,Le+1,Oe,Ft),Xr=new Mn(Ee,Ye,0,ie,Ft),Wr=new Mn([],vo,0,ri,ko)},Yr=(t)=>{let n;for(n=0;n<Oe;n++)t.dyn_ltree[n*2]=0;for(n=0;n<ie;n++)t.dyn_dtree[n*2]=0;for(n=0;n<ri;n++)t.bl_tree[n*2]=0;t.dyn_ltree[si*2]=1,t.opt_len=t.static_len=0,t.sym_next=t.matches=0},Jr=(t)=>{if(t.bi_valid>8)Ne(t,t.bi_buf);else if(t.bi_valid>0)t.pending_buf[t.pending++]=t.bi_buf;t.bi_buf=0,t.bi_valid=0},qi=(t,n,e,i)=>{let r=n*2,s=e*2;return t[r]<t[s]||t[r]===t[s]&&i[n]<=i[e]},Dn=(t,n,e)=>{let i=t.heap[e],r=e<<1;while(r<=t.heap_len){if(r<t.heap_len&&qi(n,t.heap[r+1],t.heap[r],t.depth))r++;if(qi(n,i,t.heap[r],t.depth))break;t.heap[e]=t.heap[r],e=r,r<<=1}t.heap[e]=i},Qi=(t,n,e)=>{let i,r,s=0,l,a;if(t.sym_next!==0)do if(i=t.pending_buf[t.sym_buf+s++]&255,i+=(t.pending_buf[t.sym_buf+s++]&255)<<8,r=t.pending_buf[t.sym_buf+s++],i===0)ct(t,r,n);else{if(l=Re[r],ct(t,l+Le+1,n),a=Gn[l],a!==0)r-=oi[l],Z(t,r,a);if(i--,l=Kr(i),ct(t,l,e),a=Ye[l],a!==0)i-=Je[l],Z(t,i,a)}while(s<t.sym_next);ct(t,si,n)},Vn=(t,n)=>{let e=n.dyn_tree,i=n.stat_desc.static_tree,r=n.stat_desc.has_stree,s=n.stat_desc.elems,l,a,c=-1,o;t.heap_len=0,t.heap_max=Fr;for(l=0;l<s;l++)if(e[l*2]!==0)t.heap[++t.heap_len]=c=l,t.depth[l]=0;else e[l*2+1]=0;while(t.heap_len<2)if(o=t.heap[++t.heap_len]=c<2?++c:0,e[o*2]=1,t.depth[o]=0,t.opt_len--,r)t.static_len-=i[o*2+1];n.max_code=c;for(l=t.heap_len>>1;l>=1;l--)Dn(t,e,l);o=s;do l=t.heap[1],t.heap[1]=t.heap[t.heap_len--],Dn(t,e,1),a=t.heap[1],t.heap[--t.heap_max]=l,t.heap[--t.heap_max]=a,e[o*2]=e[l*2]+e[a*2],t.depth[o]=(t.depth[l]>=t.depth[a]?t.depth[l]:t.depth[a])+1,e[l*2+1]=e[a*2+1]=o,t.heap[1]=o++,Dn(t,e,1);while(t.heap_len>=2);t.heap[--t.heap_max]=t.heap[1],So(t,n),Vr(e,c,t.bl_count)},tr=(t,n,e)=>{let i,r=-1,s,l=n[1],a=0,c=7,o=4;if(l===0)c=138,o=3;n[(e+1)*2+1]=65535;for(i=0;i<=e;i++){if(s=l,l=n[(i+1)*2+1],++a<c&&s===l)continue;else if(a<o)t.bl_tree[s*2]+=a;else if(s!==0){if(s!==r)t.bl_tree[s*2]++;t.bl_tree[$r*2]++}else if(a<=10)t.bl_tree[Pr*2]++;else t.bl_tree[jr*2]++;if(a=0,r=s,l===0)c=138,o=3;else if(s===l)c=6,o=3;else c=7,o=4}},er=(t,n,e)=>{let i,r=-1,s,l=n[1],a=0,c=7,o=4;if(l===0)c=138,o=3;for(i=0;i<=e;i++){if(s=l,l=n[(i+1)*2+1],++a<c&&s===l)continue;else if(a<o)do ct(t,s,t.bl_tree);while(--a!==0);else if(s!==0){if(s!==r)ct(t,s,t.bl_tree),a--;ct(t,$r,t.bl_tree),Z(t,a-3,2)}else if(a<=10)ct(t,Pr,t.bl_tree),Z(t,a-3,3);else ct(t,jr,t.bl_tree),Z(t,a-11,7);if(a=0,r=s,l===0)c=138,o=3;else if(s===l)c=6,o=3;else c=7,o=4}},To=(t)=>{let n;tr(t,t.dyn_ltree,t.l_desc.max_code),tr(t,t.dyn_dtree,t.d_desc.max_code),Vn(t,t.bl_desc);for(n=ri-1;n>=3;n--)if(t.bl_tree[Hr[n]*2+1]!==0)break;return t.opt_len+=3*(n+1)+5+5+4,n},Ro=(t,n,e,i)=>{let r;Z(t,n-257,5),Z(t,e-1,5),Z(t,i-4,4);for(r=0;r<i;r++)Z(t,t.bl_tree[Hr[r]*2+1],3);er(t,t.dyn_ltree,n-1),er(t,t.dyn_dtree,e-1)},No=(t)=>{let n=4093624447,e;for(e=0;e<=31;e++,n>>>=1)if(n&1&&t.dyn_ltree[e*2]!==0)return 0;if(t.dyn_ltree[18]!==0||t.dyn_ltree[20]!==0||t.dyn_ltree[26]!==0)return 1;for(e=32;e<Le;e++)if(t.dyn_ltree[e*2]!==0)return 1;return 0},nr=!1,Io=(t)=>{if(!nr)Oo(),nr=!0;t.l_desc=new Bn(t.dyn_ltree,Zr),t.d_desc=new Bn(t.dyn_dtree,Xr),t.bl_desc=new Bn(t.bl_tree,Wr),t.bi_buf=0,t.bi_valid=0,Yr(t)},qr=(t,n,e,i)=>{if(Z(t,(xo<<1)+(i?1:0),3),Jr(t),Ne(t,e),Ne(t,~e),e)t.pending_buf.set(t.window.subarray(n,n+e),t.pending);t.pending+=e},Co=(t)=>{Z(t,zr<<1,3),ct(t,si,bt),Ao(t)},Uo=(t,n,e,i)=>{let r,s,l=0;if(t.level>0){if(t.strm.data_type===2)t.strm.data_type=No(t);if(Vn(t,t.l_desc),Vn(t,t.d_desc),l=To(t),r=t.opt_len+3+7>>>3,s=t.static_len+3+7>>>3,s<=r)r=s}else r=s=e+5;if(e+4<=r&&n!==-1)qr(t,n,e,i);else if(t.strategy===4||s===r)Z(t,(zr<<1)+(i?1:0),3),Qi(t,bt,Ee);else Z(t,(wo<<1)+(i?1:0),3),Ro(t,t.l_desc.max_code+1,t.d_desc.max_code+1,l+1),Qi(t,t.dyn_ltree,t.dyn_dtree);if(Yr(t),i)Jr(t)},Lo=(t,n,e)=>{if(t.pending_buf[t.sym_buf+t.sym_next++]=n,t.pending_buf[t.sym_buf+t.sym_next++]=n>>8,t.pending_buf[t.sym_buf+t.sym_next++]=e,n===0)t.dyn_ltree[e*2]++;else t.matches++,n--,t.dyn_ltree[(Re[e]+Le+1)*2]++,t.dyn_dtree[Kr(n)*2]++;return t.sym_next===t.sym_end},Mo=Io,Bo=qr,Do=Uo,zo=Lo,Fo=Co,$o={_tr_init:Mo,_tr_stored_block:Bo,_tr_flush_block:Do,_tr_tally:zo,_tr_align:Fo},Po=(t,n,e,i)=>{let r=t&65535|0,s=t>>>16&65535|0,l=0;while(e!==0){l=e>2000?2000:e,e-=l;do r=r+n[i++]|0,s=s+r|0;while(--l);r%=65521,s%=65521}return r|s<<16|0},Ie=Po,jo=()=>{let t,n=[];for(var e=0;e<256;e++){t=e;for(var i=0;i<8;i++)t=t&1?3988292384^t>>>1:t>>>1;n[e]=t}return n},Ho=new Uint32Array(jo()),Zo=(t,n,e,i)=>{let r=Ho,s=i+e;t^=-1;for(let l=i;l<s;l++)t=t>>>8^r[(t^n[l])&255];return t^-1},M=Zo,jt={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"},le={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_MEM_ERROR:-4,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8},{_tr_init:Xo,_tr_stored_block:Yn,_tr_flush_block:Wo,_tr_tally:Et,_tr_align:Ko}=$o,{Z_NO_FLUSH:At,Z_PARTIAL_FLUSH:Go,Z_FULL_FLUSH:Vo,Z_FINISH:q,Z_BLOCK:ir,Z_OK:z,Z_STREAM_END:rr,Z_STREAM_ERROR:ft,Z_DATA_ERROR:Yo,Z_BUF_ERROR:zn,Z_DEFAULT_COMPRESSION:Jo,Z_FILTERED:qo,Z_HUFFMAN_ONLY:Xe,Z_RLE:Qo,Z_FIXED:ta,Z_DEFAULT_STRATEGY:ea,Z_UNKNOWN:na,Z_DEFLATED:tn}=le,ia=9,ra=15,sa=8,oa=29,aa=256,Jn=aa+1+oa,la=30,ha=19,ca=2*Jn+1,fa=15,T=3,vt=258,ut=vt+T+1,ua=32,se=42,ai=57,qn=69,Qn=73,ti=91,ei=103,$t=113,ke=666,F=1,he=2,Ht=3,ce=4,da=3,Pt=(t,n)=>(t.msg=jt[n],n),sr=(t)=>t*2-(t>4?9:0),kt=(t)=>{let n=t.length;while(--n>=0)t[n]=0},pa=(t)=>{let n,e,i,r=t.w_size;n=t.hash_size,i=n;do e=t.head[--i],t.head[i]=e>=r?e-r:0;while(--n);n=r,i=n;do e=t.prev[--i],t.prev[i]=e>=r?e-r:0;while(--n)},li=(t,n,e)=>(n<<t.hash_shift^e)&t.hash_mask,Zt=(t,n)=>{let e;if(t.legacy_hash)e=t.ins_h=li(t,t.ins_h,t.window[n+T-1]);else{let r=t.window,s=r[n]|r[n+1]<<8|r[n+2]<<16|r[n+3]<<24;e=t.ins_h=Math.imul(s,66521)+66521>>>16&t.hash_mask}let i=t.prev[n&t.w_mask]=t.head[e];return t.head[e]=n,i},W=(t)=>{let n=t.state,e=n.pending;if(e>t.avail_out)e=t.avail_out;if(e===0)return;if(t.output.set(n.pending_buf.subarray(n.pending_out,n.pending_out+e),t.next_out),t.next_out+=e,n.pending_out+=e,t.total_out+=e,t.avail_out-=e,n.pending-=e,n.pending===0)n.pending_out=0},K=(t,n)=>{Wo(t,t.block_start>=0?t.block_start:-1,t.strstart-t.block_start,n),t.block_start=t.strstart,W(t.strm)},R=(t,n)=>{t.pending_buf[t.pending++]=n},be=(t,n)=>{t.pending_buf[t.pending++]=n>>>8&255,t.pending_buf[t.pending++]=n&255},ni=(t,n,e,i)=>{let r=t.avail_in;if(r>i)r=i;if(r===0)return 0;if(t.avail_in-=r,n.set(t.input.subarray(t.next_in,t.next_in+r),e),t.state.wrap===1)t.adler=Ie(t.adler,n,r,e);else if(t.state.wrap===2)t.adler=M(t.adler,n,r,e);return t.next_in+=r,t.total_in+=r,r},Qr=(t,n)=>{let{max_chain_length:e,strstart:i}=t,r,s,{prev_length:l,nice_match:a}=t,c=t.strstart>t.w_size-ut?t.strstart-(t.w_size-ut):0,{window:o,w_mask:h,prev:d}=t,u=t.strstart+vt,f=o[i+l-1],p=o[i+l];if(t.prev_length>=t.good_match)e>>=2;if(a>t.lookahead)a=t.lookahead;do{if(r=n,o[r+l]!==p||o[r+l-1]!==f||o[r]!==o[i]||o[++r]!==o[i+1])continue;i+=2,r++;do;while(o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&o[++i]===o[++r]&&i<u);if(s=vt-(u-i),i=u-vt,s>l){if(t.match_start=n,l=s,s>=a)break;f=o[i+l-1],p=o[i+l]}}while((n=d[n&h])>c&&--e!==0);if(l<=t.lookahead)return l;return t.lookahead},oe=(t)=>{let n=t.w_size,e,i,r;do{if(i=t.window_size-t.lookahead-t.strstart,t.strstart>=n+(n-ut)){if(t.window.set(t.window.subarray(n,n+n-i),0),t.match_start-=n,t.strstart-=n,t.block_start-=n,t.insert>t.strstart)t.insert=t.strstart;pa(t),i+=n}if(t.strm.avail_in===0)break;if(e=ni(t.strm,t.window,t.strstart+t.lookahead,i),t.lookahead+=e,!t.legacy_hash){if(t.lookahead+t.insert>T){r=t.strstart-t.insert;while(t.insert)if(Zt(t,r),r++,t.insert--,t.lookahead+t.insert<=T)break}}else if(t.lookahead+t.insert>=T){r=t.strstart-t.insert,t.ins_h=t.window[r],t.ins_h=li(t,t.ins_h,t.window[r+1]);while(t.insert)if(Zt(t,r),r++,t.insert--,t.lookahead+t.insert<T)break}}while(t.lookahead<ut&&t.strm.avail_in!==0)},ts=(t,n)=>{let e=t.pending_buf_size-5>t.w_size?t.w_size:t.pending_buf_size-5,i,r,s,l=0,a=t.strm.avail_in;do{if(i=65535,s=t.bi_valid+42>>3,t.strm.avail_out<s)break;if(s=t.strm.avail_out-s,r=t.strstart-t.block_start,i>r+t.strm.avail_in)i=r+t.strm.avail_in;if(i>s)i=s;if(i<e&&(i===0&&n!==q||n===At||i!==r+t.strm.avail_in))break;if(l=n===q&&i===r+t.strm.avail_in?1:0,Yn(t,0,0,l),t.pending_buf[t.pending-4]=i,t.pending_buf[t.pending-3]=i>>8,t.pending_buf[t.pending-2]=~i,t.pending_buf[t.pending-1]=~i>>8,W(t.strm),r){if(r>i)r=i;t.strm.output.set(t.window.subarray(t.block_start,t.block_start+r),t.strm.next_out),t.strm.next_out+=r,t.strm.avail_out-=r,t.strm.total_out+=r,t.block_start+=r,i-=r}if(i)ni(t.strm,t.strm.output,t.strm.next_out,i),t.strm.next_out+=i,t.strm.avail_out-=i,t.strm.total_out+=i}while(l===0);if(a-=t.strm.avail_in,a){if(a>=t.w_size)t.matches=2,t.window.set(t.strm.input.subarray(t.strm.next_in-t.w_size,t.strm.next_in),0),t.strstart=t.w_size,t.insert=t.strstart;else{if(t.window_size-t.strstart<=a){if(t.strstart-=t.w_size,t.window.set(t.window.subarray(t.w_size,t.w_size+t.strstart),0),t.matches<2)t.matches++;if(t.insert>t.strstart)t.insert=t.strstart}t.window.set(t.strm.input.subarray(t.strm.next_in-a,t.strm.next_in),t.strstart),t.strstart+=a,t.insert+=a>t.w_size-t.insert?t.w_size-t.insert:a}t.block_start=t.strstart}if(t.high_water<t.strstart)t.high_water=t.strstart;if(l)return ce;if(n!==At&&n!==q&&t.strm.avail_in===0&&t.strstart===t.block_start)return he;if(s=t.window_size-t.strstart,t.strm.avail_in>s&&t.block_start>=t.w_size){if(t.block_start-=t.w_size,t.strstart-=t.w_size,t.window.set(t.window.subarray(t.w_size,t.w_size+t.strstart),0),t.matches<2)t.matches++;if(s+=t.w_size,t.insert>t.strstart)t.insert=t.strstart}if(s>t.strm.avail_in)s=t.strm.avail_in;if(s)ni(t.strm,t.window,t.strstart,s),t.strstart+=s,t.insert+=s>t.w_size-t.insert?t.w_size-t.insert:s;if(t.high_water<t.strstart)t.high_water=t.strstart;if(s=t.bi_valid+42>>3,s=t.pending_buf_size-s>65535?65535:t.pending_buf_size-s,e=s>t.w_size?t.w_size:s,r=t.strstart-t.block_start,r>=e||(r||n===q)&&n!==At&&t.strm.avail_in===0&&r<=s)i=r>s?s:r,l=n===q&&t.strm.avail_in===0&&i===r?1:0,Yn(t,t.block_start,i,l),t.block_start+=i,W(t.strm);return l?Ht:F},Fn=(t,n)=>{let e,i;for(;;){if(t.lookahead<ut){if(oe(t),t.lookahead<ut&&n===At)return F;if(t.lookahead===0)break}if(e=0,t.lookahead>=T)e=Zt(t,t.strstart);if(e!==0&&t.strstart-e<=t.w_size-ut)t.match_length=Qr(t,e);if(t.match_length>=T){if(i=Et(t,t.strstart-t.match_start,t.match_length-T),t.lookahead-=t.match_length,t.match_length<=t.max_lazy_match&&t.lookahead>=T){t.match_length--;do t.strstart++,e=Zt(t,t.strstart);while(--t.match_length!==0);t.strstart++}else if(t.strstart+=t.match_length,t.match_length=0,t.legacy_hash)t.ins_h=t.window[t.strstart],t.ins_h=li(t,t.ins_h,t.window[t.strstart+1])}else i=Et(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++;if(i){if(K(t,!1),t.strm.avail_out===0)return F}}if(t.insert=t.strstart<T-1?t.strstart:T-1,n===q){if(K(t,!0),t.strm.avail_out===0)return Ht;return ce}if(t.sym_next){if(K(t,!1),t.strm.avail_out===0)return F}return he},ee=(t,n)=>{let e,i,r;for(;;){if(t.lookahead<ut){if(oe(t),t.lookahead<ut&&n===At)return F;if(t.lookahead===0)break}if(e=0,t.lookahead>=T)e=Zt(t,t.strstart);if(t.prev_length=t.match_length,t.prev_match=t.match_start,t.match_length=T-1,e!==0&&t.prev_length<t.max_lazy_match&&t.strstart-e<=t.w_size-ut){if(t.match_length=Qr(t,e),t.match_length<=5&&(t.strategy===qo||t.match_length===T&&t.strstart-t.match_start>4096))t.match_length=T-1}if(t.prev_length>=T&&t.match_length<=t.prev_length){r=t.strstart+t.lookahead-T,i=Et(t,t.strstart-1-t.prev_match,t.prev_length-T),t.lookahead-=t.prev_length-1,t.prev_length-=2;do if(++t.strstart<=r)e=Zt(t,t.strstart);while(--t.prev_length!==0);if(t.match_available=0,t.match_length=T-1,t.strstart++,i){if(K(t,!1),t.strm.avail_out===0)return F}}else if(t.match_available){if(i=Et(t,0,t.window[t.strstart-1]),i)K(t,!1);if(t.strstart++,t.lookahead--,t.strm.avail_out===0)return F}else t.match_available=1,t.strstart++,t.lookahead--}if(t.match_available)i=Et(t,0,t.window[t.strstart-1]),t.match_available=0;if(t.insert=t.strstart<T-1?t.strstart:T-1,n===q){if(K(t,!0),t.strm.avail_out===0)return Ht;return ce}if(t.sym_next){if(K(t,!1),t.strm.avail_out===0)return F}return he},_a=(t,n)=>{let e,i,r,s,l=t.window;for(;;){if(t.lookahead<=vt){if(oe(t),t.lookahead<=vt&&n===At)return F;if(t.lookahead===0)break}if(t.match_length=0,t.lookahead>=T&&t.strstart>0){if(r=t.strstart-1,i=l[r],i===l[++r]&&i===l[++r]&&i===l[++r]){s=t.strstart+vt;do;while(i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&r<s);if(t.match_length=vt-(s-r),t.match_length>t.lookahead)t.match_length=t.lookahead}}if(t.match_length>=T)e=Et(t,1,t.match_length-T),t.lookahead-=t.match_length,t.strstart+=t.match_length,t.match_length=0;else e=Et(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++;if(e){if(K(t,!1),t.strm.avail_out===0)return F}}if(t.insert=0,n===q){if(K(t,!0),t.strm.avail_out===0)return Ht;return ce}if(t.sym_next){if(K(t,!1),t.strm.avail_out===0)return F}return he},ga=(t,n)=>{let e;for(;;){if(t.lookahead===0){if(oe(t),t.lookahead===0){if(n===At)return F;break}}if(t.match_length=0,e=Et(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++,e){if(K(t,!1),t.strm.avail_out===0)return F}}if(t.insert=0,n===q){if(K(t,!0),t.strm.avail_out===0)return Ht;return ce}if(t.sym_next){if(K(t,!1),t.strm.avail_out===0)return F}return he};function lt(t,n,e,i,r){this.good_length=t,this.max_lazy=n,this.nice_length=e,this.max_chain=i,this.func=r}var ve=[new lt(0,0,0,0,ts),new lt(4,4,8,4,Fn),new lt(4,5,16,8,Fn),new lt(4,6,32,32,Fn),new lt(4,4,16,16,ee),new lt(8,16,32,32,ee),new lt(8,16,128,128,ee),new lt(8,32,128,256,ee),new lt(32,128,258,1024,ee),new lt(32,258,258,4096,ee)],ma=(t)=>{t.window_size=2*t.w_size,kt(t.head),t.max_lazy_match=ve[t.level].max_lazy,t.good_match=ve[t.level].good_length,t.nice_match=ve[t.level].nice_length,t.max_chain_length=ve[t.level].max_chain,t.strstart=0,t.block_start=0,t.lookahead=0,t.insert=0,t.match_length=t.prev_length=T-1,t.match_available=0,t.ins_h=0};function xa(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=tn,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.legacy_hash=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new Uint16Array(ca*2),this.dyn_dtree=new Uint16Array((2*la+1)*2),this.bl_tree=new Uint16Array((2*ha+1)*2),kt(this.dyn_ltree),kt(this.dyn_dtree),kt(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new Uint16Array(fa+1),this.heap=new Uint16Array(2*Jn+1),kt(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new Uint16Array(2*Jn+1),kt(this.depth),this.sym_buf=0,this.lit_bufsize=0,this.sym_next=0,this.sym_end=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}var Me=(t)=>{if(!t)return 1;let n=t.state;if(!n||n.strm!==t||n.status!==se&&n.status!==ai&&n.status!==qn&&n.status!==Qn&&n.status!==ti&&n.status!==ei&&n.status!==$t&&n.status!==ke)return 1;return 0},es=(t)=>{if(Me(t))return Pt(t,ft);t.total_in=t.total_out=0,t.data_type=na;let n=t.state;if(n.pending=0,n.pending_out=0,n.wrap<0)n.wrap=-n.wrap;return n.status=n.wrap===2?ai:n.wrap?se:$t,t.adler=n.wrap===2?0:1,n.last_flush=-2,Xo(n),z},ns=(t)=>{let n=es(t);if(n===z)ma(t.state);return n},wa=(t,n)=>{if(Me(t)||t.state.wrap!==2)return ft;return t.state.gzhead=n,z},is=(t,n,e,i,r,s,l)=>{if(!t)return ft;let a=1;if(n===Jo)n=6;if(i<0)a=0,i=-i;else if(i>15)a=2,i-=16;if(r<1||r>ia||e!==tn||i<8||i>15||n<0||n>9||s<0||s>ta||i===8&&a!==1)return Pt(t,ft);if(i===8)i=9;let c=new xa;if(t.state=c,c.strm=t,c.status=se,c.wrap=a,c.gzhead=null,c.w_bits=i,c.w_size=1<<c.w_bits,c.w_mask=c.w_size-1,c.legacy_hash=l?1:0,c.hash_bits=r+7,!c.legacy_hash&&c.hash_bits<15)c.hash_bits=15;return c.hash_size=1<<c.hash_bits,c.hash_mask=c.hash_size-1,c.hash_shift=~~((c.hash_bits+T-1)/T),c.window=new Uint8Array(c.w_size*2),c.head=new Uint16Array(c.hash_size),c.prev=new Uint16Array(c.w_size),c.lit_bufsize=1<<r+6,c.pending_buf_size=c.lit_bufsize*4,c.pending_buf=new Uint8Array(c.pending_buf_size),c.sym_buf=c.lit_bufsize,c.sym_end=(c.lit_bufsize-1)*3,c.level=n,c.strategy=s,c.method=e,ns(t)},ya=(t,n)=>is(t,n,tn,ra,sa,ea),ba=(t,n)=>{if(Me(t)||n>ir||n<0)return t?Pt(t,ft):ft;let e=t.state;if(!t.output||t.avail_in!==0&&!t.input||e.status===ke&&n!==q)return Pt(t,t.avail_out===0?zn:ft);let i=e.last_flush;if(e.last_flush=n,e.pending!==0){if(W(t),t.avail_out===0)return e.last_flush=-1,z}else if(t.avail_in===0&&sr(n)<=sr(i)&&n!==q)return Pt(t,zn);if(e.status===ke&&t.avail_in!==0)return Pt(t,zn);if(e.status===se&&e.wrap===0)e.status=$t;if(e.status===se){let r=tn+(e.w_bits-8<<4)<<8,s=-1;if(e.strategy>=Xe||e.level<2)s=0;else if(e.level<6)s=1;else if(e.level===6)s=2;else s=3;if(r|=s<<6,e.strstart!==0)r|=ua;if(r+=31-r%31,be(e,r),e.strstart!==0)be(e,t.adler>>>16),be(e,t.adler&65535);if(t.adler=1,e.status=$t,W(t),e.pending!==0)return e.last_flush=-1,z}if(e.status===ai)if(t.adler=0,R(e,31),R(e,139),R(e,8),!e.gzhead){if(R(e,0),R(e,0),R(e,0),R(e,0),R(e,0),R(e,e.level===9?2:e.strategy>=Xe||e.level<2?4:0),R(e,da),e.status=$t,W(t),e.pending!==0)return e.last_flush=-1,z}else{if(R(e,(e.gzhead.text?1:0)+(e.gzhead.hcrc?2:0)+(!e.gzhead.extra?0:4)+(!e.gzhead.name?0:8)+(!e.gzhead.comment?0:16)),R(e,e.gzhead.time&255),R(e,e.gzhead.time>>8&255),R(e,e.gzhead.time>>16&255),R(e,e.gzhead.time>>24&255),R(e,e.level===9?2:e.strategy>=Xe||e.level<2?4:0),R(e,e.gzhead.os&255),e.gzhead.extra&&e.gzhead.extra.length)R(e,e.gzhead.extra.length&255),R(e,e.gzhead.extra.length>>8&255);if(e.gzhead.hcrc)t.adler=M(t.adler,e.pending_buf,e.pending,0);e.gzindex=0,e.status=qn}if(e.status===qn){if(e.gzhead.extra){let r=e.pending,s=(e.gzhead.extra.length&65535)-e.gzindex;while(e.pending+s>e.pending_buf_size){let a=e.pending_buf_size-e.pending;if(e.pending_buf.set(e.gzhead.extra.subarray(e.gzindex,e.gzindex+a),e.pending),e.pending=e.pending_buf_size,e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);if(e.gzindex+=a,W(t),e.pending!==0)return e.last_flush=-1,z;r=0,s-=a}let l=new Uint8Array(e.gzhead.extra);if(e.pending_buf.set(l.subarray(e.gzindex,e.gzindex+s),e.pending),e.pending+=s,e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);e.gzindex=0}e.status=Qn}if(e.status===Qn){if(e.gzhead.name){let r=e.pending,s;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);if(W(t),e.pending!==0)return e.last_flush=-1,z;r=0}if(e.gzindex<e.gzhead.name.length)s=e.gzhead.name.charCodeAt(e.gzindex++)&255;else s=0;R(e,s)}while(s!==0);if(e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);e.gzindex=0}e.status=ti}if(e.status===ti){if(e.gzhead.comment){let r=e.pending,s;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);if(W(t),e.pending!==0)return e.last_flush=-1,z;r=0}if(e.gzindex<e.gzhead.comment.length)s=e.gzhead.comment.charCodeAt(e.gzindex++)&255;else s=0;R(e,s)}while(s!==0);if(e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r)}e.status=ei}if(e.status===ei){if(e.gzhead.hcrc){if(e.pending+2>e.pending_buf_size){if(W(t),e.pending!==0)return e.last_flush=-1,z}R(e,t.adler&255),R(e,t.adler>>8&255),t.adler=0}if(e.status=$t,W(t),e.pending!==0)return e.last_flush=-1,z}if(t.avail_in!==0||e.lookahead!==0||n!==At&&e.status!==ke){let r=e.level===0?ts(e,n):e.strategy===Xe?ga(e,n):e.strategy===Qo?_a(e,n):ve[e.level].func(e,n);if(r===Ht||r===ce)e.status=ke;if(r===F||r===Ht){if(t.avail_out===0)e.last_flush=-1;return z}if(r===he){if(n===Go)Ko(e);else if(n!==ir){if(Yn(e,0,0,!1),n===Vo){if(kt(e.head),e.lookahead===0)e.strstart=0,e.block_start=0,e.insert=0}}if(W(t),t.avail_out===0)return e.last_flush=-1,z}}if(n!==q)return z;if(e.wrap<=0)return rr;if(e.wrap===2)R(e,t.adler&255),R(e,t.adler>>8&255),R(e,t.adler>>16&255),R(e,t.adler>>24&255),R(e,t.total_in&255),R(e,t.total_in>>8&255),R(e,t.total_in>>16&255),R(e,t.total_in>>24&255);else be(e,t.adler>>>16),be(e,t.adler&65535);if(W(t),e.wrap>0)e.wrap=-e.wrap;return e.pending!==0?z:rr},ka=(t)=>{if(Me(t))return ft;let n=t.state.status;return t.state=null,n===$t?Pt(t,Yo):z},va=(t,n)=>{let e=n.length;if(Me(t))return ft;let i=t.state,r=i.wrap;if(r===2||r===1&&i.status!==se||i.lookahead)return ft;if(r===1)t.adler=Ie(t.adler,n,e,0);if(i.wrap=0,e>=i.w_size){if(r===0)kt(i.head),i.strstart=0,i.block_start=0,i.insert=0;let c=new Uint8Array(i.w_size);c.set(n.subarray(e-i.w_size,e),0),n=c,e=i.w_size}let{avail_in:s,next_in:l,input:a}=t;t.avail_in=e,t.next_in=0,t.input=n,oe(i);while(i.lookahead>=T){let c=i.strstart,o=i.lookahead-(T-1);do Zt(i,c),c++;while(--o);i.strstart=c,i.lookahead=T-1,oe(i)}return i.strstart+=i.lookahead,i.block_start=i.strstart,i.insert=i.lookahead,i.lookahead=0,i.match_length=i.prev_length=T-1,i.match_available=0,t.next_in=l,t.input=a,t.avail_in=s,i.wrap=r,z},Ea=ya,Aa=is,Sa=ns,Oa=es,Ta=wa,Ra=ba,Na=ka,Ia=va,Ca="pako deflate (from Nodeca project)",Ae={deflateInit:Ea,deflateInit2:Aa,deflateReset:Sa,deflateResetKeep:Oa,deflateSetHeader:Ta,deflate:Ra,deflateEnd:Na,deflateSetDictionary:Ia,deflateInfo:Ca},Ua=(t,n)=>Object.prototype.hasOwnProperty.call(t,n),La=function(t){let n=Array.prototype.slice.call(arguments,1);while(n.length){let e=n.shift();if(!e)continue;if(typeof e!=="object")throw TypeError(e+"must be non-object");for(let i in e)if(Ua(e,i))t[i]=e[i]}return t},Ma=(t)=>{let n=0;for(let i=0,r=t.length;i<r;i++)n+=t[i].length;let e=new Uint8Array(n);for(let i=0,r=0,s=t.length;i<s;i++){let l=t[i];e.set(l,r),r+=l.length}return e},en={assign:La,flattenChunks:Ma},rs=!0;try{String.fromCharCode.apply(null,new Uint8Array(1))}catch(t){rs=!1}var Ce=new Uint8Array(256);for(let t=0;t<256;t++)Ce[t]=t>=252?6:t>=248?5:t>=240?4:t>=224?3:t>=192?2:1;Ce[254]=Ce[255]=1;var Ba=(t)=>{if(typeof TextEncoder==="function"&&TextEncoder.prototype.encode)return new TextEncoder().encode(t);let n,e,i,r,s,l=t.length,a=0;for(r=0;r<l;r++){if(e=t.charCodeAt(r),(e&64512)===55296&&r+1<l){if(i=t.charCodeAt(r+1),(i&64512)===56320)e=65536+(e-55296<<10)+(i-56320),r++}a+=e<128?1:e<2048?2:e<65536?3:4}n=new Uint8Array(a);for(s=0,r=0;s<a;r++){if(e=t.charCodeAt(r),(e&64512)===55296&&r+1<l){if(i=t.charCodeAt(r+1),(i&64512)===56320)e=65536+(e-55296<<10)+(i-56320),r++}if(e<128)n[s++]=e;else if(e<2048)n[s++]=192|e>>>6,n[s++]=128|e&63;else if(e<65536)n[s++]=224|e>>>12,n[s++]=128|e>>>6&63,n[s++]=128|e&63;else n[s++]=240|e>>>18,n[s++]=128|e>>>12&63,n[s++]=128|e>>>6&63,n[s++]=128|e&63}return n},Da=(t,n)=>{if(n<65534){if(t.subarray&&rs)return String.fromCharCode.apply(null,t.length===n?t:t.subarray(0,n))}let e="";for(let i=0;i<n;i++)e+=String.fromCharCode(t[i]);return e},za=(t,n)=>{let e=n||t.length;if(typeof TextDecoder==="function"&&TextDecoder.prototype.decode)return new TextDecoder().decode(t.subarray(0,n));let i,r,s=Array(e*2);for(r=0,i=0;i<e;){let l=t[i++];if(l<128){s[r++]=l;continue}let a=Ce[l];if(a>4){s[r++]=65533,i+=a-1;continue}l&=a===2?31:a===3?15:7;while(a>1&&i<e)l=l<<6|t[i++]&63,a--;if(a>1){s[r++]=65533;continue}if(l<65536)s[r++]=l;else l-=65536,s[r++]=55296|l>>10&1023,s[r++]=56320|l&1023}return Da(s,r)},Fa=(t,n)=>{if(n=n||t.length,n>t.length)n=t.length;let e=n-1;while(e>=0&&(t[e]&192)===128)e--;if(e<0)return n;if(e===0)return n;return e+Ce[t[e]]>n?e:n},Ue={string2buf:Ba,buf2string:za,utf8border:Fa};function $a(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}var ss=$a,os=Object.prototype.toString,{Z_NO_FLUSH:Pa,Z_SYNC_FLUSH:ja,Z_FULL_FLUSH:Ha,Z_FINISH:Za,Z_OK:qe,Z_STREAM_END:Xa,Z_DEFAULT_COMPRESSION:Wa,Z_DEFAULT_STRATEGY:Ka,Z_DEFLATED:Ga}=le,Va={level:Wa,method:Ga,chunkSize:16384,windowBits:15,memLevel:8,strategy:Ka,legacyHash:!0};function Be(t){this.options=en.assign({},Va,t||{});let n=this.options;if(n.raw&&n.windowBits>0)n.windowBits=-n.windowBits;else if(n.gzip&&n.windowBits>0&&n.windowBits<16)n.windowBits+=16;this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new ss,this.strm.avail_out=0;let e=Ae.deflateInit2(this.strm,n.level,n.method,n.windowBits,n.memLevel,n.strategy,n.legacyHash);if(e!==qe)throw Error(jt[e]);if(n.header)Ae.deflateSetHeader(this.strm,n.header);if(n.dictionary){let i;if(typeof n.dictionary==="string")i=Ue.string2buf(n.dictionary);else if(os.call(n.dictionary)==="[object ArrayBuffer]")i=new Uint8Array(n.dictionary);else i=n.dictionary;if(e=Ae.deflateSetDictionary(this.strm,i),e!==qe)throw Error(jt[e]);this._dict_set=!0}}Be.prototype.push=function(t,n){let e=this.strm,i=this.options.chunkSize,r,s;if(this.ended)return!1;if(n===~~n)s=n;else s=n===!0?Za:Pa;if(typeof t==="string")e.input=Ue.string2buf(t);else if(os.call(t)==="[object ArrayBuffer]")e.input=new Uint8Array(t);else e.input=t;e.next_in=0,e.avail_in=e.input.length;for(;;){if(e.avail_out===0)e.output=new Uint8Array(i),e.next_out=0,e.avail_out=i;if((s===ja||s===Ha)&&e.avail_out<=6){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(r=Ae.deflate(e,s),r===Xa){if(e.next_out>0)this.onData(e.output.subarray(0,e.next_out));return r=Ae.deflateEnd(this.strm),this.onEnd(r),this.ended=!0,r===qe}if(e.avail_out===0){this.onData(e.output);continue}if(s>0&&e.next_out>0){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(e.avail_in===0)break}return!0};Be.prototype.onData=function(t){this.chunks.push(t)};Be.prototype.onEnd=function(t){if(t===qe)this.result=en.flattenChunks(this.chunks);this.chunks=[],this.err=t,this.msg=this.strm.msg};function hi(t,n){let e=new Be(n);if(e.push(t,!0),e.err)throw e.msg||jt[e.err];return e.result}function Ya(t,n){return n=n||{},n.raw=!0,hi(t,n)}function Ja(t,n){return n=n||{},n.gzip=!0,hi(t,n)}var qa=Be,Qa=hi,tl=Ya,el=Ja,nl=le,il={Deflate:qa,deflate:Qa,deflateRaw:tl,gzip:el,constants:nl},We=16209,rl=16191,sl=function(n,e){let i,r,s,l,a,c,o,h,d,u,f,p,y,m,g,k,x,_,b,S,w,O,A,v,E=n.state;i=n.next_in,A=n.input,r=i+(n.avail_in-5),s=n.next_out,v=n.output,l=s-(e-n.avail_out),a=s+(n.avail_out-257),c=E.dmax,o=E.wsize,h=E.whave,d=E.wnext,u=E.window,f=E.hold,p=E.bits,y=E.lencode,m=E.distcode,g=(1<<E.lenbits)-1,k=(1<<E.distbits)-1;t:do{if(p<15)f+=A[i++]<<p,p+=8,f+=A[i++]<<p,p+=8;x=y[f&g];e:for(;;){if(_=x>>>24,f>>>=_,p-=_,_=x>>>16&255,_===0)v[s++]=x&65535;else if(_&16){if(b=x&65535,_&=15,_){if(p<_)f+=A[i++]<<p,p+=8;b+=f&(1<<_)-1,f>>>=_,p-=_}if(p<15)f+=A[i++]<<p,p+=8,f+=A[i++]<<p,p+=8;x=m[f&k];n:for(;;){if(_=x>>>24,f>>>=_,p-=_,_=x>>>16&255,_&16){if(S=x&65535,_&=15,p<_){if(f+=A[i++]<<p,p+=8,p<_)f+=A[i++]<<p,p+=8}if(S+=f&(1<<_)-1,S>c){n.msg="invalid distance too far back",E.mode=We;break t}if(f>>>=_,p-=_,_=s-l,S>_){if(_=S-_,_>h){if(E.sane){n.msg="invalid distance too far back",E.mode=We;break t}}if(w=0,O=u,d===0){if(w+=o-_,_<b){b-=_;do v[s++]=u[w++];while(--_);w=s-S,O=v}}else if(d<_){if(w+=o+d-_,_-=d,_<b){b-=_;do v[s++]=u[w++];while(--_);if(w=0,d<b){_=d,b-=_;do v[s++]=u[w++];while(--_);w=s-S,O=v}}}else if(w+=d-_,_<b){b-=_;do v[s++]=u[w++];while(--_);w=s-S,O=v}while(b>2)v[s++]=O[w++],v[s++]=O[w++],v[s++]=O[w++],b-=3;if(b){if(v[s++]=O[w++],b>1)v[s++]=O[w++]}}else{w=s-S;do v[s++]=v[w++],v[s++]=v[w++],v[s++]=v[w++],b-=3;while(b>2);if(b){if(v[s++]=v[w++],b>1)v[s++]=v[w++]}}}else if((_&64)===0){x=m[(x&65535)+(f&(1<<_)-1)];continue n}else{n.msg="invalid distance code",E.mode=We;break t}break}}else if((_&64)===0){x=y[(x&65535)+(f&(1<<_)-1)];continue e}else if(_&32){E.mode=rl;break t}else{n.msg="invalid literal/length code",E.mode=We;break t}break}}while(i<r&&s<a);b=p>>3,i-=b,p-=b<<3,f&=(1<<p)-1,n.next_in=i,n.next_out=s,n.avail_in=i<r?5+(r-i):5-(i-r),n.avail_out=s<a?257+(a-s):257-(s-a),E.hold=f,E.bits=p;return},ne=15,or=852,ar=592,lr=0,$n=1,hr=2,ol=new Uint16Array([3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0]),al=new Uint8Array([16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,199,75]),ll=new Uint16Array([1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0]),hl=new Uint8Array([16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64]),cl=(t,n,e,i,r,s,l,a)=>{let c=a.bits,o=0,h=0,d=0,u=0,f=0,p=0,y=0,m=0,g=0,k=0,x,_,b,S,w,O=null,A,v=new Uint16Array(ne+1),E=new Uint16Array(ne+1),P=null,st,et,pt;for(o=0;o<=ne;o++)v[o]=0;for(h=0;h<i;h++)v[n[e+h]]++;f=c;for(u=ne;u>=1;u--)if(v[u]!==0)break;if(f>u)f=u;if(u===0)return r[s++]=20971520,r[s++]=20971520,a.bits=1,0;for(d=1;d<u;d++)if(v[d]!==0)break;if(f<d)f=d;m=1;for(o=1;o<=ne;o++)if(m<<=1,m-=v[o],m<0)return-1;if(m>0&&(t===lr||u!==1))return-1;E[1]=0;for(o=1;o<ne;o++)E[o+1]=E[o]+v[o];for(h=0;h<i;h++)if(n[e+h]!==0)l[E[n[e+h]]++]=h;if(t===lr)O=P=l,A=20;else if(t===$n)O=ol,P=al,A=257;else O=ll,P=hl,A=0;if(k=0,h=0,o=d,w=s,p=f,y=0,b=-1,g=1<<f,S=g-1,t===$n&&g>or||t===hr&&g>ar)return 1;for(;;){if(st=o-y,l[h]+1<A)et=0,pt=l[h];else if(l[h]>=A)et=P[l[h]-A],pt=O[l[h]-A];else et=96,pt=0;x=1<<o-y,_=1<<p,d=_;do _-=x,r[w+(k>>y)+_]=st<<24|et<<16|pt|0;while(_!==0);x=1<<o-1;while(k&x)x>>=1;if(x!==0)k&=x-1,k+=x;else k=0;if(h++,--v[o]===0){if(o===u)break;o=n[e+l[h]]}if(o>f&&(k&S)!==b){if(y===0)y=f;w+=d,p=o-y,m=1<<p;while(p+y<u){if(m-=v[p+y],m<=0)break;p++,m<<=1}if(g+=1<<p,t===$n&&g>or||t===hr&&g>ar)return 1;b=k&S,r[b]=f<<24|p<<16|w-s|0}}if(k!==0)r[w+k]=o-y<<24|4194304|0;return a.bits=f,0},Se=cl,fl=0,as=1,ls=2,{Z_FINISH:cr,Z_BLOCK:ul,Z_TREES:Ke,Z_OK:Xt,Z_STREAM_END:dl,Z_NEED_DICT:pl,Z_STREAM_ERROR:Q,Z_DATA_ERROR:hs,Z_MEM_ERROR:cs,Z_BUF_ERROR:_l,Z_DEFLATED:fr}=le,nn=16180,ur=16181,dr=16182,pr=16183,_r=16184,gr=16185,mr=16186,xr=16187,wr=16188,yr=16189,Qe=16190,yt=16191,Pn=16192,br=16193,jn=16194,kr=16195,vr=16196,Er=16197,Ar=16198,Ge=16199,Ve=16200,Sr=16201,Or=16202,Tr=16203,Rr=16204,Nr=16205,Hn=16206,Ir=16207,Cr=16208,C=16209,fs=16210,us=16211,gl=852,ml=592,xl=15,wl=xl,Ur=(t)=>(t>>>24&255)+(t>>>8&65280)+((t&65280)<<8)+((t&255)<<24);function yl(){this.strm=null,this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new Uint16Array(320),this.work=new Uint16Array(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}var Wt=(t)=>{if(!t)return 1;let n=t.state;if(!n||n.strm!==t||n.mode<nn||n.mode>us)return 1;return 0},ds=(t)=>{if(Wt(t))return Q;let n=t.state;if(t.total_in=t.total_out=n.total=0,t.msg="",n.wrap)t.adler=n.wrap&1;return n.mode=nn,n.last=0,n.havedict=0,n.flags=-1,n.dmax=32768,n.head=null,n.hold=0,n.bits=0,n.lencode=n.lendyn=new Int32Array(gl),n.distcode=n.distdyn=new Int32Array(ml),n.sane=1,n.back=-1,Xt},ps=(t)=>{if(Wt(t))return Q;let n=t.state;return n.wsize=0,n.whave=0,n.wnext=0,ds(t)},_s=(t,n)=>{let e;if(Wt(t))return Q;let i=t.state;if(n<0)e=0,n=-n;else if(e=(n>>4)+5,n<48)n&=15;if(n&&(n<8||n>15))return Q;if(i.window!==null&&i.wbits!==n)i.window=null;return i.wrap=e,i.wbits=n,ps(t)},gs=(t,n)=>{if(!t)return Q;let e=new yl;t.state=e,e.strm=t,e.window=null,e.mode=nn;let i=_s(t,n);if(i!==Xt)t.state=null;return i},bl=(t)=>gs(t,wl),Lr=!0,Zn,Xn,kl=(t)=>{if(Lr){Zn=new Int32Array(512),Xn=new Int32Array(32);let n=0;while(n<144)t.lens[n++]=8;while(n<256)t.lens[n++]=9;while(n<280)t.lens[n++]=7;while(n<288)t.lens[n++]=8;Se(as,t.lens,0,288,Zn,0,t.work,{bits:9}),n=0;while(n<32)t.lens[n++]=5;Se(ls,t.lens,0,32,Xn,0,t.work,{bits:5}),Lr=!1}t.lencode=Zn,t.lenbits=9,t.distcode=Xn,t.distbits=5},ms=(t,n,e,i)=>{let r,s=t.state;if(s.window===null)s.window=new Uint8Array(1<<s.wbits);if(s.wsize===0)s.wsize=1<<s.wbits,s.wnext=0,s.whave=0;if(i>=s.wsize)s.window.set(n.subarray(e-s.wsize,e),0),s.wnext=0,s.whave=s.wsize;else{if(r=s.wsize-s.wnext,r>i)r=i;if(s.window.set(n.subarray(e-i,e-i+r),s.wnext),i-=r,i)s.window.set(n.subarray(e-i,e),0),s.wnext=i,s.whave=s.wsize;else{if(s.wnext+=r,s.wnext===s.wsize)s.wnext=0;if(s.whave<s.wsize)s.whave+=r}}return 0},vl=(t,n)=>{let e,i,r,s,l,a,c,o,h,d,u,f,p,y,m=0,g,k,x,_,b,S,w,O,A=new Uint8Array(4),v,E,P=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]);if(Wt(t)||!t.output||!t.input&&t.avail_in!==0)return Q;if(e=t.state,e.mode===yt)e.mode=Pn;l=t.next_out,r=t.output,c=t.avail_out,s=t.next_in,i=t.input,a=t.avail_in,o=e.hold,h=e.bits,d=a,u=c,O=Xt;t:for(;;)switch(e.mode){case nn:if(e.wrap===0){e.mode=Pn;break}while(h<16){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}if(e.wrap&2&&o===35615){if(e.wbits===0)e.wbits=15;e.check=0,A[0]=o&255,A[1]=o>>>8&255,e.check=M(e.check,A,2,0),o=0,h=0,e.mode=ur;break}if(e.head)e.head.done=!1;if(!(e.wrap&1)||(((o&255)<<8)+(o>>8))%31){t.msg="incorrect header check",e.mode=C;break}if((o&15)!==fr){t.msg="unknown compression method",e.mode=C;break}if(o>>>=4,h-=4,w=(o&15)+8,e.wbits===0)e.wbits=w;if(w>15||w>e.wbits){t.msg="invalid window size",e.mode=C;break}e.dmax=1<<e.wbits,e.flags=0,t.adler=e.check=1,e.mode=o&512?yr:yt,o=0,h=0;break;case ur:while(h<16){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}if(e.flags=o,(e.flags&255)!==fr){t.msg="unknown compression method",e.mode=C;break}if(e.flags&57344){t.msg="unknown header flags set",e.mode=C;break}if(e.head)e.head.text=o>>8&1;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,e.check=M(e.check,A,2,0);o=0,h=0,e.mode=dr;case dr:while(h<32){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}if(e.head)e.head.time=o;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,A[2]=o>>>16&255,A[3]=o>>>24&255,e.check=M(e.check,A,4,0);o=0,h=0,e.mode=pr;case pr:while(h<16){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}if(e.head)e.head.xflags=o&255,e.head.os=o>>8;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,e.check=M(e.check,A,2,0);o=0,h=0,e.mode=_r;case _r:if(e.flags&1024){while(h<16){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}if(e.length=o,e.head)e.head.extra_len=o;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,e.check=M(e.check,A,2,0);o=0,h=0}else if(e.head)e.head.extra=null;e.mode=gr;case gr:if(e.flags&1024){if(f=e.length,f>a)f=a;if(f){if(e.head){if(w=e.head.extra_len-e.length,!e.head.extra)e.head.extra=new Uint8Array(e.head.extra_len);e.head.extra.set(i.subarray(s,s+f),w)}if(e.flags&512&&e.wrap&4)e.check=M(e.check,i,f,s);a-=f,s+=f,e.length-=f}if(e.length)break t}e.length=0,e.mode=mr;case mr:if(e.flags&2048){if(a===0)break t;f=0;do if(w=i[s+f++],e.head&&w&&e.length<65536)e.head.name+=String.fromCharCode(w);while(w&&f<a);if(e.flags&512&&e.wrap&4)e.check=M(e.check,i,f,s);if(a-=f,s+=f,w)break t}else if(e.head)e.head.name=null;e.length=0,e.mode=xr;case xr:if(e.flags&4096){if(a===0)break t;f=0;do if(w=i[s+f++],e.head&&w&&e.length<65536)e.head.comment+=String.fromCharCode(w);while(w&&f<a);if(e.flags&512&&e.wrap&4)e.check=M(e.check,i,f,s);if(a-=f,s+=f,w)break t}else if(e.head)e.head.comment=null;e.mode=wr;case wr:if(e.flags&512){while(h<16){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}if(e.wrap&4&&o!==(e.check&65535)){t.msg="header crc mismatch",e.mode=C;break}o=0,h=0}if(e.head)e.head.hcrc=e.flags>>9&1,e.head.done=!0;t.adler=e.check=0,e.mode=yt;break;case yr:while(h<32){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}t.adler=e.check=Ur(o),o=0,h=0,e.mode=Qe;case Qe:if(e.havedict===0)return t.next_out=l,t.avail_out=c,t.next_in=s,t.avail_in=a,e.hold=o,e.bits=h,pl;t.adler=e.check=1,e.mode=yt;case yt:if(n===ul||n===Ke)break t;case Pn:if(e.last){o>>>=h&7,h-=h&7,e.mode=Hn;break}while(h<3){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}switch(e.last=o&1,o>>>=1,h-=1,o&3){case 0:e.mode=br;break;case 1:if(kl(e),e.mode=Ge,n===Ke){o>>>=2,h-=2;break t}break;case 2:e.mode=vr;break;case 3:t.msg="invalid block type",e.mode=C}o>>>=2,h-=2;break;case br:o>>>=h&7,h-=h&7;while(h<32){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}if((o&65535)!==(o>>>16^65535)){t.msg="invalid stored block lengths",e.mode=C;break}if(e.length=o&65535,o=0,h=0,e.mode=jn,n===Ke)break t;case jn:e.mode=kr;case kr:if(f=e.length,f){if(f>a)f=a;if(f>c)f=c;if(f===0)break t;r.set(i.subarray(s,s+f),l),a-=f,s+=f,c-=f,l+=f,e.length-=f;break}e.mode=yt;break;case vr:while(h<14){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}if(e.nlen=(o&31)+257,o>>>=5,h-=5,e.ndist=(o&31)+1,o>>>=5,h-=5,e.ncode=(o&15)+4,o>>>=4,h-=4,e.nlen>286||e.ndist>30){t.msg="too many length or distance symbols",e.mode=C;break}e.have=0,e.mode=Er;case Er:while(e.have<e.ncode){while(h<3){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}e.lens[P[e.have++]]=o&7,o>>>=3,h-=3}while(e.have<19)e.lens[P[e.have++]]=0;if(e.lencode=e.lendyn,e.lenbits=7,v={bits:e.lenbits},O=Se(fl,e.lens,0,19,e.lencode,0,e.work,v),e.lenbits=v.bits,O){t.msg="invalid code lengths set",e.mode=C;break}e.have=0,e.mode=Ar;case Ar:while(e.have<e.nlen+e.ndist){for(;;){if(m=e.lencode[o&(1<<e.lenbits)-1],g=m>>>24,k=m>>>16&255,x=m&65535,g<=h)break;if(a===0)break t;a--,o+=i[s++]<<h,h+=8}if(x<16)o>>>=g,h-=g,e.lens[e.have++]=x;else{if(x===16){E=g+2;while(h<E){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}if(o>>>=g,h-=g,e.have===0){t.msg="invalid bit length repeat",e.mode=C;break}w=e.lens[e.have-1],f=3+(o&3),o>>>=2,h-=2}else if(x===17){E=g+3;while(h<E){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}o>>>=g,h-=g,w=0,f=3+(o&7),o>>>=3,h-=3}else{E=g+7;while(h<E){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}o>>>=g,h-=g,w=0,f=11+(o&127),o>>>=7,h-=7}if(e.have+f>e.nlen+e.ndist){t.msg="invalid bit length repeat",e.mode=C;break}while(f--)e.lens[e.have++]=w}}if(e.mode===C)break;if(e.lens[256]===0){t.msg="invalid code -- missing end-of-block",e.mode=C;break}if(e.lenbits=9,v={bits:e.lenbits},O=Se(as,e.lens,0,e.nlen,e.lencode,0,e.work,v),e.lenbits=v.bits,O){t.msg="invalid literal/lengths set",e.mode=C;break}if(e.distbits=6,e.distcode=e.distdyn,v={bits:e.distbits},O=Se(ls,e.lens,e.nlen,e.ndist,e.distcode,0,e.work,v),e.distbits=v.bits,O){t.msg="invalid distances set",e.mode=C;break}if(e.mode=Ge,n===Ke)break t;case Ge:e.mode=Ve;case Ve:if(a>=6&&c>=258){if(t.next_out=l,t.avail_out=c,t.next_in=s,t.avail_in=a,e.hold=o,e.bits=h,sl(t,u),l=t.next_out,r=t.output,c=t.avail_out,s=t.next_in,i=t.input,a=t.avail_in,o=e.hold,h=e.bits,e.mode===yt)e.back=-1;break}e.back=0;for(;;){if(m=e.lencode[o&(1<<e.lenbits)-1],g=m>>>24,k=m>>>16&255,x=m&65535,g<=h)break;if(a===0)break t;a--,o+=i[s++]<<h,h+=8}if(k&&(k&240)===0){_=g,b=k,S=x;for(;;){if(m=e.lencode[S+((o&(1<<_+b)-1)>>_)],g=m>>>24,k=m>>>16&255,x=m&65535,_+g<=h)break;if(a===0)break t;a--,o+=i[s++]<<h,h+=8}o>>>=_,h-=_,e.back+=_}if(o>>>=g,h-=g,e.back+=g,e.length=x,k===0){e.mode=Nr;break}if(k&32){e.back=-1,e.mode=yt;break}if(k&64){t.msg="invalid literal/length code",e.mode=C;break}e.extra=k&15,e.mode=Sr;case Sr:if(e.extra){E=e.extra;while(h<E){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}e.length+=o&(1<<e.extra)-1,o>>>=e.extra,h-=e.extra,e.back+=e.extra}e.was=e.length,e.mode=Or;case Or:for(;;){if(m=e.distcode[o&(1<<e.distbits)-1],g=m>>>24,k=m>>>16&255,x=m&65535,g<=h)break;if(a===0)break t;a--,o+=i[s++]<<h,h+=8}if((k&240)===0){_=g,b=k,S=x;for(;;){if(m=e.distcode[S+((o&(1<<_+b)-1)>>_)],g=m>>>24,k=m>>>16&255,x=m&65535,_+g<=h)break;if(a===0)break t;a--,o+=i[s++]<<h,h+=8}o>>>=_,h-=_,e.back+=_}if(o>>>=g,h-=g,e.back+=g,k&64){t.msg="invalid distance code",e.mode=C;break}e.offset=x,e.extra=k&15,e.mode=Tr;case Tr:if(e.extra){E=e.extra;while(h<E){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}e.offset+=o&(1<<e.extra)-1,o>>>=e.extra,h-=e.extra,e.back+=e.extra}if(e.offset>e.dmax){t.msg="invalid distance too far back",e.mode=C;break}e.mode=Rr;case Rr:if(c===0)break t;if(f=u-c,e.offset>f){if(f=e.offset-f,f>e.whave){if(e.sane){t.msg="invalid distance too far back",e.mode=C;break}}if(f>e.wnext)f-=e.wnext,p=e.wsize-f;else p=e.wnext-f;if(f>e.length)f=e.length;y=e.window}else y=r,p=l-e.offset,f=e.length;if(f>c)f=c;c-=f,e.length-=f;do r[l++]=y[p++];while(--f);if(e.length===0)e.mode=Ve;break;case Nr:if(c===0)break t;r[l++]=e.length,c--,e.mode=Ve;break;case Hn:if(e.wrap){while(h<32){if(a===0)break t;a--,o|=i[s++]<<h,h+=8}if(u-=c,t.total_out+=u,e.total+=u,e.wrap&4&&u)t.adler=e.check=e.flags?M(e.check,r,u,l-u):Ie(e.check,r,u,l-u);if(u=c,e.wrap&4&&(e.flags?o:Ur(o))!==e.check){t.msg="incorrect data check",e.mode=C;break}o=0,h=0}e.mode=Ir;case Ir:if(e.wrap&&e.flags){while(h<32){if(a===0)break t;a--,o+=i[s++]<<h,h+=8}if(e.wrap&4&&o!==(e.total&4294967295)){t.msg="incorrect length check",e.mode=C;break}o=0,h=0}e.mode=Cr;case Cr:O=dl;break t;case C:O=hs;break t;case fs:return cs;case us:default:return Q}if(t.next_out=l,t.avail_out=c,t.next_in=s,t.avail_in=a,e.hold=o,e.bits=h,e.wsize||u!==t.avail_out&&e.mode<C&&(e.mode<Hn||n!==cr)){if(ms(t,t.output,t.next_out,u-t.avail_out));}if(d-=t.avail_in,u-=t.avail_out,t.total_in+=d,t.total_out+=u,e.total+=u,e.wrap&4&&u)t.adler=e.check=e.flags?M(e.check,r,u,t.next_out-u):Ie(e.check,r,u,t.next_out-u);if(t.data_type=e.bits+(e.last?64:0)+(e.mode===yt?128:0)+(e.mode===Ge||e.mode===jn?256:0),(d===0&&u===0||n===cr)&&O===Xt)O=_l;return O},El=(t)=>{if(Wt(t))return Q;let n=t.state;if(n.window)n.window=null;return t.state=null,Xt},Al=(t,n)=>{if(Wt(t))return Q;let e=t.state;if((e.wrap&2)===0)return Q;return e.head=n,n.done=!1,Xt},Sl=(t,n)=>{let e=n.length,i,r,s;if(Wt(t))return Q;if(i=t.state,i.wrap!==0&&i.mode!==Qe)return Q;if(i.mode===Qe){if(r=1,r=Ie(r,n,e,0),r!==i.check)return hs}if(s=ms(t,n,e,e),s)return i.mode=fs,cs;return i.havedict=1,Xt},Ol=ps,Tl=_s,Rl=ds,Nl=bl,Il=gs,Cl=vl,Ul=El,Ll=Al,Ml=Sl,Bl="pako inflate (from Nodeca project)",ht={inflateReset:Ol,inflateReset2:Tl,inflateResetKeep:Rl,inflateInit:Nl,inflateInit2:Il,inflate:Cl,inflateEnd:Ul,inflateGetHeader:Ll,inflateSetDictionary:Ml,inflateInfo:Bl};function Dl(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}var zl=Dl,xs=Object.prototype.toString,{Z_NO_FLUSH:Fl,Z_FINISH:Mr,Z_OK:re,Z_STREAM_END:Wn,Z_NEED_DICT:Kn,Z_STREAM_ERROR:$l,Z_DATA_ERROR:Br,Z_MEM_ERROR:Pl,Z_BUF_ERROR:Dr}=le,jl={chunkSize:65536,windowBits:15,to:""};function De(t){this.options=en.assign({},jl,t||{});let n=this.options;if(n.raw&&n.windowBits>=0&&n.windowBits<16){if(n.windowBits=-n.windowBits,n.windowBits===0)n.windowBits=-15}if(n.windowBits>=0&&n.windowBits<16&&!(t&&t.windowBits))n.windowBits+=32;if(n.windowBits>15&&n.windowBits<48){if((n.windowBits&15)===0)n.windowBits|=15}this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new ss,this.strm.avail_out=0;let e=ht.inflateInit2(this.strm,n.windowBits);if(e!==re)throw Error(jt[e]);if(this.header=new zl,ht.inflateGetHeader(this.strm,this.header),n.dictionary){if(typeof n.dictionary==="string")n.dictionary=Ue.string2buf(n.dictionary);else if(xs.call(n.dictionary)==="[object ArrayBuffer]")n.dictionary=new Uint8Array(n.dictionary);if(n.raw){if(e=ht.inflateSetDictionary(this.strm,n.dictionary),e!==re)throw Error(jt[e])}}}De.prototype.push=function(t,n){let e=this.strm,i=this.options.chunkSize,r=this.options.dictionary,s,l,a;if(this.ended)return!1;if(n===~~n)l=n;else l=n===!0?Mr:Fl;if(xs.call(t)==="[object ArrayBuffer]")e.input=new Uint8Array(t);else e.input=t;e.next_in=0,e.avail_in=e.input.length;for(;;){if(e.avail_out===0)e.output=new Uint8Array(i),e.next_out=0,e.avail_out=i;if(s=ht.inflate(e,l),s===Kn&&r){if(s=ht.inflateSetDictionary(e,r),s===re)s=ht.inflate(e,l);else if(s===Br)s=Kn}while(e.avail_in>0&&s===Wn&&e.state.wrap&2&&e.state.flags!==0&&e.input[e.next_in]!==0)ht.inflateReset(e),s=ht.inflate(e,l);switch(s){case $l:case Br:case Kn:case Pl:return this.onEnd(s),this.ended=!0,!1}if(a=e.avail_out,e.next_out){if(e.avail_out===0||s===Wn||l>0)if(this.options.to==="string"){let c=Ue.utf8border(e.output,e.next_out),o=e.next_out-c,h=Ue.buf2string(e.output,c);if(e.next_out=o,e.avail_out=i-o,o)e.output.set(e.output.subarray(c,c+o),0);this.onData(h)}else this.onData(e.output.length===e.next_out?e.output:e.output.subarray(0,e.next_out)),e.avail_out=0,e.next_out=0}if((s===re||s===Dr)&&a===0)continue;if(s===Wn)return s=ht.inflateEnd(this.strm),this.onEnd(s),this.ended=!0,!0;if(e.avail_in===0){if(l===Mr)return s=ht.inflateEnd(this.strm),this.onEnd(s===re?Dr:s),this.ended=!0,!1;break}}return!0};De.prototype.onData=function(t){this.chunks.push(t)};De.prototype.onEnd=function(t){if(t===re)if(this.options.to==="string")this.result=this.chunks.join("");else this.result=en.flattenChunks(this.chunks);this.chunks=[],this.err=t,this.msg=this.strm.msg};function ci(t,n){let e=new De(n);if(e.push(t,!0),e.err)throw e.msg||jt[e.err];return e.result}function Hl(t,n){return n=n||{},n.raw=!0,ci(t,n)}var Zl=De,Xl=ci,Wl=Hl,Kl=ci,Gl=le,Vl={Inflate:Zl,inflate:Xl,inflateRaw:Wl,ungzip:Kl,constants:Gl},{Deflate:ic,deflate:Yl,deflateRaw:rc,gzip:sc}=il,{Inflate:Jl,inflate:ql,inflateRaw:oc,ungzip:ac}=Vl;var ws=Yl;var fi=Jl,ys=ql;var ks=[];for(let t=0;t<256;t++){let n=t;for(let e=0;e<8;e++)if(n&1)n=3988292384^n>>>1;else n=n>>>1;ks[t]=n}var bs=4294967295;function Ql(t,n,e){let i=t;for(let r=0;r<e;r++)i=ks[(i^n[r])&255]^i>>>8;return i}function vs(t,n){return(Ql(bs,t,n)^bs)>>>0}function ui(t,n,e){let i=t.readUint32(),r=vs(new Uint8Array(t.buffer,t.byteOffset+t.offset-n-4,n),n);if(r!==i)throw Error(`CRC mismatch for chunk ${e}. Expected ${i}, found ${r}`)}function St(t,n){t.writeUint32(vs(new Uint8Array(t.buffer,t.byteOffset+t.offset-n,n),n))}function rn(t,n,e){for(let i=0;i<e;i++)n[i]=t[i]}function sn(t,n,e,i){let r=0;for(;r<i;r++)n[r]=t[r];for(;r<e;r++)n[r]=t[r]+n[r-i]&255}function on(t,n,e,i){let r=0;if(e.length===0)for(;r<i;r++)n[r]=t[r];else for(;r<i;r++)n[r]=t[r]+e[r]&255}function an(t,n,e,i,r){let s=0;if(e.length===0){for(;s<r;s++)n[s]=t[s];for(;s<i;s++)n[s]=t[s]+(n[s-r]>>1)&255}else{for(;s<r;s++)n[s]=t[s]+(e[s]>>1)&255;for(;s<i;s++)n[s]=t[s]+(n[s-r]+e[s]>>1)&255}}function ln(t,n,e,i,r){let s=0;if(e.length===0){for(;s<r;s++)n[s]=t[s];for(;s<i;s++)n[s]=t[s]+n[s-r]&255}else{for(;s<r;s++)n[s]=t[s]+e[s]&255;for(;s<i;s++)n[s]=t[s]+th(n[s-r],e[s],e[s-r])&255}}function th(t,n,e){let i=t+n-e,r=Math.abs(i-t),s=Math.abs(i-n),l=Math.abs(i-e);if(r<=s&&r<=l)return t;else if(s<=l)return n;else return e}function Es(t,n,e,i,r,s){switch(t){case 0:rn(n,e,r);break;case 1:sn(n,e,r,s);break;case 2:on(n,e,i,r);break;case 3:an(n,e,i,r,s);break;case 4:ln(n,e,i,r,s);break;default:throw Error(`Unsupported filter: ${t}`)}}var eh=new Uint16Array([255]),nh=new Uint8Array(eh.buffer),ih=nh[0]===255;function As(t){let{data:n,width:e,height:i,channels:r,depth:s}=t,l=[{x:0,y:0,xStep:8,yStep:8},{x:4,y:0,xStep:8,yStep:8},{x:0,y:4,xStep:4,yStep:8},{x:2,y:0,xStep:4,yStep:4},{x:0,y:2,xStep:2,yStep:4},{x:1,y:0,xStep:2,yStep:2},{x:0,y:1,xStep:1,yStep:2}],a=Math.ceil(s/8)*r,c=new Uint8Array(i*e*a),o=0;for(let h=0;h<7;h++){let d=l[h],u=Math.ceil((e-d.x)/d.xStep),f=Math.ceil((i-d.y)/d.yStep);if(u<=0||f<=0)continue;let p=u*a,y=new Uint8Array(p);for(let m=0;m<f;m++){let g=n[o++],k=n.subarray(o,o+p);o+=p;let x=new Uint8Array(p);Es(g,k,x,y,p,a),y.set(x);for(let _=0;_<u;_++){let b=d.x+_*d.xStep,S=d.y+m*d.yStep;if(b>=e||S>=i)continue;for(let w=0;w<a;w++)c[(S*e+b)*a+w]=x[_*a+w]}}}if(s===16){let h=new Uint16Array(c.buffer);if(ih)for(let d=0;d<h.length;d++)h[d]=rh(h[d]);return h}else return c}function rh(t){return(t&255)<<8|t>>8&255}var sh=new Uint16Array([255]),oh=new Uint8Array(sh.buffer),ah=oh[0]===255,lh=new Uint8Array(0);function di(t){let{data:n,width:e,height:i,channels:r,depth:s}=t,l=Math.ceil(s/8)*r,a=Math.ceil(s/8*r*e),c=new Uint8Array(i*a),o=lh,h=0,d,u;for(let f=0;f<i;f++){switch(d=n.subarray(h+1,h+1+a),u=c.subarray(f*a,(f+1)*a),n[h]){case 0:rn(d,u,a);break;case 1:sn(d,u,a,l);break;case 2:on(d,u,o,a);break;case 3:an(d,u,o,a,l);break;case 4:ln(d,u,o,a,l);break;default:throw Error(`Unsupported filter: ${n[h]}`)}o=u,h+=a+1}if(s===16){let f=new Uint16Array(c.buffer);if(ah)for(let p=0;p<f.length;p++)f[p]=hh(f[p]);return f}else return c}function hh(t){return(t&255)<<8|t>>8&255}var ze=Uint8Array.of(137,80,78,71,13,10,26,10);function Ss(t){t.writeBytes(ze)}function pi(t){if(!Os(t.readBytes(ze.length)))throw Error("wrong PNG signature")}function Os(t){if(t.length<ze.length)return!1;for(let n=0;n<ze.length;n++)if(t[n]!==ze[n])return!1;return!0}var _i="tEXt",Ts=0,Rs=new TextDecoder("latin1");function Ns(t){if(Is(t),t.length===0||t.length>79)throw Error("keyword length must be between 1 and 79")}var ch=/^[\u0000-\u00FF]*$/;function Is(t){if(!ch.test(t))throw Error("invalid latin1 text")}function Cs(t,n,e){let i=gi(n);t[i]=fh(n,e-i.length-1)}function Us(t,n,e){Ns(n),Is(e);let i=n.length+1+e.length;t.writeUint32(i),t.writeChars(_i),t.writeChars(n),t.writeByte(Ts),t.writeChars(e),St(t,i+4)}function gi(t){t.mark();while(t.readByte()!==Ts);let n=t.offset;t.reset();let e=Rs.decode(t.readBytes(n-t.offset-1));return t.skip(1),Ns(e),e}function fh(t,n){return Rs.decode(t.readBytes(n))}var U={UNKNOWN:-1,GREYSCALE:0,TRUECOLOUR:2,INDEXED_COLOUR:3,GREYSCALE_ALPHA:4,TRUECOLOUR_ALPHA:6},fe={UNKNOWN:-1,DEFLATE:0},Fe={UNKNOWN:-1,ADAPTIVE:0},dt={UNKNOWN:-1,NO_INTERLACE:0,ADAM7:1},$e={NONE:0,BACKGROUND:1,PREVIOUS:2},hn={SOURCE:0,OVER:1};class cn extends zt{_checkCrc;_inflator;_png;_apng;_end;_hasPalette;_palette;_hasTransparency;_transparency;_compressionMethod;_filterMethod;_interlaceMethod;_colorType;_isAnimated;_numberOfFrames;_numberOfPlays;_frames;_writingDataChunks;constructor(t,n={}){super(t);let{checkCrc:e=!1}=n;this._checkCrc=e,this._inflator=new fi,this._png={width:-1,height:-1,channels:-1,data:new Uint8Array(0),depth:1,text:{}},this._apng={width:-1,height:-1,channels:-1,depth:1,numberOfFrames:1,numberOfPlays:0,text:{},frames:[]},this._end=!1,this._hasPalette=!1,this._palette=[],this._hasTransparency=!1,this._transparency=new Uint16Array(0),this._compressionMethod=fe.UNKNOWN,this._filterMethod=Fe.UNKNOWN,this._interlaceMethod=dt.UNKNOWN,this._colorType=U.UNKNOWN,this._isAnimated=!1,this._numberOfFrames=1,this._numberOfPlays=0,this._frames=[],this._writingDataChunks=!1,this.setBigEndian()}decode(){pi(this);while(!this._end){let t=this.readUint32(),n=this.readChars(4);this.decodeChunk(t,n)}return this.decodeImage(),this._png}decodeApng(){pi(this);while(!this._end){let t=this.readUint32(),n=this.readChars(4);this.decodeApngChunk(t,n)}return this.decodeApngImage(),this._apng}decodeChunk(t,n){let e=this.offset;switch(n){case"IHDR":this.decodeIHDR();break;case"PLTE":this.decodePLTE(t);break;case"IDAT":this.decodeIDAT(t);break;case"IEND":this._end=!0;break;case"tRNS":this.decodetRNS(t);break;case"iCCP":this.decodeiCCP(t);break;case _i:Cs(this._png.text,this,t);break;case"pHYs":this.decodepHYs();break;default:this.skip(t);break}if(this.offset-e!==t)throw Error(`Length mismatch while decoding chunk ${n}`);if(this._checkCrc)ui(this,t+4,n);else this.skip(4)}decodeApngChunk(t,n){let e=this.offset;if(n!=="fdAT"&&n!=="IDAT"&&this._writingDataChunks)this.pushDataToFrame();switch(n){case"acTL":this.decodeACTL();break;case"fcTL":this.decodeFCTL();break;case"fdAT":this.decodeFDAT(t);break;default:this.decodeChunk(t,n),this.offset=e+t;break}if(this.offset-e!==t)throw Error(`Length mismatch while decoding chunk ${n}`);if(this._checkCrc)ui(this,t+4,n);else this.skip(4)}decodeIHDR(){let t=this._png;t.width=this.readUint32(),t.height=this.readUint32(),t.depth=uh(this.readUint8());let n=this.readUint8();this._colorType=n;let e;switch(n){case U.GREYSCALE:e=1;break;case U.TRUECOLOUR:e=3;break;case U.INDEXED_COLOUR:e=1;break;case U.GREYSCALE_ALPHA:e=2;break;case U.TRUECOLOUR_ALPHA:e=4;break;case U.UNKNOWN:default:throw Error(`Unknown color type: ${n}`)}if(this._png.channels=e,this._compressionMethod=this.readUint8(),this._compressionMethod!==fe.DEFLATE)throw Error(`Unsupported compression method: ${this._compressionMethod}`);this._filterMethod=this.readUint8(),this._interlaceMethod=this.readUint8()}decodeACTL(){this._numberOfFrames=this.readUint32(),this._numberOfPlays=this.readUint32(),this._isAnimated=!0}decodeFCTL(){let t={sequenceNumber:this.readUint32(),width:this.readUint32(),height:this.readUint32(),xOffset:this.readUint32(),yOffset:this.readUint32(),delayNumber:this.readUint16(),delayDenominator:this.readUint16(),disposeOp:this.readUint8(),blendOp:this.readUint8(),data:new Uint8Array(0)};this._frames.push(t)}decodePLTE(t){if(t%3!==0)throw RangeError(`PLTE field length must be a multiple of 3. Got ${t}`);let n=t/3;this._hasPalette=!0;let e=[];this._palette=e;for(let i=0;i<n;i++)e.push([this.readUint8(),this.readUint8(),this.readUint8()])}decodeIDAT(t){this._writingDataChunks=!0;let n=t,e=this.offset+this.byteOffset;if(this._inflator.push(new Uint8Array(this.buffer,e,n)),this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);this.skip(t)}decodeFDAT(t){this._writingDataChunks=!0;let n=t,e=this.offset+this.byteOffset;if(e+=4,n-=4,this._inflator.push(new Uint8Array(this.buffer,e,n)),this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);this.skip(t)}decodetRNS(t){switch(this._colorType){case U.GREYSCALE:case U.TRUECOLOUR:{if(t%2!==0)throw RangeError(`tRNS chunk length must be a multiple of 2. Got ${t}`);if(t/2>this._png.width*this._png.height)throw Error(`tRNS chunk contains more alpha values than there are pixels (${t/2} vs ${this._png.width*this._png.height})`);this._hasTransparency=!0,this._transparency=new Uint16Array(t/2);for(let n=0;n<t/2;n++)this._transparency[n]=this.readUint16();break}case U.INDEXED_COLOUR:{if(t>this._palette.length)throw Error(`tRNS chunk contains more alpha values than there are palette colors (${t} vs ${this._palette.length})`);let n=0;for(;n<t;n++){let e=this.readByte();this._palette[n].push(e)}for(;n<this._palette.length;n++)this._palette[n].push(255);break}case U.UNKNOWN:case U.GREYSCALE_ALPHA:case U.TRUECOLOUR_ALPHA:default:throw Error(`tRNS chunk is not supported for color type ${this._colorType}`)}}decodeiCCP(t){let n=gi(this),e=this.readUint8();if(e!==fe.DEFLATE)throw Error(`Unsupported iCCP compression method: ${e}`);let i=this.readBytes(t-n.length-2);this._png.iccEmbeddedProfile={name:n,profile:ys(i)}}decodepHYs(){let t=this.readUint32(),n=this.readUint32(),e=this.readByte();this._png.resolution={x:t,y:n,unit:e}}decodeApngImage(){this._apng.width=this._png.width,this._apng.height=this._png.height,this._apng.channels=this._png.channels,this._apng.depth=this._png.depth,this._apng.numberOfFrames=this._numberOfFrames,this._apng.numberOfPlays=this._numberOfPlays,this._apng.text=this._png.text,this._apng.resolution=this._png.resolution;for(let t=0;t<this._numberOfFrames;t++){let n={sequenceNumber:this._frames[t].sequenceNumber,delayNumber:this._frames[t].delayNumber,delayDenominator:this._frames[t].delayDenominator,data:this._apng.depth===8?new Uint8Array(this._apng.width*this._apng.height*this._apng.channels):new Uint16Array(this._apng.width*this._apng.height*this._apng.channels)},e=this._frames.at(t);if(e){if(e.data=di({data:e.data,width:e.width,height:e.height,channels:this._apng.channels,depth:this._apng.depth}),this._hasPalette)this._apng.palette=this._palette;if(this._hasTransparency)this._apng.transparency=this._transparency;if(t===0||e.xOffset===0&&e.yOffset===0&&e.width===this._png.width&&e.height===this._png.height)n.data=e.data;else{let i=this._apng.frames.at(t-1);this.disposeFrame(e,i,n),this.addFrameDataToCanvas(n,e)}this._apng.frames.push(n)}}return this._apng}disposeFrame(t,n,e){switch(t.disposeOp){case $e.NONE:break;case $e.BACKGROUND:for(let i=0;i<this._png.height;i++)for(let r=0;r<this._png.width;r++){let s=(i*t.width+r)*this._png.channels;for(let l=0;l<this._png.channels;l++)e.data[s+l]=0}break;case $e.PREVIOUS:e.data.set(n.data);break;default:throw Error("Unknown disposeOp")}}addFrameDataToCanvas(t,n){let e=1<<this._png.depth,i=(r,s)=>{let l=((r+n.yOffset)*this._png.width+n.xOffset+s)*this._png.channels,a=(r*n.width+s)*this._png.channels;return{index:l,frameIndex:a}};switch(n.blendOp){case hn.SOURCE:for(let r=0;r<n.height;r++)for(let s=0;s<n.width;s++){let{index:l,frameIndex:a}=i(r,s);for(let c=0;c<this._png.channels;c++)t.data[l+c]=n.data[a+c]}break;case hn.OVER:for(let r=0;r<n.height;r++)for(let s=0;s<n.width;s++){let{index:l,frameIndex:a}=i(r,s);for(let c=0;c<this._png.channels;c++){let o=n.data[a+this._png.channels-1]/e,h=c%(this._png.channels-1)===0?1:n.data[a+c],d=Math.floor(o*h+(1-o)*t.data[l+c]);t.data[l+c]+=d}}break;default:throw Error("Unknown blendOp")}}decodeImage(){if(this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);let t=this._isAnimated?(this._frames?.at(0)).data:this._inflator.result;if(this._filterMethod!==Fe.ADAPTIVE)throw Error(`Filter method ${this._filterMethod} not supported`);if(this._interlaceMethod===dt.NO_INTERLACE)this._png.data=di({data:t,width:this._png.width,height:this._png.height,channels:this._png.channels,depth:this._png.depth});else if(this._interlaceMethod===dt.ADAM7)this._png.data=As({data:t,width:this._png.width,height:this._png.height,channels:this._png.channels,depth:this._png.depth});else throw Error(`Interlace method ${this._interlaceMethod} not supported`);if(this._hasPalette)this._png.palette=this._palette;if(this._hasTransparency)this._png.transparency=this._transparency}pushDataToFrame(){let t=this._inflator.result,n=this._frames.at(-1);if(n)n.data=t;else this._frames.push({sequenceNumber:0,width:this._png.width,height:this._png.height,xOffset:0,yOffset:0,delayNumber:0,delayDenominator:0,disposeOp:$e.NONE,blendOp:hn.SOURCE,data:t});this._inflator=new fi,this._writingDataChunks=!1}}function uh(t){if(t!==1&&t!==2&&t!==4&&t!==8&&t!==16)throw Error(`invalid bit depth: ${t}`);return t}var dh={level:3};class fn extends zt{_png;_zlibOptions;_colorType;_interlaceMethod;constructor(t,n={}){super();this._colorType=U.UNKNOWN,this._zlibOptions={...dh,...n.zlib},this._png=this._checkData(t),this._interlaceMethod=(n.interlace==="Adam7"?dt.ADAM7:dt.NO_INTERLACE)??dt.NO_INTERLACE,this.setBigEndian()}encode(){if(Ss(this),this.encodeIHDR(),this._png.palette){if(this.encodePLTE(),this._png.palette[0].length===4)this.encodeTRNS()}if(this.encodeData(),this._png.text)for(let[t,n]of Object.entries(this._png.text))Us(this,t,n);return this.encodeIEND(),this.toArray()}encodeIHDR(){this.writeUint32(13),this.writeChars("IHDR"),this.writeUint32(this._png.width),this.writeUint32(this._png.height),this.writeByte(this._png.depth),this.writeByte(this._colorType),this.writeByte(fe.DEFLATE),this.writeByte(Fe.ADAPTIVE),this.writeByte(this._interlaceMethod),St(this,17)}encodeIEND(){this.writeUint32(0),this.writeChars("IEND"),St(this,4)}encodePLTE(){let t=this._png.palette?.length*3;this.writeUint32(t),this.writeChars("PLTE");for(let n of this._png.palette)this.writeByte(n[0]),this.writeByte(n[1]),this.writeByte(n[2]);St(this,4+t)}encodeTRNS(){let t=this._png.palette.filter((n)=>n.at(-1)!==255);this.writeUint32(t.length),this.writeChars("tRNS");for(let n of t)this.writeByte(n.at(-1));St(this,4+t.length)}encodeIDAT(t){this.writeUint32(t.length),this.writeChars("IDAT"),this.writeBytes(t),St(this,t.length+4)}encodeData(){let{width:t,height:n,channels:e,depth:i,data:r}=this._png,s=i<=8?Math.ceil(t*i/8)*e:Math.ceil(t*i/8*e/2),l=new zt().setBigEndian(),a=0;if(this._interlaceMethod===dt.NO_INTERLACE)for(let h=0;h<n;h++)if(l.writeByte(0),i===16)a=mh(r,l,s,a);else a=_h(r,l,s,a);else if(this._interlaceMethod===dt.ADAM7)a=gh(this._png,r,l,a);let c=l.toArray(),o=ws(c,this._zlibOptions);this.encodeIDAT(o)}_checkData(t){let{colorType:n,channels:e,depth:i}=ph(t,t.palette),r={width:Ls(t.width,"width"),height:Ls(t.height,"height"),channels:e,data:t.data,depth:i,text:t.text,palette:t.palette};this._colorType=n;let s=i<8?Math.ceil(r.width*i/8)*r.height*e:r.width*r.height*e;if(r.data.length!==s)throw RangeError(`wrong data size. Found ${r.data.length}, expected ${s}`);return r}}function Ls(t,n){if(Number.isInteger(t)&&t>0)return t;throw TypeError(`${n} must be a positive integer`)}function ph(t,n){let{channels:e=4,depth:i=8}=t;if(e!==4&&e!==3&&e!==2&&e!==1)throw RangeError(`unsupported number of channels: ${e}`);let r={channels:e,depth:i,colorType:U.UNKNOWN};switch(e){case 4:r.colorType=U.TRUECOLOUR_ALPHA;break;case 3:r.colorType=U.TRUECOLOUR;break;case 1:if(n)r.colorType=U.INDEXED_COLOUR;else r.colorType=U.GREYSCALE;break;case 2:r.colorType=U.GREYSCALE_ALPHA;break;default:throw Error("unsupported number of channels")}return r}function _h(t,n,e,i){for(let r=0;r<e;r++)n.writeByte(t[i++]);return i}function gh(t,n,e,i){let r=[{x:0,y:0,xStep:8,yStep:8},{x:4,y:0,xStep:8,yStep:8},{x:0,y:4,xStep:4,yStep:8},{x:2,y:0,xStep:4,yStep:4},{x:0,y:2,xStep:2,yStep:4},{x:1,y:0,xStep:2,yStep:2},{x:0,y:1,xStep:1,yStep:2}],{width:s,height:l,channels:a,depth:c}=t,o=0;if(c===16)o=a*c/8/2;else o=a*c/8;for(let h=0;h<7;h++){let d=r[h],u=Math.floor((s-d.x+d.xStep-1)/d.xStep),f=Math.floor((l-d.y+d.yStep-1)/d.yStep);if(u<=0||f<=0)continue;let p=u*o;for(let y=0;y<f;y++){let m=d.y+y*d.yStep,g=c<=8?new Uint8Array(p):new Uint16Array(p),k=0;for(let x=0;x<u;x++){let _=d.x+x*d.xStep;if(_<s&&m<l){let b=(m*s+_)*o;for(let S=0;S<o;S++)g[k++]=n[b+S]}}if(e.writeByte(0),c===8)e.writeBytes(g);else if(c===16)for(let x of g)e.writeByte(x>>8&255),e.writeByte(x&255)}}return i}function mh(t,n,e,i){for(let r=0;r<e;r++)n.writeUint16(t[i++]);return i}var Ms;(function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.METRE=1]="METRE"})(Ms||(Ms={}));function Bs(t,n){return new cn(t,n).decode()}function mi(t,n){return new fn(t,n).encode()}var $s=lo(zs(),1);function Fs(t,n){if(!t||!n)throw Error("that picture is empty");if(t*n>2000000)throw Error("that picture is "+t+" x "+n+", more than the 2 million pixels this plugin can hold at once; use a smaller one")}function Ps(t){if(t[0]===71){let o=new $s.GifReader(t),{width:h,height:d}=o;Fs(h,d);let u=new Uint8Array(h*d*4);return o.decodeAndBlitFrameRGBA(0,u),{width:h,height:d,data:u}}let n=new DataView(t.buffer,t.byteOffset,t.byteLength);Fs(n.getUint32(16),n.getUint32(20));let{width:e,height:i,channels:r,depth:s,data:l,palette:a}=Bs(t);if(r===4&&s===8)return{width:e,height:i,data:l};let c=new Uint8Array(e*i*4);for(let o=0;o<e*i;o++){let h=o*r;if(a){let u=s===8?l[o]:l[o*s>>3]>>8-s-o*s%8&(1<<s)-1,[f,p,y,m=255]=a[u];c.set([f,p,y,m],o*4);continue}let d=s===16?256:1;c[o*4]=l[h]/d,c[o*4+1]=l[h+(r>=3?1:0)]/d,c[o*4+2]=l[h+(r>=3?2:0)]/d,c[o*4+3]=r%2?255:l[h+r-1]/d}return{width:e,height:i,data:c}}var js={settings:[{key:"size",type:"integer",default:32},{key:"speed",type:"integer",default:10},{key:"fps",type:"integer",default:10},{key:"fur_color",type:"string",default:"#ffffff"},{key:"outline_color",type:"string",default:"#000000"},{key:"pet",type:"bool",default:!1}]};class wi{defaults=new Map;kinds=new Map;values=new Map;storage;pending=new Map;watch;load(t){for(let e of t.settings??[]){let i=e.options?.[0],r=e.type==="select"?i&&typeof i==="object"&&"value"in i?i.value:i:e.type==="bool"?!1:e.type==="list"?[]:["integer","number"].includes(e.type)?e.min??0:"";this.defaults.set(e.key,e.default??r??null),this.kinds.set(e.key,e.type)}let n=Mt("settings.on_change");if(n!=="unsupported"&&"pending"in n)this.watch=n.pending.tag}absorb({results:t}){let n=[],e=[];for(let{call:i,answer:r}of t){let s=String(i);if(s===this.watch){if(r!=="unsupported"&&"ok"in r){let l=r.ok;for(let[a,c]of Object.entries(l?.changed??{}))this.values.set(a,c),n.push(a)}}else if(this.pending.has(s))e.push([this.pending.get(s),r]),this.pending.delete(s)}return{settings:n,replies:e,touched:()=>n.length>0}}ask(t,n,e){let i=Mt(t,n);if(i!=="unsupported"&&"pending"in i){this.pending.set(i.pending.tag,e);return}return i}read_all(){for(let t of this.defaults.keys())this.setting(t)}setting(t){if(!this.values.has(t)){let n=Mt("settings.get",{key:t});if(n!=="unsupported"&&"ok"in n&&n.ok!=null)this.values.set(t,n.ok)}return this.values.get(t)??this.defaults.get(t)}declares(t){return this.defaults.has(t)}default_of(t){return this.defaults.get(t)}kind_of(t){return this.kinds.get(t)}string(t){let n=this.setting(t);return typeof n==="string"||typeof n==="number"?String(n):""}set(t,n){this.values.set(t,n),G("settings.set",{key:t,value:n})}boolean(t){return this.setting(t)===!0}}function yi(t){return t.storage??=new Map}function bi(t,n){let e=yi(t);if(!e.has(n)){let i=Mt("storage.get",{key:n});if(i!=="unsupported"&&"ok"in i)e.set(n,i.ok)}return xt(e.get(n))??void 0}function Hs(t,n,e){yi(t).set(n,xt(e)),G("storage.set",{key:n,value:e})}function Zs(t,n){yi(t).set(n,null),G("storage.delete",{key:n})}function kh(t,n){return Number(t.setting(n))||0}function un(t,n){return Math.round(kh(t,n))}function Xs(){let t=Mt("app.now");return t!=="unsupported"&&"ok"in t?t.ok:0}function Ws(t){try{let n=D(at(t.trim(),"#")),e;{let i=Yt(n);if(i===3)e=Gt(Kt(Dt(n),(r)=>[r,r]));else if(i===6)e=n;else return}return wt(xe(e,16))}catch(n){return ot(n)}}function Ks(t){return{rows:Y(N(t))}}function X(t){return{cells:Y(N(t))}}function Ei(t,n){return{kind:t,text:tt(n,4000)}}function Ai(t){return Ei("muted",t)}function Gs(t){return Ei("heading",t)}function Vs(t,n,e){return{kind:"input",id:t,text:tt(n,64),value:e}}function dn(t,n,e,i,r,s){return{kind:"number",id:t,text:tt(n,64),value:Th(e),min:i,max:r,step:s}}function Oh(t,n){return{kind:"color",id:t,value:pn(n)??""}}function Si(t,n,e,i){return Pe(t,n,Oh(e,i))}function pn(t){if(typeof t!=="string")return;try{let n=D(at(t.trim(),"#"));if(/[^0-9a-fA-F]/.test(n))return;return rt(Ws(t),(e)=>`#${me(e,"06x")}`)}catch(n){return ot(n)}}function Th(t){if(L(Vi(t),0)&&Math.abs(t)<9000000000000000)return`${J(t)}`;else return On(t)}function Ys(t,n){return{kind:"grid",columns:Bt(t,1,8),cells:Y(N(n))}}function Js(t){return Ei("caption",t)}function Pe(t,n,e){return Rh(t,n,[e])}function Rh(t,n,e){return{kind:"setting",text:tt(t,200),description:tt(n,600),cells:Y(N(e))}}function qs(t,n,e,i){return{kind:"toggle",id:t,text:tt(n,200),description:tt(e,600),checked:i}}function Qs(t,n,e){return{kind:"empty",icon:t,text:tt(n,200),description:tt(e,600)}}function tt(t,n){if(Dt(t).count()<=n)return t;let e=Gt(Dt(t).take(Zi(n,1)));return e=j(e,"…"),e}function to(t,n){G("ui.set_slot",{slot:t,tree:n})}function Oi(t){G("ui.toast",{text:tt(t,400)})}var Ti=`{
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
`;function Ih(){let n=[["Classic",[["classic.neko","Neko","asset:oneko.gif"],["classic.tora","Tora","asset:sheets/tora.png"],["classic.dog","Dog","asset:sheets/dog.png"],["classic.kuroneko","Kuroneko","asset:sheets/kuroneko.png"],["custom","Your own","asset:sheets/custom.png"]].map((i)=>{let r=i[0],s=i[1],l=i[2];return Object.assign(new Ni,{key:r,name:s,src:l,origin:[0,0],source:"Classic"})})]],e=Sn(Ti)??void 0;for(let i of it(N(ge(e?.groups)))){let r=H(i?.title)??"",s=`asset:sheets/${H(i?.asset)??""}.png`,l=Y(rt(N(ge(i?.variants)),(a)=>Object.assign(new Ni,{key:H(a?.key)??"",name:H(a?.name)??"",src:s,origin:[J(qt(a?.at[0])??0),J(qt(a?.at[1])??0)],source:xt(r)})));n=j(n,[r,l])}return n}function Ch(t){try{let n=D(wt(Sn(Ti)));for(let e of it(D(ge(n?.groups))))for(let i of it(D(ge(e?.variants))))if(L(i?.key,t)){let r=i?.at;return[D(H(e?.asset)),J(D(qt(r[0]))),J(D(qt(r[1])))]}return}catch(n){return ot(n)}}function Uh(t){return 1000/Math.trunc(Bt(t,1,60))}function Lh(t){if(t==="idle")return[[-3,-3]];if(t==="alert")return[[-7,-3]];if(t==="scratchSelf")return[[-5,0],[-6,0],[-7,0]];if(t==="scratchWallN")return[[0,0],[0,-1]];if(t==="scratchWallS")return[[-7,-1],[-6,-2]];if(t==="scratchWallE")return[[-2,-2],[-2,-3]];if(t==="scratchWallW")return[[-4,0],[-4,-1]];if(t==="tired")return[[-3,-2]];if(t==="sleeping")return[[-2,0],[-2,-1]];if(t==="N")return[[-1,-2],[-1,-3]];if(t==="NE")return[[0,-2],[0,-3]];if(t==="E")return[[-3,0],[-3,-1]];if(t==="SE")return[[-5,-1],[-5,-2]];if(t==="S")return[[-6,-3],[-7,-2]];if(t==="SW")return[[-5,-3],[-6,-1]];if(t==="W")return[[-4,-2],[-4,-3]];if(t==="NW")return[[-1,0],[-1,-1]];return[[-3,-3]]}function Mh(t){try{if(te(t,[137,80,78,71,13,10,26,10])&&t.length>=24){let n=Ze(D(wt(t.slice(16,20)))),e=Ze(D(wt(t.slice(20,24))));return[n,e]}if((te(t,Li)||te(t,Mi))&&t.length>=10){let n=J(In([t[6],t[7]])),e=J(In([t[8],t[9]]));return[n,e]}return}catch(n){return ot(n)}}function _n(t){try{let n=D(pn(t)),e=D(wt(xe(n.slice(1),16)));return[Math.trunc(e>>16),e>>8&255,e&255]}catch(n){return ot(n)}}function Bh(t,[n,e],i,r){try{let s=Ps(new Uint8Array(t)),l=new Uint8Array(131072);for(let a=0;a<128&&a+e<s.height;a++)for(let c=0;c<256&&c+n<s.width;c++){let o=4*((a+e)*s.width+n+c),h=4*(a*256+c),d=s.data[o],u=s.data[o+1],f=s.data[o+2];l.set(d===u&&u===f&&d===255?i:d===u&&u===f&&!d?r:[d,u,f],h),l[h+3]=s.data[o+3]}return mi({data:l,width:256,height:128,channels:4})}catch(s){Gi("Sheet conversion failed: "+(s instanceof Error?s.message:String(s)));return}}class Ni{key="";name="";src="";origin=[];source=""}class gn{seed;constructor(t=1n){this.seed=t}static create(t){return new gn(BigInt(t)|1n)}next(){let t=this.seed;return t=BigInt.asUintN(64,t^t<<13n),t^=t>>7n,this.seed=BigInt.asUintN(64,t^t<<17n),Number(this.seed>>11n)/9007199254740992}}class Ii{x=0;y=0;mouse_x=0;mouse_y=0;frame_count=0;idle_time=0;idle_animation=void 0;idle_animation_frame=0;sprite=[];speed=0;random=new gn;static create(t,n){return Object.assign(new Ii,{x:32,y:32,mouse_x:0,mouse_y:0,frame_count:0,idle_time:0,idle_animation:void 0,idle_animation_frame:0,sprite:[0,0],speed:n,random:gn.create(t)})}setSprite(t,n){let e=Lh(t);this.sprite=e[Math.trunc(n%J(e.length))]}resetIdleAnimation(){this.idle_animation=void 0,this.idle_animation_frame=0}idle(t,n){if(this.idle_time+=1,this.idle_time>10&&Math.floor(this.random.next()*200)===0&&this.idle_animation==null){let i=["sleeping","scratchSelf"];if(this.x<32)i=j(i,"scratchWallW");if(this.y<32)i=j(i,"scratchWallN");if(this.x>t-32)i=j(i,"scratchWallE");if(this.y>n-32)i=j(i,"scratchWallS");let r=Math.trunc(Math.floor(this.random.next()*i.length));this.idle_animation=i[Math.min(r,i.length-1)]}let e=this.idle_animation;if(e!=null&&e==="sleeping"){if(this.idle_animation_frame<8)this.setSprite("tired",0);else if(this.setSprite("sleeping",Math.trunc(this.idle_animation_frame/4)),this.idle_animation_frame>192)this.resetIdleAnimation()}else if(e!=null){if(this.setSprite(e,this.idle_animation_frame),this.idle_animation_frame>9)this.resetIdleAnimation()}else{this.setSprite("idle",0);return}this.idle_animation_frame+=1}frame(t,n){this.frame_count+=1;let e=this.x-this.mouse_x,i=this.y-this.mouse_y,r=Math.sqrt(e*e+i*i);if(r<this.speed||r<48){this.idle(t,n);return}if(this.idle_animation=void 0,this.idle_animation_frame=0,this.idle_time>1){this.setSprite("alert",0),this.idle_time=Math.min(this.idle_time,7),this.idle_time-=1;return}let s="";if(i/r>0.5)s+="N";if(i/r<-0.5)s+="S";if(e/r>0.5)s+="W";if(e/r<-0.5)s+="E";let l=this.frame_count;this.setSprite(s,l),this.x-=e/r*this.speed,this.y-=i/r*this.speed,this.x=Math.min(Math.max(this.x,16),t-16),this.y=Math.min(Math.max(this.y,16),n-16)}asleep(){return this.idle_animation==="sleeping"&&this.idle_animation_frame>=8}}class eo{host=new wi;sheet="";origin=[];group=void 0;search="";neko=void 0;due_ms=void 0;held=void 0;wanted=void 0;size(){return Bt(un(this.host,"size"),16,128)}speed(){return Bt(un(this.host,"speed"),1,100)}fps(){return Bt(un(this.host,"fps"),1,60)}pet(){return this.host.boolean("pet")}chosen(){return An(bi(this.host,"picked"),()=>"classic.neko")}chooseSheet(){this.baseSheet(),this.recolour()}recolour(){let t=_n(this.host.string("fur_color"))??[255,255,255],n=_n(this.host.string("outline_color"))??[0,0,0];if(L(t,[255,255,255])&&L(n,[0,0,0])){this.wanted=void 0;return}let e=`${this.sheet}|${this.origin[0]}|${this.origin[1]}|${me(t,"?")}|${me(n,"?")}`,i=this.held;if(i!=null){let[l,a]=i;if(l===e){this.sheet=a,this.origin=[0,0];return}}this.wanted=e;let r=this.sheet,s=this.host.ask("assets.get",{name:r},`sheet:${e}`);if(s!=null)this.handleReply(`sheet:${e}`,s)}handleReply(t,n){if(!Vt(n,"ok"))return;let e=n.ok,i=at(t,"sheet:");if(i!=null){if(!L(this.wanted,i))return;let r=_n(this.host.string("fur_color"))??[255,255,255],s=_n(this.host.string("outline_color"))??[0,0,0],l=_e(H(je(e,"bytes_base64")),He);if(l==null)return;let a=l,c=rt(Fi(Xi(i,"|"),1),(y)=>Tn(y)??0),o=[c.next()??0,c.next()??0],h=Bh(a,o,r,s);if(h==null){Oi("Couldn't recolour this sheet; showing its own colours");return}let u={bytes_base64:Ki(h)},f=`held:${i}`,p=this.host.ask("overlay.picture",u,f);if(p!=null)this.handleReply(f,p)}else{let r=at(t,"held:");if(r!=null){let s=H(je(e,"image"));if(s==null)return;let l=s;if(this.held=[r,l],L(this.wanted,r))this.wanted=void 0,this.sheet=l,this.origin=[0,0],this.draw()}}}baseSheet(){this.origin=[0,0];let t=this.chosen(),n=Ch(t);if(n!=null){let i=n[0],r=n[1],s=n[2];this.sheet=i,this.origin=[r,s];return}let e=at(t,"classic.")??t;this.sheet=(()=>{let i=H(e);if(i==="tora"||i==="dog"||i==="kuroneko")return e;if(i==="custom"){let r,s=this.host.ask("assets.get",{name:"custom"},"custom");if(s!=null&&Vt(s,"ok")){let l=s.ok;r=_e(_e(H(je(l,"bytes_base64")),He),(a)=>Mh(a))}else r=void 0;if(L(r,[256,128]))return"custom";return Oi(`Couldn't use sheets/custom.png: it has to be a 256 x 128 PNG or GIF in oneko.gif's layout${rt(r,(l)=>{let[a,c]=l;return`, and it is ${a} x ${c}`})??""}; showing the classic cat`),"neko"}else return"neko"})()}drawPage(){let t=Ih(),n=this.chosen(),e=we(Kt(N(t),(u)=>{let f=u[1];return N(f)}),(u)=>L(u.key,n)),i=An(rt(t.find((u)=>{let f=u[1];return zi(N(f),(p)=>L(p.key,n))}),(u)=>{let f=u[0];return xt(f)}),()=>"Classic"),r=xt(this.group)??i,s=(u,f)=>[u*32,f*32,32,32],l=(u,f)=>{let[p,y]=f,m=s(p,y),g=m[0],k=m[1],x=m[2],_=m[3];return[u.origin[0]+g,u.origin[1]+k,x,_]},a=(u)=>({kind:"tile",id:`pick.${u.key}`,src:u.src,text:u.name,crop:l(u,[3,3]),hover_crop:l(u,[3,0]),pixelated:!0,width:80,selected:u.key===n}),c=[];if(e!=null)c=j(c,X([{kind:"image",src:e.src,crop:l(e,[7,3]),pixelated:!0,width:96,height:96,text:e.name},Gs(`Chosen: ${e.name}`),Ai(e.source)]));c.push(X([Pe("Size","Size in pixels. 32 is the original; other sizes scale its pixels without smoothing.",dn("size","",this.size(),16,128,8))])),c.push(X([Pe("Speed","Pixels a tick. 10 is the original (nekoSpeed).",dn("speed","",this.speed(),1,100,1))])),c.push(X([Pe("Fps","Framerate of your buddy: ticks a second. 10 is oneko.js's pace; Equicord's CursorBuddy starts at 24.",dn("fps","",this.fps(),1,60,1))])),c.push(X([Si("Fur Color","Fur hex color for Oneko","colour.fur",this.host.string("fur_color"))])),c.push(X([Si("Outline Color","Outline hex color for Oneko","colour.outline",this.host.string("outline_color"))])),c.push(X([qs("pet","Petting","It can be petted: it takes clicks on itself.",this.pet())]));let o=$i(rt(N(t),(u)=>{let f=u[1];return Yt(f)}));c.push(X([Vs("search",`Search ${o} sheets`,this.search)]));let h=this.search.trim().toLowerCase(),d=(u,f)=>{for(let p of it(Yi(f,28)))u=j(u,X([Ys(7,rt(N(p),(y)=>a(y)))]))};if(h.length===0){let u=t.map((p)=>{let y=p[0];return H(y)});c=j(c,X([{kind:"select",id:"group",options:u,value:r}]));let f=Y(Kt(Jt(N(t),(p)=>{let y=p[0];return L(y,r)}),(p)=>{let y=p[1];return N(y)}));d(c,f)}else{let u=!1;for(let f of it(t)){let[p,y]=f,m=Y(Jt(N(y),(g)=>Qt(g.name.toLowerCase(),h)));if(m.length!==0)u=!0,c.push(X([Js(p)])),d(c,m)}if(!u)c.push(X([Qs("search","No sheet is called that","Try another name.")]))}c.push(X([Ai("Each sheet's source and licence: sheets/LICENSE-sheets.txt in the plugin. Your own sheet: replace sheets/custom.png with a 256 x 128 PNG in the same layout.")])),to("settings.page",Ks(c))}draw(){let t=this.neko;if(t==null)return;let n=this.size(),e=t.asleep()?Math.max(Math.trunc(this.fps()/2),1):this.fps(),i={id:"neko",image:this.sheet,x:t.x-n/2,y:t.y-n/2,width:n,height:n,crop:[J(this.origin[0])-t.sprite[0]*32,J(this.origin[1])-t.sprite[1]*32,32,32],clickable:this.pet()};G("overlay.set",{sprites:[i],fps:e})}activate(){this.host.load(js);for(let n of it(["size","speed","pet"])){let e=Jt(bi(this.host,n),(i)=>i!=null);if(e!=null){let i=e;if(L(this.host.setting(n),this.host.default_of(n)))this.host.set(n,i);Zs(this.host,n)}}this.chooseSheet(),this.drawPage();let t=Xs();this.neko=Ii.create(t,this.speed()),this.draw()}handleResults(t){let n=this.host.absorb(t),e=n.touched();for(let i of it(n.replies)){let[r,s]=i;this.handleReply(r,s)}if(e){this.chooseSheet(),this.drawPage();let i=this.speed(),r=this.neko;if(r!=null)r.speed=i;this.draw()}}handleInput(t){if(t.kind==="overlay_frame"){let{at_ms:n,pointer:e,width:i,height:r}=t,s=Uh(this.fps()),l=this.neko;if(l==null)return;if(e!=null){let[o,h]=e;l.mouse_x=o,l.mouse_y=h}let a=this.due_ms??n+s,c=0;while(n>=a&&c<10)l.frame(i,r),a+=s,c+=1;if(n>=a)a=n+s;this.due_ms=a,this.draw()}else if(t.kind==="widget"&&t.slot==="settings.page"){let{id:n,value:e}=t;if(n==="group")this.group=e;else if(n==="size"||n==="speed"||n==="fps"){let i=Hi(e.trim());if(i!=null){this.host.set(n,Math.trunc(Math.round(i)));let r=this.speed(),s=this.neko;if(s!=null)s.speed=r;this.draw()}}else if(n==="pet")this.host.set("pet",e==="true"),this.draw();else if(n==="colour.fur"||n==="colour.outline"){let i=pn(e);if(i!=null){let r=n==="colour.fur"?"fur_color":"outline_color";this.host.set(r,i),this.chooseSheet(),this.draw()}}else if(n==="search")this.search=e;else{let i=at(n,"pick.");if(i!=null)Hs(this.host,"picked",i),this.chooseSheet(),this.draw()}this.drawPage()}else if(t.kind==="overlay_click"){let n=this.neko;if(n!=null)n.resetIdleAnimation(),n.idle_time=0,n.setSprite("alert",0);this.draw()}}}var Ri=new eo;kn({activate(){Ri.activate()},input(t){Ri.handleInput(t)},event(t){if(t.results.length)Ri.handleResults(t)}});})();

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
