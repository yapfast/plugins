(()=>{var no=Object.create;var{getPrototypeOf:ro,defineProperty:Rn,getOwnPropertyNames:so}=Object;var In=Object.prototype.hasOwnProperty;function oo(t){return this[t]}var ao,lo,ho=(t,i,e)=>{var r=t!=null&&typeof t==="object";if(r){var n=i?ao??=new WeakMap:lo??=new WeakMap,s=n.get(t);if(s)return s}e=t!=null?no(ro(t)):{};let a=i||!t||!t.__esModule||!In.call(t,"default")?Rn(e,"default",{value:t,enumerable:!0}):e;if(t&&typeof t==="object"||typeof t==="function"){for(let l of so(t))if(!In.call(a,l))Rn(a,l,{get:oo.bind(t,l),enumerable:!0})}if(r)n.set(t,a);return a};var co=(t,i)=>()=>(i||t((i={exports:{}}).exports,i),i.exports);var Ds=co(function(xn){function yh(t,i,e,s){var n=0,s=s===void 0?{}:s,a=s.loop===void 0?null:s.loop,l=s.palette===void 0?null:s.palette;if(i<=0||e<=0||i>65535||e>65535)throw Error("Width/Height invalid.");function c(m){var g=m.length;if(g<2||g>256||g&g-1)throw Error("Invalid code/color length, must be power of 2 and 2 .. 256.");return g}t[n++]=71,t[n++]=73,t[n++]=70,t[n++]=56,t[n++]=57,t[n++]=97;var o=0,h=0;if(l!==null){var d=c(l);while(d>>=1)++o;if(d=1<<o,--o,s.background!==void 0){if(h=s.background,h>=d)throw Error("Background index out of range.");if(h===0)throw Error("Background index explicitly passed as 0.")}}if(t[n++]=i&255,t[n++]=i>>8&255,t[n++]=e&255,t[n++]=e>>8&255,t[n++]=(l!==null?128:0)|o,t[n++]=h,t[n++]=0,l!==null)for(var u=0,f=l.length;u<f;++u){var p=l[u];t[n++]=p>>16&255,t[n++]=p>>8&255,t[n++]=p&255}if(a!==null){if(a<0||a>65535)throw Error("Loop count invalid.");t[n++]=33,t[n++]=255,t[n++]=11,t[n++]=78,t[n++]=69,t[n++]=84,t[n++]=83,t[n++]=67,t[n++]=65,t[n++]=80,t[n++]=69,t[n++]=50,t[n++]=46,t[n++]=48,t[n++]=3,t[n++]=1,t[n++]=a&255,t[n++]=a>>8&255,t[n++]=0}var y=!1;this.addFrame=function(m,g,k,x,_,b){if(y===!0)--n,y=!1;if(b=b===void 0?{}:b,m<0||g<0||m>65535||g>65535)throw Error("x/y invalid.");if(k<=0||x<=0||k>65535||x>65535)throw Error("Width/Height invalid.");if(_.length<k*x)throw Error("Not enough pixels for the frame size.");var S=!0,w=b.palette;if(w===void 0||w===null)S=!1,w=l;if(w===void 0||w===null)throw Error("Must supply either a local or global palette.");var O=c(w),A=0;while(O>>=1)++A;O=1<<A;var v=b.delay===void 0?0:b.delay,E=b.disposal===void 0?0:b.disposal;if(E<0||E>3)throw Error("Disposal out of range.");var Z=!1,at=0;if(b.transparent!==void 0&&b.transparent!==null){if(Z=!0,at=b.transparent,at<0||at>=O)throw Error("Transparent color index.")}if(E!==0||Z||v!==0)t[n++]=33,t[n++]=249,t[n++]=4,t[n++]=E<<2|(Z===!0?1:0),t[n++]=v&255,t[n++]=v>>8&255,t[n++]=at,t[n++]=0;if(t[n++]=44,t[n++]=m&255,t[n++]=m>>8&255,t[n++]=g&255,t[n++]=g>>8&255,t[n++]=k&255,t[n++]=k>>8&255,t[n++]=x&255,t[n++]=x>>8&255,t[n++]=S===!0?128|A-1:0,S===!0)for(var rt=0,gt=w.length;rt<gt;++rt){var st=w[rt];t[n++]=st>>16&255,t[n++]=st>>8&255,t[n++]=st&255}return n=bh(t,n,A<2?2:A,_),n},this.end=function(){if(y===!1)t[n++]=59,y=!0;return n},this.getOutputBuffer=function(){return t},this.setOutputBuffer=function(m){t=m},this.getOutputBufferPosition=function(){return n},this.setOutputBufferPosition=function(m){n=m}}function bh(t,i,e,r){t[i++]=e;var n=i++,s=1<<e,a=s-1,l=s+1,c=l+1,o=e+1,h=0,d=0;function u(b){while(h>=b)if(t[i++]=d&255,d>>=8,h-=8,i===n+256)t[n]=255,n=i++}function f(b){d|=b<<h,h+=o,u(8)}var p=r[0]&a,y={};f(s);for(var m=1,g=r.length;m<g;++m){var k=r[m]&a,x=p<<8|k,_=y[x];if(_===void 0){d|=p<<h,h+=o;while(h>=8)if(t[i++]=d&255,d>>=8,h-=8,i===n+256)t[n]=255,n=i++;if(c===4096)f(s),c=l+1,o=e+1,y={};else{if(c>=1<<o)++o;y[x]=c++}p=k}else p=_}if(f(p),f(l),u(1),n+1===i)t[n]=0;else t[n]=i-n-1,t[i++]=0;return i}function kh(t){var i=0;if(t[i++]!==71||t[i++]!==73||t[i++]!==70||t[i++]!==56||(t[i++]+1&253)!==56||t[i++]!==97)throw Error("Invalid GIF 87a/89a header.");var e=t[i++]|t[i++]<<8,r=t[i++]|t[i++]<<8,n=t[i++],s=n>>7,a=n&7,l=1<<a+1,c=t[i++];t[i++];var o=null,h=null;if(s)o=i,h=l,i+=l*3;var d=!0,u=[],f=0,p=null,y=0,m=null;this.width=e,this.height=r;while(d&&i<t.length)switch(t[i++]){case 33:switch(t[i++]){case 255:if(t[i]!==11||t[i+1]==78&&t[i+2]==69&&t[i+3]==84&&t[i+4]==83&&t[i+5]==67&&t[i+6]==65&&t[i+7]==80&&t[i+8]==69&&t[i+9]==50&&t[i+10]==46&&t[i+11]==48&&t[i+12]==3&&t[i+13]==1&&t[i+16]==0)i+=14,m=t[i++]|t[i++]<<8,i++;else{i+=12;while(!0){var g=t[i++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;i+=g}}break;case 249:if(t[i++]!==4||t[i+4]!==0)throw Error("Invalid graphics extension block.");var k=t[i++];if(f=t[i++]|t[i++]<<8,p=t[i++],(k&1)===0)p=null;y=k>>2&7,i++;break;case 254:while(!0){var g=t[i++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;i+=g}break;default:throw Error("Unknown graphic control label: 0x"+t[i-1].toString(16))}break;case 44:var x=t[i++]|t[i++]<<8,_=t[i++]|t[i++]<<8,b=t[i++]|t[i++]<<8,S=t[i++]|t[i++]<<8,w=t[i++],O=w>>7,A=w>>6&1,v=w&7,E=1<<v+1,Z=o,at=h,rt=!1;if(O){var rt=!0;Z=i,at=E,i+=E*3}var gt=i;i++;while(!0){var g=t[i++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;i+=g}u.push({x,y:_,width:b,height:S,has_local_palette:rt,palette_offset:Z,palette_size:at,data_offset:gt,data_length:i-gt,transparent_index:p,interlaced:!!A,delay:f,disposal:y});break;case 59:d=!1;break;default:throw Error("Unknown gif block: 0x"+t[i-1].toString(16))}this.numFrames=function(){return u.length},this.loopCount=function(){return m},this.frameInfo=function(st){if(st<0||st>=u.length)throw Error("Frame index out of range.");return u[st]},this.decodeAndBlitFrameBGRA=function(st,mt){var I=this.frameInfo(st),pe=I.width*I.height,$t=new Uint8Array(pe);Ms(t,I.data_offset,$t,pe);var{palette_offset:Tt,transparent_index:Lt}=I;if(Lt===null)Lt=256;var xt=I.width,Nt=e-xt,Rt=xt,_e=(I.y*e+I.x)*4,gi=((I.y+I.height)*e+I.x)*4,D=_e,It=Nt*4;if(I.interlaced===!0)It+=e*4*7;var Ut=8;for(var Ct=0,mi=$t.length;Ct<mi;++Ct){var wt=$t[Ct];if(Rt===0){if(D+=It,Rt=xt,D>=gi)It=Nt*4+e*4*(Ut-1),D=_e+(xt+Nt)*(Ut<<1),Ut>>=1}if(wt===Lt)D+=4;else{var xi=t[Tt+wt*3],wi=t[Tt+wt*3+1],yi=t[Tt+wt*3+2];mt[D++]=yi,mt[D++]=wi,mt[D++]=xi,mt[D++]=255}--Rt}},this.decodeAndBlitFrameRGBA=function(st,mt){var I=this.frameInfo(st),pe=I.width*I.height,$t=new Uint8Array(pe);Ms(t,I.data_offset,$t,pe);var{palette_offset:Tt,transparent_index:Lt}=I;if(Lt===null)Lt=256;var xt=I.width,Nt=e-xt,Rt=xt,_e=(I.y*e+I.x)*4,gi=((I.y+I.height)*e+I.x)*4,D=_e,It=Nt*4;if(I.interlaced===!0)It+=e*4*7;var Ut=8;for(var Ct=0,mi=$t.length;Ct<mi;++Ct){var wt=$t[Ct];if(Rt===0){if(D+=It,Rt=xt,D>=gi)It=Nt*4+e*4*(Ut-1),D=_e+(xt+Nt)*(Ut<<1),Ut>>=1}if(wt===Lt)D+=4;else{var xi=t[Tt+wt*3],wi=t[Tt+wt*3+1],yi=t[Tt+wt*3+2];mt[D++]=xi,mt[D++]=wi,mt[D++]=yi,mt[D++]=255}--Rt}}}function Ms(t,i,e,r){var n=t[i++],s=1<<n,a=s+1,l=a+1,c=n+1,o=(1<<c)-1,h=0,d=0,u=0,f=t[i++],p=new Int32Array(4096),y=null;while(!0){while(h<16){if(f===0)break;if(d|=t[i++]<<h,h+=8,f===1)f=t[i++];else--f}if(h<c)break;var m=d&o;if(d>>=c,h-=c,m===s){l=a+1,c=n+1,o=(1<<c)-1,y=null;continue}else if(m===a)break;var g=m<l?m:y,k=0,x=g;while(x>s)x=p[x]>>8,++k;var _=x,b=u+k+(g!==m?1:0);if(b>r){console.log("Warning, gif stream longer than expected.");return}e[u++]=_,u+=k;var S=u;if(g!==m)e[u++]=_;x=g;while(k--)x=p[x],e[--S]=x&255,x>>=8;if(y!==null&&l<4096){if(p[l++]=y<<8|_,l>=o+1&&c<12)++c,o=o<<1|1}y=m}if(u!==r)console.log("Warning, gif stream shorter than expected.");return e}try{xn.GifWriter=yh,xn.GifReader=kh}catch(t){}});var Un=[71,73,70,56,55,97],Cn=[71,73,70,56,57,97];var Bn=(t)=>yapfast.register(t),Bt=(t,...i)=>yapfast.call(t,...i),q=(t,i)=>{let e=yapfast.post;e(t,i)},bi=(t)=>yapfast.encodeUtf8(t),Mn=(t,i=!1)=>yapfast.decodeUtf8(t,i);function Dn(t,i="info"){q("log",{level:i,message:t})}class Q{constructor(t){this.values=t,this.index=0}[Symbol.iterator](){return this.remaining()[Symbol.iterator]()}remaining(){return this.values.slice(this.index)}next(){return this.values[this.index++]}count(){return Math.max(this.values.length-this.index,0)}take(t){return L(this.values.slice(this.index,t<0?t:this.index+t))}}function zn(t,i){return t.remaining().some(i)}function Yt(t,i){return L(t.remaining().flatMap((e)=>Pn(i(e))))}function Fn(t,i){let e=i<0?Math.max(t.index,t.values.length+i):t.index+i;return L(t.values.slice(e))}function jn(t){return uo(t,0,(i,e)=>i+e)}function uo(t,i,e){return t.remaining().reduce(e,i)}function Pn(t){return t==null?[]:t instanceof Q?t.remaining():Array.isArray(t)?t:ArrayBuffer.isView(t)?Array.from(t):[t]}function ot(t){return t==null?[]:t[Symbol.iterator]?t:Object.entries(t)}function L(t){return t instanceof Q?t:new Q(po(t)?Object.entries(t):Pn(t))}var X=(t)=>t instanceof Q?t.remaining():[...t];var Jt=(t)=>X(t).join("");function G(t){if(t instanceof RegExp)return new RegExp(t.source,t.flags);if(t==null||typeof t!=="object"||t instanceof Q)return t;if(ArrayBuffer.isView(t))return t.slice();if(Array.isArray(t))return t.map(G);let i=Object.create(Object.getPrototypeOf(t));for(let e of Object.keys(t))Object.defineProperty(i,e,{value:G(t[e]),writable:!0,configurable:!0,enumerable:!0});return i}var U=(t,i)=>t===i||(ArrayBuffer.isView(t)||ArrayBuffer.isView(i))&&t?.length===i?.length&&t?.every((e,r)=>e===i[r])||t==null&&i==null||t!=null&&i!=null&&typeof t==="object"&&typeof i==="object"&&Array.isArray(t)===Array.isArray(i)&&Object.keys(t).length===Object.keys(i).length&&Object.keys(t).every((e)=>ge(i,e)&&U(t[e],i[e])),ge=(t,i)=>t!=null&&Object.hasOwn(t,i),po=(t)=>t!=null&&typeof t==="object"&&!Array.isArray(t)&&!ArrayBuffer.isView(t);var tt=(t)=>t==null?0:t instanceof Q?t.count():t.length??Object.keys(t).length,Mt=(t)=>t?.$is_empty?t.$is_empty():!tt(t),ki=(t)=>({failure:t}),Dt=(t)=>ge(t,"failure"),yt=(t)=>Dt(t)?void 0:t;class vi{constructor(t){this.value=t}}function z(t){if(t==null||Dt(t))throw new vi(t);return t}function lt(t){if(t instanceof vi)return t.value;throw t}var Ei=(t,i)=>t==null||Dt(t)?i(t?.failure):t,V=(t,i)=>t instanceof Q?L(t.remaining().map((e)=>i(e))):t==null||Dt(t)?t:i(t),me=V,qt=(t,i)=>t instanceof Q?L(t.remaining().filter(i)):t!=null&&i(t)?t:void 0;function R(t,i){if(typeof t==="string")return t+i;return t.push(i),t}var P=(t)=>t instanceof Q?Jt(t):typeof t==="string"?t:t?.$start?t.text:void 0;var xe=(t)=>Array.isArray(t)?t:void 0;var Qt=(t)=>Number.isInteger(t)&&t>=0?t:void 0;function Ai(t){try{return JSON.parse(t)}catch(i){return ki(String(i))}}var Si=(t)=>typeof t==="object"?JSON.stringify(t):String(t);function we(t,i){if(i==="0<3")return String(t).padEnd(3,"0");if(i==="+")return(t>=0?"+":"")+t;if(i==="?")return JSON.stringify(t);let e=/^0?(\d*)(?:\.(\d+))?([xXb]?)$/.exec(i);if(!e)return String(t);let r=e[3]?Number(t).toString(e[3]==="b"?2:16):e[2]?Number(t).toFixed(Number(e[2])):String(t);return(e[3]==="X"?r.toUpperCase():r).padStart(Number(e[1]),i.startsWith("0")?"0":" ")}var F=(t)=>typeof t==="string"&&[...t].length===1?t.codePointAt(0):Math.trunc(t),{MAX_SAFE_INTEGER:qh,MIN_SAFE_INTEGER:Qh}=Number;var Oi=(t)=>/^[+-]?\d+$/.test(t)?Number(t):void 0,Hn=(t)=>t!==""&&Number.isFinite(+t)?+t:void 0,ye=(t,i)=>Number.isNaN(parseInt(t,i))?void 0:parseInt(t,i),Zn=(t,i)=>Math.max(0,t-i);var zt=(t,i,e)=>Math.min(e,Math.max(i,t));var Ft=(t)=>L(Array.from(t));var tc=String.fromCodePoint;function _o(t){return t<0?void 0:t}function $i(t,i){return typeof t==="function"?t(i):Array.isArray(t)?t.includes(i):t===i}function te(t,i){if(t instanceof Q){while(t.count()){let e=t.next();if(i(e))return e}return}if(typeof t!=="string")return t.find(i);if(typeof i==="string")return _o(t.indexOf(i));for(let e=0;e<t.length;e++)if($i(i,t[e]))return e}function ee(t,i){if(t instanceof Q)return t.values.includes(i);if(t?.start!=null&&t?.end!=null)return i>=t.start&&i<t.end;if(typeof t==="string"&&typeof i!=="string")return te(t,i)!=null;return Array.isArray(t)&&typeof i==="object"?t.some((e)=>U(e,i)):t?.includes(i)??!1}var ie=(t,i)=>typeof t!=="string"&&typeof i!=="function"?i.every((e,r)=>t[r]===e):typeof i==="string"?t.startsWith(i):$i(i,t[0]);var ht=(t,i)=>ie(t,i)?t.slice(typeof i==="string"?i.length:1):void 0;function Xn(t,i){if(typeof i==="string")return L(t.split(i));let e=[],r=0;for(let n=0;n<t.length;n++)if($i(i,t[n]))e.push(t.slice(r,n)),r=n+1;return e.push(t.slice(r)),L(e)}var Ti=bi;function go(t,i){if(!t)return;let e=t instanceof Uint8Array?t:new Uint8Array(t);return Mn(e,i)??ki("invalid UTF-8")}var Wn=(t)=>go(t,!0);function Kn(t){let i=typeof t==="string"?bi(t):t;return(i instanceof Uint8Array?i:new Uint8Array(i)).toBase64()}function He(t){if(typeof t!=="string"||/\s/.test(t))return;try{return Uint8Array.fromBase64(t)}catch(i){if(!(i instanceof SyntaxError))throw i}}var Ze=(t)=>t.reduce((i,e)=>i*256+e,0),Li=(t)=>Ze([...t].reverse());var Gn=(t)=>Dn(t,"warn");var Vn=(t)=>t-Math.trunc(t);function Yn(t,i){let e=[];for(let r=0;r<t.length;r+=i)e.push(t.slice(r,r+i));return L(e)}globalThis.TextEncoder??=class{encode(t){return Ti(t)}};globalThis.TextDecoder??=class{constructor(t){this.latin=t==="latin1"}decode(t){return this.latin?Array.from(t,(i)=>String.fromCharCode(i)).join(""):Wn(t)}};function Ni(t,i="utf8"){return new TextDecoder(i).decode(t)}var mo=new TextEncoder;function Jn(t){return mo.encode(t)}var xo=8192,wo=(()=>{let t=new Uint8Array(4),i=new Uint32Array(t.buffer);return!((i[0]=1)&t[0])})(),Ri={int8:globalThis.Int8Array,uint8:globalThis.Uint8Array,int16:globalThis.Int16Array,uint16:globalThis.Uint16Array,int32:globalThis.Int32Array,uint32:globalThis.Uint32Array,uint64:globalThis.BigUint64Array,int64:globalThis.BigInt64Array,float32:globalThis.Float32Array,float64:globalThis.Float64Array};class jt{buffer;byteLength;byteOffset;length;offset;lastWrittenByte;littleEndian;_data;_mark;_marks;constructor(t=xo,i={}){let e=!1;if(typeof t==="number")t=new ArrayBuffer(t);else e=!0,this.lastWrittenByte=t.byteLength;let r=i.offset?i.offset>>>0:0,n=t.byteLength-r,s=r;if(ArrayBuffer.isView(t)||t instanceof jt){if(t.byteLength!==t.buffer.byteLength)s=t.byteOffset+r;t=t.buffer}if(e)this.lastWrittenByte=n;else this.lastWrittenByte=0;this.buffer=t,this.length=n,this.byteLength=n,this.byteOffset=s,this.offset=0,this.littleEndian=!0,this._data=new DataView(this.buffer,s,n),this._mark=0,this._marks=[]}available(t=1){return this.offset+t<=this.length}isLittleEndian(){return this.littleEndian}setLittleEndian(){return this.littleEndian=!0,this}isBigEndian(){return!this.littleEndian}setBigEndian(){return this.littleEndian=!1,this}skip(t=1){return this.offset+=t,this}back(t=1){return this.offset-=t,this}seek(t){return this.offset=t,this}mark(){return this._mark=this.offset,this}reset(){return this.offset=this._mark,this}pushMark(){return this._marks.push(this.offset),this}popMark(){let t=this._marks.pop();if(t===void 0)throw Error("Mark stack empty");return this.seek(t),this}rewind(){return this.offset=0,this}ensureAvailable(t=1){if(!this.available(t)){let e=(this.offset+t)*2,r=new Uint8Array(e);r.set(new Uint8Array(this.buffer)),this.buffer=r.buffer,this.length=e,this.byteLength=e,this._data=new DataView(this.buffer)}return this}readBoolean(){return this.readUint8()!==0}readInt8(){return this._data.getInt8(this.offset++)}readUint8(){return this._data.getUint8(this.offset++)}readByte(){return this.readUint8()}readBytes(t=1){return this.readArray(t,"uint8")}readArray(t,i){let e=Ri[i].BYTES_PER_ELEMENT*t,r=this.byteOffset+this.offset,n=this.buffer.slice(r,r+e);if(this.littleEndian===wo&&i!=="uint8"&&i!=="int8"){let a=new Uint8Array(this.buffer.slice(r,r+e));a.reverse();let l=new Ri[i](a.buffer);return this.offset+=e,l.reverse(),l}let s=new Ri[i](n);return this.offset+=e,s}readInt16(){let t=this._data.getInt16(this.offset,this.littleEndian);return this.offset+=2,t}readUint16(){let t=this._data.getUint16(this.offset,this.littleEndian);return this.offset+=2,t}readInt32(){let t=this._data.getInt32(this.offset,this.littleEndian);return this.offset+=4,t}readUint32(){let t=this._data.getUint32(this.offset,this.littleEndian);return this.offset+=4,t}readFloat32(){let t=this._data.getFloat32(this.offset,this.littleEndian);return this.offset+=4,t}readFloat64(){let t=this._data.getFloat64(this.offset,this.littleEndian);return this.offset+=8,t}readBigInt64(){let t=this._data.getBigInt64(this.offset,this.littleEndian);return this.offset+=8,t}readBigUint64(){let t=this._data.getBigUint64(this.offset,this.littleEndian);return this.offset+=8,t}readChar(){return String.fromCharCode(this.readInt8())}readChars(t=1){let i="";for(let e=0;e<t;e++)i+=this.readChar();return i}readUtf8(t=1){return Ni(this.readBytes(t))}decodeText(t=1,i="utf8"){return Ni(this.readBytes(t),i)}writeBoolean(t){return this.writeUint8(t?255:0),this}writeInt8(t){return this.ensureAvailable(1),this._data.setInt8(this.offset++,t),this._updateLastWrittenByte(),this}writeUint8(t){return this.ensureAvailable(1),this._data.setUint8(this.offset++,t),this._updateLastWrittenByte(),this}writeByte(t){return this.writeUint8(t)}writeBytes(t){this.ensureAvailable(t.length);for(let i=0;i<t.length;i++)this._data.setUint8(this.offset++,t[i]);return this._updateLastWrittenByte(),this}writeInt16(t){return this.ensureAvailable(2),this._data.setInt16(this.offset,t,this.littleEndian),this.offset+=2,this._updateLastWrittenByte(),this}writeUint16(t){return this.ensureAvailable(2),this._data.setUint16(this.offset,t,this.littleEndian),this.offset+=2,this._updateLastWrittenByte(),this}writeInt32(t){return this.ensureAvailable(4),this._data.setInt32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeUint32(t){return this.ensureAvailable(4),this._data.setUint32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeFloat32(t){return this.ensureAvailable(4),this._data.setFloat32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeFloat64(t){return this.ensureAvailable(8),this._data.setFloat64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeBigInt64(t){return this.ensureAvailable(8),this._data.setBigInt64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeBigUint64(t){return this.ensureAvailable(8),this._data.setBigUint64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeChar(t){return this.writeUint8(t.charCodeAt(0))}writeChars(t){for(let i=0;i<t.length;i++)this.writeUint8(t.charCodeAt(i));return this}writeUtf8(t){return this.writeBytes(Jn(t))}toArray(){return new Uint8Array(this.buffer,this.byteOffset,this.lastWrittenByte)}getWrittenByteLength(){return this.lastWrittenByte-this.byteOffset}_updateLastWrittenByte(){if(this.offset>this.lastWrittenByte)this.lastWrittenByte=this.offset}}/*! pako 2.2.0 https://github.com/nodeca/pako @license (MIT AND Zlib) */function he(t){let i=t.length;while(--i>=0)t[i]=0}var yo=0,Dr=1,bo=2,ko=3,vo=258,nn=29,Ce=256,$e=Ce+1+nn,se=30,rn=19,zr=2*$e+1,Pt=15,Ii=16,Eo=7,sn=256,Fr=16,jr=17,Pr=18,Ki=new Uint8Array([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0]),Ye=new Uint8Array([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13]),Ao=new Uint8Array([0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7]),Hr=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),So=512,kt=Array(($e+2)*2);he(kt);var Ae=Array(se*2);he(Ae);var Te=Array(So);he(Te);var Le=Array(vo-ko+1);he(Le);var on=Array(nn);he(on);var Je=Array(se);he(Je);function Ui(t,i,e,r,n){this.static_tree=t,this.extra_bits=i,this.extra_base=e,this.elems=r,this.max_length=n,this.has_stree=t&&t.length}var Zr,Xr,Wr;function Ci(t,i){this.dyn_tree=t,this.max_code=0,this.stat_desc=i}var Kr=(t)=>t<256?Te[t]:Te[256+(t>>>7)],Ne=(t,i)=>{t.pending_buf[t.pending++]=i&255,t.pending_buf[t.pending++]=i>>>8&255},W=(t,i,e)=>{if(t.bi_valid>Ii-e)t.bi_buf|=i<<t.bi_valid&65535,Ne(t,t.bi_buf),t.bi_buf=i>>Ii-t.bi_valid,t.bi_valid+=e-Ii;else t.bi_buf|=i<<t.bi_valid&65535,t.bi_valid+=e},ut=(t,i,e)=>{W(t,e[i*2],e[i*2+1])},Gr=(t,i)=>{let e=0;do e|=t&1,t>>>=1,e<<=1;while(--i>0);return e>>>1},Oo=(t)=>{if(t.bi_valid===16)Ne(t,t.bi_buf),t.bi_buf=0,t.bi_valid=0;else if(t.bi_valid>=8)t.pending_buf[t.pending++]=t.bi_buf&255,t.bi_buf>>=8,t.bi_valid-=8},$o=(t,i)=>{let{dyn_tree:e,max_code:r}=i,n=i.stat_desc.static_tree,s=i.stat_desc.has_stree,a=i.stat_desc.extra_bits,l=i.stat_desc.extra_base,c=i.stat_desc.max_length,o,h,d,u,f,p,y=0;for(u=0;u<=Pt;u++)t.bl_count[u]=0;e[t.heap[t.heap_max]*2+1]=0;for(o=t.heap_max+1;o<zr;o++){if(h=t.heap[o],u=e[e[h*2+1]*2+1]+1,u>c)u=c,y++;if(e[h*2+1]=u,h>r)continue;if(t.bl_count[u]++,f=0,h>=l)f=a[h-l];if(p=e[h*2],t.opt_len+=p*(u+f),s)t.static_len+=p*(n[h*2+1]+f)}if(y===0)return;do{u=c-1;while(t.bl_count[u]===0)u--;t.bl_count[u]--,t.bl_count[u+1]+=2,t.bl_count[c]--,y-=2}while(y>0);for(u=c;u!==0;u--){h=t.bl_count[u];while(h!==0){if(d=t.heap[--o],d>r)continue;if(e[d*2+1]!==u)t.opt_len+=(u-e[d*2+1])*e[d*2],e[d*2+1]=u;h--}}},Vr=(t,i,e)=>{let r=Array(Pt+1),n=0,s,a;for(s=1;s<=Pt;s++)n=n+e[s-1]<<1,r[s]=n;for(a=0;a<=i;a++){let l=t[a*2+1];if(l===0)continue;t[a*2]=Gr(r[l]++,l)}},To=()=>{let t,i,e,r,n,s=Array(Pt+1);e=0;for(r=0;r<nn-1;r++){on[r]=e;for(t=0;t<1<<Ki[r];t++)Le[e++]=r}Le[e-1]=r,n=0;for(r=0;r<16;r++){Je[r]=n;for(t=0;t<1<<Ye[r];t++)Te[n++]=r}n>>=7;for(;r<se;r++){Je[r]=n<<7;for(t=0;t<1<<Ye[r]-7;t++)Te[256+n++]=r}for(i=0;i<=Pt;i++)s[i]=0;t=0;while(t<=143)kt[t*2+1]=8,t++,s[8]++;while(t<=255)kt[t*2+1]=9,t++,s[9]++;while(t<=279)kt[t*2+1]=7,t++,s[7]++;while(t<=287)kt[t*2+1]=8,t++,s[8]++;Vr(kt,$e+1,s);for(t=0;t<se;t++)Ae[t*2+1]=5,Ae[t*2]=Gr(t,5);Zr=new Ui(kt,Ki,Ce+1,$e,Pt),Xr=new Ui(Ae,Ye,0,se,Pt),Wr=new Ui([],Ao,0,rn,Eo)},Yr=(t)=>{let i;for(i=0;i<$e;i++)t.dyn_ltree[i*2]=0;for(i=0;i<se;i++)t.dyn_dtree[i*2]=0;for(i=0;i<rn;i++)t.bl_tree[i*2]=0;t.dyn_ltree[sn*2]=1,t.opt_len=t.static_len=0,t.sym_next=t.matches=0},Jr=(t)=>{if(t.bi_valid>8)Ne(t,t.bi_buf);else if(t.bi_valid>0)t.pending_buf[t.pending++]=t.bi_buf;t.bi_buf=0,t.bi_valid=0},qn=(t,i,e,r)=>{let n=i*2,s=e*2;return t[n]<t[s]||t[n]===t[s]&&r[i]<=r[e]},Bi=(t,i,e)=>{let r=t.heap[e],n=e<<1;while(n<=t.heap_len){if(n<t.heap_len&&qn(i,t.heap[n+1],t.heap[n],t.depth))n++;if(qn(i,r,t.heap[n],t.depth))break;t.heap[e]=t.heap[n],e=n,n<<=1}t.heap[e]=r},Qn=(t,i,e)=>{let r,n,s=0,a,l;if(t.sym_next!==0)do if(r=t.pending_buf[t.sym_buf+s++]&255,r+=(t.pending_buf[t.sym_buf+s++]&255)<<8,n=t.pending_buf[t.sym_buf+s++],r===0)ut(t,n,i);else{if(a=Le[n],ut(t,a+Ce+1,i),l=Ki[a],l!==0)n-=on[a],W(t,n,l);if(r--,a=Kr(r),ut(t,a,e),l=Ye[a],l!==0)r-=Je[a],W(t,r,l)}while(s<t.sym_next);ut(t,sn,i)},Gi=(t,i)=>{let e=i.dyn_tree,r=i.stat_desc.static_tree,n=i.stat_desc.has_stree,s=i.stat_desc.elems,a,l,c=-1,o;t.heap_len=0,t.heap_max=zr;for(a=0;a<s;a++)if(e[a*2]!==0)t.heap[++t.heap_len]=c=a,t.depth[a]=0;else e[a*2+1]=0;while(t.heap_len<2)if(o=t.heap[++t.heap_len]=c<2?++c:0,e[o*2]=1,t.depth[o]=0,t.opt_len--,n)t.static_len-=r[o*2+1];i.max_code=c;for(a=t.heap_len>>1;a>=1;a--)Bi(t,e,a);o=s;do a=t.heap[1],t.heap[1]=t.heap[t.heap_len--],Bi(t,e,1),l=t.heap[1],t.heap[--t.heap_max]=a,t.heap[--t.heap_max]=l,e[o*2]=e[a*2]+e[l*2],t.depth[o]=(t.depth[a]>=t.depth[l]?t.depth[a]:t.depth[l])+1,e[a*2+1]=e[l*2+1]=o,t.heap[1]=o++,Bi(t,e,1);while(t.heap_len>=2);t.heap[--t.heap_max]=t.heap[1],$o(t,i),Vr(e,c,t.bl_count)},tr=(t,i,e)=>{let r,n=-1,s,a=i[1],l=0,c=7,o=4;if(a===0)c=138,o=3;i[(e+1)*2+1]=65535;for(r=0;r<=e;r++){if(s=a,a=i[(r+1)*2+1],++l<c&&s===a)continue;else if(l<o)t.bl_tree[s*2]+=l;else if(s!==0){if(s!==n)t.bl_tree[s*2]++;t.bl_tree[Fr*2]++}else if(l<=10)t.bl_tree[jr*2]++;else t.bl_tree[Pr*2]++;if(l=0,n=s,a===0)c=138,o=3;else if(s===a)c=6,o=3;else c=7,o=4}},er=(t,i,e)=>{let r,n=-1,s,a=i[1],l=0,c=7,o=4;if(a===0)c=138,o=3;for(r=0;r<=e;r++){if(s=a,a=i[(r+1)*2+1],++l<c&&s===a)continue;else if(l<o)do ut(t,s,t.bl_tree);while(--l!==0);else if(s!==0){if(s!==n)ut(t,s,t.bl_tree),l--;ut(t,Fr,t.bl_tree),W(t,l-3,2)}else if(l<=10)ut(t,jr,t.bl_tree),W(t,l-3,3);else ut(t,Pr,t.bl_tree),W(t,l-11,7);if(l=0,n=s,a===0)c=138,o=3;else if(s===a)c=6,o=3;else c=7,o=4}},Lo=(t)=>{let i;tr(t,t.dyn_ltree,t.l_desc.max_code),tr(t,t.dyn_dtree,t.d_desc.max_code),Gi(t,t.bl_desc);for(i=rn-1;i>=3;i--)if(t.bl_tree[Hr[i]*2+1]!==0)break;return t.opt_len+=3*(i+1)+5+5+4,i},No=(t,i,e,r)=>{let n;W(t,i-257,5),W(t,e-1,5),W(t,r-4,4);for(n=0;n<r;n++)W(t,t.bl_tree[Hr[n]*2+1],3);er(t,t.dyn_ltree,i-1),er(t,t.dyn_dtree,e-1)},Ro=(t)=>{let i=4093624447,e;for(e=0;e<=31;e++,i>>>=1)if(i&1&&t.dyn_ltree[e*2]!==0)return 0;if(t.dyn_ltree[18]!==0||t.dyn_ltree[20]!==0||t.dyn_ltree[26]!==0)return 1;for(e=32;e<Ce;e++)if(t.dyn_ltree[e*2]!==0)return 1;return 0},ir=!1,Io=(t)=>{if(!ir)To(),ir=!0;t.l_desc=new Ci(t.dyn_ltree,Zr),t.d_desc=new Ci(t.dyn_dtree,Xr),t.bl_desc=new Ci(t.bl_tree,Wr),t.bi_buf=0,t.bi_valid=0,Yr(t)},qr=(t,i,e,r)=>{if(W(t,(yo<<1)+(r?1:0),3),Jr(t),Ne(t,e),Ne(t,~e),e)t.pending_buf.set(t.window.subarray(i,i+e),t.pending);t.pending+=e},Uo=(t)=>{W(t,Dr<<1,3),ut(t,sn,kt),Oo(t)},Co=(t,i,e,r)=>{let n,s,a=0;if(t.level>0){if(t.strm.data_type===2)t.strm.data_type=Ro(t);if(Gi(t,t.l_desc),Gi(t,t.d_desc),a=Lo(t),n=t.opt_len+3+7>>>3,s=t.static_len+3+7>>>3,s<=n)n=s}else n=s=e+5;if(e+4<=n&&i!==-1)qr(t,i,e,r);else if(t.strategy===4||s===n)W(t,(Dr<<1)+(r?1:0),3),Qn(t,kt,Ae);else W(t,(bo<<1)+(r?1:0),3),No(t,t.l_desc.max_code+1,t.d_desc.max_code+1,a+1),Qn(t,t.dyn_ltree,t.dyn_dtree);if(Yr(t),r)Jr(t)},Bo=(t,i,e)=>{if(t.pending_buf[t.sym_buf+t.sym_next++]=i,t.pending_buf[t.sym_buf+t.sym_next++]=i>>8,t.pending_buf[t.sym_buf+t.sym_next++]=e,i===0)t.dyn_ltree[e*2]++;else t.matches++,i--,t.dyn_ltree[(Le[e]+Ce+1)*2]++,t.dyn_dtree[Kr(i)*2]++;return t.sym_next===t.sym_end},Mo=Io,Do=qr,zo=Co,Fo=Bo,jo=Uo,Po={_tr_init:Mo,_tr_stored_block:Do,_tr_flush_block:zo,_tr_tally:Fo,_tr_align:jo},Ho=(t,i,e,r)=>{let n=t&65535|0,s=t>>>16&65535|0,a=0;while(e!==0){a=e>2000?2000:e,e-=a;do n=n+i[r++]|0,s=s+n|0;while(--a);n%=65521,s%=65521}return n|s<<16|0},Re=Ho,Zo=()=>{let t,i=[];for(var e=0;e<256;e++){t=e;for(var r=0;r<8;r++)t=t&1?3988292384^t>>>1:t>>>1;i[e]=t}return i},Xo=new Uint32Array(Zo()),Wo=(t,i,e,r)=>{let n=Xo,s=r+e;t^=-1;for(let a=r;a<s;a++)t=t>>>8^n[(t^i[a])&255];return t^-1},M=Wo,Xt={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"},ce={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_MEM_ERROR:-4,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8},{_tr_init:Ko,_tr_stored_block:Vi,_tr_flush_block:Go,_tr_tally:At,_tr_align:Vo}=Po,{Z_NO_FLUSH:St,Z_PARTIAL_FLUSH:Yo,Z_FULL_FLUSH:Jo,Z_FINISH:et,Z_BLOCK:nr,Z_OK:j,Z_STREAM_END:rr,Z_STREAM_ERROR:dt,Z_DATA_ERROR:qo,Z_BUF_ERROR:Mi,Z_DEFAULT_COMPRESSION:Qo,Z_FILTERED:ta,Z_HUFFMAN_ONLY:Xe,Z_RLE:ea,Z_FIXED:ia,Z_DEFAULT_STRATEGY:na,Z_UNKNOWN:ra,Z_DEFLATED:ti}=ce,sa=9,oa=15,aa=8,la=29,ha=256,Yi=ha+1+la,ca=30,fa=19,ua=2*Yi+1,da=15,T=3,Et=258,pt=Et+T+1,pa=32,ae=42,an=57,Ji=69,qi=73,Qi=91,tn=103,Ht=113,ve=666,H=1,fe=2,Wt=3,ue=4,_a=3,Zt=(t,i)=>(t.msg=Xt[i],i),sr=(t)=>t*2-(t>4?9:0),vt=(t)=>{let i=t.length;while(--i>=0)t[i]=0},ga=(t)=>{let i,e,r,n=t.w_size;i=t.hash_size,r=i;do e=t.head[--r],t.head[r]=e>=n?e-n:0;while(--i);i=n,r=i;do e=t.prev[--r],t.prev[r]=e>=n?e-n:0;while(--i)},ln=(t,i,e)=>(i<<t.hash_shift^e)&t.hash_mask,Kt=(t,i)=>{let e;if(t.legacy_hash)e=t.ins_h=ln(t,t.ins_h,t.window[i+T-1]);else{let n=t.window,s=n[i]|n[i+1]<<8|n[i+2]<<16|n[i+3]<<24;e=t.ins_h=Math.imul(s,66521)+66521>>>16&t.hash_mask}let r=t.prev[i&t.w_mask]=t.head[e];return t.head[e]=i,r},Y=(t)=>{let i=t.state,e=i.pending;if(e>t.avail_out)e=t.avail_out;if(e===0)return;if(t.output.set(i.pending_buf.subarray(i.pending_out,i.pending_out+e),t.next_out),t.next_out+=e,i.pending_out+=e,t.total_out+=e,t.avail_out-=e,i.pending-=e,i.pending===0)i.pending_out=0},J=(t,i)=>{Go(t,t.block_start>=0?t.block_start:-1,t.strstart-t.block_start,i),t.block_start=t.strstart,Y(t.strm)},N=(t,i)=>{t.pending_buf[t.pending++]=i},ke=(t,i)=>{t.pending_buf[t.pending++]=i>>>8&255,t.pending_buf[t.pending++]=i&255},en=(t,i,e,r)=>{let n=t.avail_in;if(n>r)n=r;if(n===0)return 0;if(t.avail_in-=n,i.set(t.input.subarray(t.next_in,t.next_in+n),e),t.state.wrap===1)t.adler=Re(t.adler,i,n,e);else if(t.state.wrap===2)t.adler=M(t.adler,i,n,e);return t.next_in+=n,t.total_in+=n,n},Qr=(t,i)=>{let{max_chain_length:e,strstart:r}=t,n,s,{prev_length:a,nice_match:l}=t,c=t.strstart>t.w_size-pt?t.strstart-(t.w_size-pt):0,{window:o,w_mask:h,prev:d}=t,u=t.strstart+Et,f=o[r+a-1],p=o[r+a];if(t.prev_length>=t.good_match)e>>=2;if(l>t.lookahead)l=t.lookahead;do{if(n=i,o[n+a]!==p||o[n+a-1]!==f||o[n]!==o[r]||o[++n]!==o[r+1])continue;r+=2,n++;do;while(o[++r]===o[++n]&&o[++r]===o[++n]&&o[++r]===o[++n]&&o[++r]===o[++n]&&o[++r]===o[++n]&&o[++r]===o[++n]&&o[++r]===o[++n]&&o[++r]===o[++n]&&r<u);if(s=Et-(u-r),r=u-Et,s>a){if(t.match_start=i,a=s,s>=l)break;f=o[r+a-1],p=o[r+a]}}while((i=d[i&h])>c&&--e!==0);if(a<=t.lookahead)return a;return t.lookahead},le=(t)=>{let i=t.w_size,e,r,n;do{if(r=t.window_size-t.lookahead-t.strstart,t.strstart>=i+(i-pt)){if(t.window.set(t.window.subarray(i,i+i-r),0),t.match_start-=i,t.strstart-=i,t.block_start-=i,t.insert>t.strstart)t.insert=t.strstart;ga(t),r+=i}if(t.strm.avail_in===0)break;if(e=en(t.strm,t.window,t.strstart+t.lookahead,r),t.lookahead+=e,!t.legacy_hash){if(t.lookahead+t.insert>T){n=t.strstart-t.insert;while(t.insert)if(Kt(t,n),n++,t.insert--,t.lookahead+t.insert<=T)break}}else if(t.lookahead+t.insert>=T){n=t.strstart-t.insert,t.ins_h=t.window[n],t.ins_h=ln(t,t.ins_h,t.window[n+1]);while(t.insert)if(Kt(t,n),n++,t.insert--,t.lookahead+t.insert<T)break}}while(t.lookahead<pt&&t.strm.avail_in!==0)},ts=(t,i)=>{let e=t.pending_buf_size-5>t.w_size?t.w_size:t.pending_buf_size-5,r,n,s,a=0,l=t.strm.avail_in;do{if(r=65535,s=t.bi_valid+42>>3,t.strm.avail_out<s)break;if(s=t.strm.avail_out-s,n=t.strstart-t.block_start,r>n+t.strm.avail_in)r=n+t.strm.avail_in;if(r>s)r=s;if(r<e&&(r===0&&i!==et||i===St||r!==n+t.strm.avail_in))break;if(a=i===et&&r===n+t.strm.avail_in?1:0,Vi(t,0,0,a),t.pending_buf[t.pending-4]=r,t.pending_buf[t.pending-3]=r>>8,t.pending_buf[t.pending-2]=~r,t.pending_buf[t.pending-1]=~r>>8,Y(t.strm),n){if(n>r)n=r;t.strm.output.set(t.window.subarray(t.block_start,t.block_start+n),t.strm.next_out),t.strm.next_out+=n,t.strm.avail_out-=n,t.strm.total_out+=n,t.block_start+=n,r-=n}if(r)en(t.strm,t.strm.output,t.strm.next_out,r),t.strm.next_out+=r,t.strm.avail_out-=r,t.strm.total_out+=r}while(a===0);if(l-=t.strm.avail_in,l){if(l>=t.w_size)t.matches=2,t.window.set(t.strm.input.subarray(t.strm.next_in-t.w_size,t.strm.next_in),0),t.strstart=t.w_size,t.insert=t.strstart;else{if(t.window_size-t.strstart<=l){if(t.strstart-=t.w_size,t.window.set(t.window.subarray(t.w_size,t.w_size+t.strstart),0),t.matches<2)t.matches++;if(t.insert>t.strstart)t.insert=t.strstart}t.window.set(t.strm.input.subarray(t.strm.next_in-l,t.strm.next_in),t.strstart),t.strstart+=l,t.insert+=l>t.w_size-t.insert?t.w_size-t.insert:l}t.block_start=t.strstart}if(t.high_water<t.strstart)t.high_water=t.strstart;if(a)return ue;if(i!==St&&i!==et&&t.strm.avail_in===0&&t.strstart===t.block_start)return fe;if(s=t.window_size-t.strstart,t.strm.avail_in>s&&t.block_start>=t.w_size){if(t.block_start-=t.w_size,t.strstart-=t.w_size,t.window.set(t.window.subarray(t.w_size,t.w_size+t.strstart),0),t.matches<2)t.matches++;if(s+=t.w_size,t.insert>t.strstart)t.insert=t.strstart}if(s>t.strm.avail_in)s=t.strm.avail_in;if(s)en(t.strm,t.window,t.strstart,s),t.strstart+=s,t.insert+=s>t.w_size-t.insert?t.w_size-t.insert:s;if(t.high_water<t.strstart)t.high_water=t.strstart;if(s=t.bi_valid+42>>3,s=t.pending_buf_size-s>65535?65535:t.pending_buf_size-s,e=s>t.w_size?t.w_size:s,n=t.strstart-t.block_start,n>=e||(n||i===et)&&i!==St&&t.strm.avail_in===0&&n<=s)r=n>s?s:n,a=i===et&&t.strm.avail_in===0&&r===n?1:0,Vi(t,t.block_start,r,a),t.block_start+=r,Y(t.strm);return a?Wt:H},Di=(t,i)=>{let e,r;for(;;){if(t.lookahead<pt){if(le(t),t.lookahead<pt&&i===St)return H;if(t.lookahead===0)break}if(e=0,t.lookahead>=T)e=Kt(t,t.strstart);if(e!==0&&t.strstart-e<=t.w_size-pt)t.match_length=Qr(t,e);if(t.match_length>=T){if(r=At(t,t.strstart-t.match_start,t.match_length-T),t.lookahead-=t.match_length,t.match_length<=t.max_lazy_match&&t.lookahead>=T){t.match_length--;do t.strstart++,e=Kt(t,t.strstart);while(--t.match_length!==0);t.strstart++}else if(t.strstart+=t.match_length,t.match_length=0,t.legacy_hash)t.ins_h=t.window[t.strstart],t.ins_h=ln(t,t.ins_h,t.window[t.strstart+1])}else r=At(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++;if(r){if(J(t,!1),t.strm.avail_out===0)return H}}if(t.insert=t.strstart<T-1?t.strstart:T-1,i===et){if(J(t,!0),t.strm.avail_out===0)return Wt;return ue}if(t.sym_next){if(J(t,!1),t.strm.avail_out===0)return H}return fe},ne=(t,i)=>{let e,r,n;for(;;){if(t.lookahead<pt){if(le(t),t.lookahead<pt&&i===St)return H;if(t.lookahead===0)break}if(e=0,t.lookahead>=T)e=Kt(t,t.strstart);if(t.prev_length=t.match_length,t.prev_match=t.match_start,t.match_length=T-1,e!==0&&t.prev_length<t.max_lazy_match&&t.strstart-e<=t.w_size-pt){if(t.match_length=Qr(t,e),t.match_length<=5&&(t.strategy===ta||t.match_length===T&&t.strstart-t.match_start>4096))t.match_length=T-1}if(t.prev_length>=T&&t.match_length<=t.prev_length){n=t.strstart+t.lookahead-T,r=At(t,t.strstart-1-t.prev_match,t.prev_length-T),t.lookahead-=t.prev_length-1,t.prev_length-=2;do if(++t.strstart<=n)e=Kt(t,t.strstart);while(--t.prev_length!==0);if(t.match_available=0,t.match_length=T-1,t.strstart++,r){if(J(t,!1),t.strm.avail_out===0)return H}}else if(t.match_available){if(r=At(t,0,t.window[t.strstart-1]),r)J(t,!1);if(t.strstart++,t.lookahead--,t.strm.avail_out===0)return H}else t.match_available=1,t.strstart++,t.lookahead--}if(t.match_available)r=At(t,0,t.window[t.strstart-1]),t.match_available=0;if(t.insert=t.strstart<T-1?t.strstart:T-1,i===et){if(J(t,!0),t.strm.avail_out===0)return Wt;return ue}if(t.sym_next){if(J(t,!1),t.strm.avail_out===0)return H}return fe},ma=(t,i)=>{let e,r,n,s,a=t.window;for(;;){if(t.lookahead<=Et){if(le(t),t.lookahead<=Et&&i===St)return H;if(t.lookahead===0)break}if(t.match_length=0,t.lookahead>=T&&t.strstart>0){if(n=t.strstart-1,r=a[n],r===a[++n]&&r===a[++n]&&r===a[++n]){s=t.strstart+Et;do;while(r===a[++n]&&r===a[++n]&&r===a[++n]&&r===a[++n]&&r===a[++n]&&r===a[++n]&&r===a[++n]&&r===a[++n]&&n<s);if(t.match_length=Et-(s-n),t.match_length>t.lookahead)t.match_length=t.lookahead}}if(t.match_length>=T)e=At(t,1,t.match_length-T),t.lookahead-=t.match_length,t.strstart+=t.match_length,t.match_length=0;else e=At(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++;if(e){if(J(t,!1),t.strm.avail_out===0)return H}}if(t.insert=0,i===et){if(J(t,!0),t.strm.avail_out===0)return Wt;return ue}if(t.sym_next){if(J(t,!1),t.strm.avail_out===0)return H}return fe},xa=(t,i)=>{let e;for(;;){if(t.lookahead===0){if(le(t),t.lookahead===0){if(i===St)return H;break}}if(t.match_length=0,e=At(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++,e){if(J(t,!1),t.strm.avail_out===0)return H}}if(t.insert=0,i===et){if(J(t,!0),t.strm.avail_out===0)return Wt;return ue}if(t.sym_next){if(J(t,!1),t.strm.avail_out===0)return H}return fe};function ct(t,i,e,r,n){this.good_length=t,this.max_lazy=i,this.nice_length=e,this.max_chain=r,this.func=n}var Ee=[new ct(0,0,0,0,ts),new ct(4,4,8,4,Di),new ct(4,5,16,8,Di),new ct(4,6,32,32,Di),new ct(4,4,16,16,ne),new ct(8,16,32,32,ne),new ct(8,16,128,128,ne),new ct(8,32,128,256,ne),new ct(32,128,258,1024,ne),new ct(32,258,258,4096,ne)],wa=(t)=>{t.window_size=2*t.w_size,vt(t.head),t.max_lazy_match=Ee[t.level].max_lazy,t.good_match=Ee[t.level].good_length,t.nice_match=Ee[t.level].nice_length,t.max_chain_length=Ee[t.level].max_chain,t.strstart=0,t.block_start=0,t.lookahead=0,t.insert=0,t.match_length=t.prev_length=T-1,t.match_available=0,t.ins_h=0};function ya(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=ti,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.legacy_hash=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new Uint16Array(ua*2),this.dyn_dtree=new Uint16Array((2*ca+1)*2),this.bl_tree=new Uint16Array((2*fa+1)*2),vt(this.dyn_ltree),vt(this.dyn_dtree),vt(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new Uint16Array(da+1),this.heap=new Uint16Array(2*Yi+1),vt(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new Uint16Array(2*Yi+1),vt(this.depth),this.sym_buf=0,this.lit_bufsize=0,this.sym_next=0,this.sym_end=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}var Be=(t)=>{if(!t)return 1;let i=t.state;if(!i||i.strm!==t||i.status!==ae&&i.status!==an&&i.status!==Ji&&i.status!==qi&&i.status!==Qi&&i.status!==tn&&i.status!==Ht&&i.status!==ve)return 1;return 0},es=(t)=>{if(Be(t))return Zt(t,dt);t.total_in=t.total_out=0,t.data_type=ra;let i=t.state;if(i.pending=0,i.pending_out=0,i.wrap<0)i.wrap=-i.wrap;return i.status=i.wrap===2?an:i.wrap?ae:Ht,t.adler=i.wrap===2?0:1,i.last_flush=-2,Ko(i),j},is=(t)=>{let i=es(t);if(i===j)wa(t.state);return i},ba=(t,i)=>{if(Be(t)||t.state.wrap!==2)return dt;return t.state.gzhead=i,j},ns=(t,i,e,r,n,s,a)=>{if(!t)return dt;let l=1;if(i===Qo)i=6;if(r<0)l=0,r=-r;else if(r>15)l=2,r-=16;if(n<1||n>sa||e!==ti||r<8||r>15||i<0||i>9||s<0||s>ia||r===8&&l!==1)return Zt(t,dt);if(r===8)r=9;let c=new ya;if(t.state=c,c.strm=t,c.status=ae,c.wrap=l,c.gzhead=null,c.w_bits=r,c.w_size=1<<c.w_bits,c.w_mask=c.w_size-1,c.legacy_hash=a?1:0,c.hash_bits=n+7,!c.legacy_hash&&c.hash_bits<15)c.hash_bits=15;return c.hash_size=1<<c.hash_bits,c.hash_mask=c.hash_size-1,c.hash_shift=~~((c.hash_bits+T-1)/T),c.window=new Uint8Array(c.w_size*2),c.head=new Uint16Array(c.hash_size),c.prev=new Uint16Array(c.w_size),c.lit_bufsize=1<<n+6,c.pending_buf_size=c.lit_bufsize*4,c.pending_buf=new Uint8Array(c.pending_buf_size),c.sym_buf=c.lit_bufsize,c.sym_end=(c.lit_bufsize-1)*3,c.level=i,c.strategy=s,c.method=e,is(t)},ka=(t,i)=>ns(t,i,ti,oa,aa,na),va=(t,i)=>{if(Be(t)||i>nr||i<0)return t?Zt(t,dt):dt;let e=t.state;if(!t.output||t.avail_in!==0&&!t.input||e.status===ve&&i!==et)return Zt(t,t.avail_out===0?Mi:dt);let r=e.last_flush;if(e.last_flush=i,e.pending!==0){if(Y(t),t.avail_out===0)return e.last_flush=-1,j}else if(t.avail_in===0&&sr(i)<=sr(r)&&i!==et)return Zt(t,Mi);if(e.status===ve&&t.avail_in!==0)return Zt(t,Mi);if(e.status===ae&&e.wrap===0)e.status=Ht;if(e.status===ae){let n=ti+(e.w_bits-8<<4)<<8,s=-1;if(e.strategy>=Xe||e.level<2)s=0;else if(e.level<6)s=1;else if(e.level===6)s=2;else s=3;if(n|=s<<6,e.strstart!==0)n|=pa;if(n+=31-n%31,ke(e,n),e.strstart!==0)ke(e,t.adler>>>16),ke(e,t.adler&65535);if(t.adler=1,e.status=Ht,Y(t),e.pending!==0)return e.last_flush=-1,j}if(e.status===an)if(t.adler=0,N(e,31),N(e,139),N(e,8),!e.gzhead){if(N(e,0),N(e,0),N(e,0),N(e,0),N(e,0),N(e,e.level===9?2:e.strategy>=Xe||e.level<2?4:0),N(e,_a),e.status=Ht,Y(t),e.pending!==0)return e.last_flush=-1,j}else{if(N(e,(e.gzhead.text?1:0)+(e.gzhead.hcrc?2:0)+(!e.gzhead.extra?0:4)+(!e.gzhead.name?0:8)+(!e.gzhead.comment?0:16)),N(e,e.gzhead.time&255),N(e,e.gzhead.time>>8&255),N(e,e.gzhead.time>>16&255),N(e,e.gzhead.time>>24&255),N(e,e.level===9?2:e.strategy>=Xe||e.level<2?4:0),N(e,e.gzhead.os&255),e.gzhead.extra&&e.gzhead.extra.length)N(e,e.gzhead.extra.length&255),N(e,e.gzhead.extra.length>>8&255);if(e.gzhead.hcrc)t.adler=M(t.adler,e.pending_buf,e.pending,0);e.gzindex=0,e.status=Ji}if(e.status===Ji){if(e.gzhead.extra){let n=e.pending,s=(e.gzhead.extra.length&65535)-e.gzindex;while(e.pending+s>e.pending_buf_size){let l=e.pending_buf_size-e.pending;if(e.pending_buf.set(e.gzhead.extra.subarray(e.gzindex,e.gzindex+l),e.pending),e.pending=e.pending_buf_size,e.gzhead.hcrc&&e.pending>n)t.adler=M(t.adler,e.pending_buf,e.pending-n,n);if(e.gzindex+=l,Y(t),e.pending!==0)return e.last_flush=-1,j;n=0,s-=l}let a=new Uint8Array(e.gzhead.extra);if(e.pending_buf.set(a.subarray(e.gzindex,e.gzindex+s),e.pending),e.pending+=s,e.gzhead.hcrc&&e.pending>n)t.adler=M(t.adler,e.pending_buf,e.pending-n,n);e.gzindex=0}e.status=qi}if(e.status===qi){if(e.gzhead.name){let n=e.pending,s;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>n)t.adler=M(t.adler,e.pending_buf,e.pending-n,n);if(Y(t),e.pending!==0)return e.last_flush=-1,j;n=0}if(e.gzindex<e.gzhead.name.length)s=e.gzhead.name.charCodeAt(e.gzindex++)&255;else s=0;N(e,s)}while(s!==0);if(e.gzhead.hcrc&&e.pending>n)t.adler=M(t.adler,e.pending_buf,e.pending-n,n);e.gzindex=0}e.status=Qi}if(e.status===Qi){if(e.gzhead.comment){let n=e.pending,s;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>n)t.adler=M(t.adler,e.pending_buf,e.pending-n,n);if(Y(t),e.pending!==0)return e.last_flush=-1,j;n=0}if(e.gzindex<e.gzhead.comment.length)s=e.gzhead.comment.charCodeAt(e.gzindex++)&255;else s=0;N(e,s)}while(s!==0);if(e.gzhead.hcrc&&e.pending>n)t.adler=M(t.adler,e.pending_buf,e.pending-n,n)}e.status=tn}if(e.status===tn){if(e.gzhead.hcrc){if(e.pending+2>e.pending_buf_size){if(Y(t),e.pending!==0)return e.last_flush=-1,j}N(e,t.adler&255),N(e,t.adler>>8&255),t.adler=0}if(e.status=Ht,Y(t),e.pending!==0)return e.last_flush=-1,j}if(t.avail_in!==0||e.lookahead!==0||i!==St&&e.status!==ve){let n=e.level===0?ts(e,i):e.strategy===Xe?xa(e,i):e.strategy===ea?ma(e,i):Ee[e.level].func(e,i);if(n===Wt||n===ue)e.status=ve;if(n===H||n===Wt){if(t.avail_out===0)e.last_flush=-1;return j}if(n===fe){if(i===Yo)Vo(e);else if(i!==nr){if(Vi(e,0,0,!1),i===Jo){if(vt(e.head),e.lookahead===0)e.strstart=0,e.block_start=0,e.insert=0}}if(Y(t),t.avail_out===0)return e.last_flush=-1,j}}if(i!==et)return j;if(e.wrap<=0)return rr;if(e.wrap===2)N(e,t.adler&255),N(e,t.adler>>8&255),N(e,t.adler>>16&255),N(e,t.adler>>24&255),N(e,t.total_in&255),N(e,t.total_in>>8&255),N(e,t.total_in>>16&255),N(e,t.total_in>>24&255);else ke(e,t.adler>>>16),ke(e,t.adler&65535);if(Y(t),e.wrap>0)e.wrap=-e.wrap;return e.pending!==0?j:rr},Ea=(t)=>{if(Be(t))return dt;let i=t.state.status;return t.state=null,i===Ht?Zt(t,qo):j},Aa=(t,i)=>{let e=i.length;if(Be(t))return dt;let r=t.state,n=r.wrap;if(n===2||n===1&&r.status!==ae||r.lookahead)return dt;if(n===1)t.adler=Re(t.adler,i,e,0);if(r.wrap=0,e>=r.w_size){if(n===0)vt(r.head),r.strstart=0,r.block_start=0,r.insert=0;let c=new Uint8Array(r.w_size);c.set(i.subarray(e-r.w_size,e),0),i=c,e=r.w_size}let{avail_in:s,next_in:a,input:l}=t;t.avail_in=e,t.next_in=0,t.input=i,le(r);while(r.lookahead>=T){let c=r.strstart,o=r.lookahead-(T-1);do Kt(r,c),c++;while(--o);r.strstart=c,r.lookahead=T-1,le(r)}return r.strstart+=r.lookahead,r.block_start=r.strstart,r.insert=r.lookahead,r.lookahead=0,r.match_length=r.prev_length=T-1,r.match_available=0,t.next_in=a,t.input=l,t.avail_in=s,r.wrap=n,j},Sa=ka,Oa=ns,$a=is,Ta=es,La=ba,Na=va,Ra=Ea,Ia=Aa,Ua="pako deflate (from Nodeca project)",Se={deflateInit:Sa,deflateInit2:Oa,deflateReset:$a,deflateResetKeep:Ta,deflateSetHeader:La,deflate:Na,deflateEnd:Ra,deflateSetDictionary:Ia,deflateInfo:Ua},Ca=(t,i)=>Object.prototype.hasOwnProperty.call(t,i),Ba=function(t){let i=Array.prototype.slice.call(arguments,1);while(i.length){let e=i.shift();if(!e)continue;if(typeof e!=="object")throw TypeError(e+"must be non-object");for(let r in e)if(Ca(e,r))t[r]=e[r]}return t},Ma=(t)=>{let i=0;for(let r=0,n=t.length;r<n;r++)i+=t[r].length;let e=new Uint8Array(i);for(let r=0,n=0,s=t.length;r<s;r++){let a=t[r];e.set(a,n),n+=a.length}return e},ei={assign:Ba,flattenChunks:Ma},rs=!0;try{String.fromCharCode.apply(null,new Uint8Array(1))}catch(t){rs=!1}var Ie=new Uint8Array(256);for(let t=0;t<256;t++)Ie[t]=t>=252?6:t>=248?5:t>=240?4:t>=224?3:t>=192?2:1;Ie[254]=Ie[255]=1;var Da=(t)=>{if(typeof TextEncoder==="function"&&TextEncoder.prototype.encode)return new TextEncoder().encode(t);let i,e,r,n,s,a=t.length,l=0;for(n=0;n<a;n++){if(e=t.charCodeAt(n),(e&64512)===55296&&n+1<a){if(r=t.charCodeAt(n+1),(r&64512)===56320)e=65536+(e-55296<<10)+(r-56320),n++}l+=e<128?1:e<2048?2:e<65536?3:4}i=new Uint8Array(l);for(s=0,n=0;s<l;n++){if(e=t.charCodeAt(n),(e&64512)===55296&&n+1<a){if(r=t.charCodeAt(n+1),(r&64512)===56320)e=65536+(e-55296<<10)+(r-56320),n++}if(e<128)i[s++]=e;else if(e<2048)i[s++]=192|e>>>6,i[s++]=128|e&63;else if(e<65536)i[s++]=224|e>>>12,i[s++]=128|e>>>6&63,i[s++]=128|e&63;else i[s++]=240|e>>>18,i[s++]=128|e>>>12&63,i[s++]=128|e>>>6&63,i[s++]=128|e&63}return i},za=(t,i)=>{if(i<65534){if(t.subarray&&rs)return String.fromCharCode.apply(null,t.length===i?t:t.subarray(0,i))}let e="";for(let r=0;r<i;r++)e+=String.fromCharCode(t[r]);return e},Fa=(t,i)=>{let e=i||t.length;if(typeof TextDecoder==="function"&&TextDecoder.prototype.decode)return new TextDecoder().decode(t.subarray(0,i));let r,n,s=Array(e*2);for(n=0,r=0;r<e;){let a=t[r++];if(a<128){s[n++]=a;continue}let l=Ie[a];if(l>4){s[n++]=65533,r+=l-1;continue}a&=l===2?31:l===3?15:7;while(l>1&&r<e)a=a<<6|t[r++]&63,l--;if(l>1){s[n++]=65533;continue}if(a<65536)s[n++]=a;else a-=65536,s[n++]=55296|a>>10&1023,s[n++]=56320|a&1023}return za(s,n)},ja=(t,i)=>{if(i=i||t.length,i>t.length)i=t.length;let e=i-1;while(e>=0&&(t[e]&192)===128)e--;if(e<0)return i;if(e===0)return i;return e+Ie[t[e]]>i?e:i},Ue={string2buf:Da,buf2string:Fa,utf8border:ja};function Pa(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}var ss=Pa,os=Object.prototype.toString,{Z_NO_FLUSH:Ha,Z_SYNC_FLUSH:Za,Z_FULL_FLUSH:Xa,Z_FINISH:Wa,Z_OK:qe,Z_STREAM_END:Ka,Z_DEFAULT_COMPRESSION:Ga,Z_DEFAULT_STRATEGY:Va,Z_DEFLATED:Ya}=ce,Ja={level:Ga,method:Ya,chunkSize:16384,windowBits:15,memLevel:8,strategy:Va,legacyHash:!0};function Me(t){this.options=ei.assign({},Ja,t||{});let i=this.options;if(i.raw&&i.windowBits>0)i.windowBits=-i.windowBits;else if(i.gzip&&i.windowBits>0&&i.windowBits<16)i.windowBits+=16;this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new ss,this.strm.avail_out=0;let e=Se.deflateInit2(this.strm,i.level,i.method,i.windowBits,i.memLevel,i.strategy,i.legacyHash);if(e!==qe)throw Error(Xt[e]);if(i.header)Se.deflateSetHeader(this.strm,i.header);if(i.dictionary){let r;if(typeof i.dictionary==="string")r=Ue.string2buf(i.dictionary);else if(os.call(i.dictionary)==="[object ArrayBuffer]")r=new Uint8Array(i.dictionary);else r=i.dictionary;if(e=Se.deflateSetDictionary(this.strm,r),e!==qe)throw Error(Xt[e]);this._dict_set=!0}}Me.prototype.push=function(t,i){let e=this.strm,r=this.options.chunkSize,n,s;if(this.ended)return!1;if(i===~~i)s=i;else s=i===!0?Wa:Ha;if(typeof t==="string")e.input=Ue.string2buf(t);else if(os.call(t)==="[object ArrayBuffer]")e.input=new Uint8Array(t);else e.input=t;e.next_in=0,e.avail_in=e.input.length;for(;;){if(e.avail_out===0)e.output=new Uint8Array(r),e.next_out=0,e.avail_out=r;if((s===Za||s===Xa)&&e.avail_out<=6){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(n=Se.deflate(e,s),n===Ka){if(e.next_out>0)this.onData(e.output.subarray(0,e.next_out));return n=Se.deflateEnd(this.strm),this.onEnd(n),this.ended=!0,n===qe}if(e.avail_out===0){this.onData(e.output);continue}if(s>0&&e.next_out>0){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(e.avail_in===0)break}return!0};Me.prototype.onData=function(t){this.chunks.push(t)};Me.prototype.onEnd=function(t){if(t===qe)this.result=ei.flattenChunks(this.chunks);this.chunks=[],this.err=t,this.msg=this.strm.msg};function hn(t,i){let e=new Me(i);if(e.push(t,!0),e.err)throw e.msg||Xt[e.err];return e.result}function qa(t,i){return i=i||{},i.raw=!0,hn(t,i)}function Qa(t,i){return i=i||{},i.gzip=!0,hn(t,i)}var tl=Me,el=hn,il=qa,nl=Qa,rl=ce,sl={Deflate:tl,deflate:el,deflateRaw:il,gzip:nl,constants:rl},We=16209,ol=16191,al=function(i,e){let r,n,s,a,l,c,o,h,d,u,f,p,y,m,g,k,x,_,b,S,w,O,A,v,E=i.state;r=i.next_in,A=i.input,n=r+(i.avail_in-5),s=i.next_out,v=i.output,a=s-(e-i.avail_out),l=s+(i.avail_out-257),c=E.dmax,o=E.wsize,h=E.whave,d=E.wnext,u=E.window,f=E.hold,p=E.bits,y=E.lencode,m=E.distcode,g=(1<<E.lenbits)-1,k=(1<<E.distbits)-1;t:do{if(p<15)f+=A[r++]<<p,p+=8,f+=A[r++]<<p,p+=8;x=y[f&g];e:for(;;){if(_=x>>>24,f>>>=_,p-=_,_=x>>>16&255,_===0)v[s++]=x&65535;else if(_&16){if(b=x&65535,_&=15,_){if(p<_)f+=A[r++]<<p,p+=8;b+=f&(1<<_)-1,f>>>=_,p-=_}if(p<15)f+=A[r++]<<p,p+=8,f+=A[r++]<<p,p+=8;x=m[f&k];i:for(;;){if(_=x>>>24,f>>>=_,p-=_,_=x>>>16&255,_&16){if(S=x&65535,_&=15,p<_){if(f+=A[r++]<<p,p+=8,p<_)f+=A[r++]<<p,p+=8}if(S+=f&(1<<_)-1,S>c){i.msg="invalid distance too far back",E.mode=We;break t}if(f>>>=_,p-=_,_=s-a,S>_){if(_=S-_,_>h){if(E.sane){i.msg="invalid distance too far back",E.mode=We;break t}}if(w=0,O=u,d===0){if(w+=o-_,_<b){b-=_;do v[s++]=u[w++];while(--_);w=s-S,O=v}}else if(d<_){if(w+=o+d-_,_-=d,_<b){b-=_;do v[s++]=u[w++];while(--_);if(w=0,d<b){_=d,b-=_;do v[s++]=u[w++];while(--_);w=s-S,O=v}}}else if(w+=d-_,_<b){b-=_;do v[s++]=u[w++];while(--_);w=s-S,O=v}while(b>2)v[s++]=O[w++],v[s++]=O[w++],v[s++]=O[w++],b-=3;if(b){if(v[s++]=O[w++],b>1)v[s++]=O[w++]}}else{w=s-S;do v[s++]=v[w++],v[s++]=v[w++],v[s++]=v[w++],b-=3;while(b>2);if(b){if(v[s++]=v[w++],b>1)v[s++]=v[w++]}}}else if((_&64)===0){x=m[(x&65535)+(f&(1<<_)-1)];continue i}else{i.msg="invalid distance code",E.mode=We;break t}break}}else if((_&64)===0){x=y[(x&65535)+(f&(1<<_)-1)];continue e}else if(_&32){E.mode=ol;break t}else{i.msg="invalid literal/length code",E.mode=We;break t}break}}while(r<n&&s<l);b=p>>3,r-=b,p-=b<<3,f&=(1<<p)-1,i.next_in=r,i.next_out=s,i.avail_in=r<n?5+(n-r):5-(r-n),i.avail_out=s<l?257+(l-s):257-(s-l),E.hold=f,E.bits=p;return},re=15,or=852,ar=592,lr=0,zi=1,hr=2,ll=new Uint16Array([3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0]),hl=new Uint8Array([16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,199,75]),cl=new Uint16Array([1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0]),fl=new Uint8Array([16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64]),ul=(t,i,e,r,n,s,a,l)=>{let c=l.bits,o=0,h=0,d=0,u=0,f=0,p=0,y=0,m=0,g=0,k=0,x,_,b,S,w,O=null,A,v=new Uint16Array(re+1),E=new Uint16Array(re+1),Z=null,at,rt,gt;for(o=0;o<=re;o++)v[o]=0;for(h=0;h<r;h++)v[i[e+h]]++;f=c;for(u=re;u>=1;u--)if(v[u]!==0)break;if(f>u)f=u;if(u===0)return n[s++]=20971520,n[s++]=20971520,l.bits=1,0;for(d=1;d<u;d++)if(v[d]!==0)break;if(f<d)f=d;m=1;for(o=1;o<=re;o++)if(m<<=1,m-=v[o],m<0)return-1;if(m>0&&(t===lr||u!==1))return-1;E[1]=0;for(o=1;o<re;o++)E[o+1]=E[o]+v[o];for(h=0;h<r;h++)if(i[e+h]!==0)a[E[i[e+h]]++]=h;if(t===lr)O=Z=a,A=20;else if(t===zi)O=ll,Z=hl,A=257;else O=cl,Z=fl,A=0;if(k=0,h=0,o=d,w=s,p=f,y=0,b=-1,g=1<<f,S=g-1,t===zi&&g>or||t===hr&&g>ar)return 1;for(;;){if(at=o-y,a[h]+1<A)rt=0,gt=a[h];else if(a[h]>=A)rt=Z[a[h]-A],gt=O[a[h]-A];else rt=96,gt=0;x=1<<o-y,_=1<<p,d=_;do _-=x,n[w+(k>>y)+_]=at<<24|rt<<16|gt|0;while(_!==0);x=1<<o-1;while(k&x)x>>=1;if(x!==0)k&=x-1,k+=x;else k=0;if(h++,--v[o]===0){if(o===u)break;o=i[e+a[h]]}if(o>f&&(k&S)!==b){if(y===0)y=f;w+=d,p=o-y,m=1<<p;while(p+y<u){if(m-=v[p+y],m<=0)break;p++,m<<=1}if(g+=1<<p,t===zi&&g>or||t===hr&&g>ar)return 1;b=k&S,n[b]=f<<24|p<<16|w-s|0}}if(k!==0)n[w+k]=o-y<<24|4194304|0;return l.bits=f,0},Oe=ul,dl=0,as=1,ls=2,{Z_FINISH:cr,Z_BLOCK:pl,Z_TREES:Ke,Z_OK:Gt,Z_STREAM_END:_l,Z_NEED_DICT:gl,Z_STREAM_ERROR:it,Z_DATA_ERROR:hs,Z_MEM_ERROR:cs,Z_BUF_ERROR:ml,Z_DEFLATED:fr}=ce,ii=16180,ur=16181,dr=16182,pr=16183,_r=16184,gr=16185,mr=16186,xr=16187,wr=16188,yr=16189,Qe=16190,bt=16191,Fi=16192,br=16193,ji=16194,kr=16195,vr=16196,Er=16197,Ar=16198,Ge=16199,Ve=16200,Sr=16201,Or=16202,$r=16203,Tr=16204,Lr=16205,Pi=16206,Nr=16207,Rr=16208,C=16209,fs=16210,us=16211,xl=852,wl=592,yl=15,bl=yl,Ir=(t)=>(t>>>24&255)+(t>>>8&65280)+((t&65280)<<8)+((t&255)<<24);function kl(){this.strm=null,this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new Uint16Array(320),this.work=new Uint16Array(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}var Vt=(t)=>{if(!t)return 1;let i=t.state;if(!i||i.strm!==t||i.mode<ii||i.mode>us)return 1;return 0},ds=(t)=>{if(Vt(t))return it;let i=t.state;if(t.total_in=t.total_out=i.total=0,t.msg="",i.wrap)t.adler=i.wrap&1;return i.mode=ii,i.last=0,i.havedict=0,i.flags=-1,i.dmax=32768,i.head=null,i.hold=0,i.bits=0,i.lencode=i.lendyn=new Int32Array(xl),i.distcode=i.distdyn=new Int32Array(wl),i.sane=1,i.back=-1,Gt},ps=(t)=>{if(Vt(t))return it;let i=t.state;return i.wsize=0,i.whave=0,i.wnext=0,ds(t)},_s=(t,i)=>{let e;if(Vt(t))return it;let r=t.state;if(i<0)e=0,i=-i;else if(e=(i>>4)+5,i<48)i&=15;if(i&&(i<8||i>15))return it;if(r.window!==null&&r.wbits!==i)r.window=null;return r.wrap=e,r.wbits=i,ps(t)},gs=(t,i)=>{if(!t)return it;let e=new kl;t.state=e,e.strm=t,e.window=null,e.mode=ii;let r=_s(t,i);if(r!==Gt)t.state=null;return r},vl=(t)=>gs(t,bl),Ur=!0,Hi,Zi,El=(t)=>{if(Ur){Hi=new Int32Array(512),Zi=new Int32Array(32);let i=0;while(i<144)t.lens[i++]=8;while(i<256)t.lens[i++]=9;while(i<280)t.lens[i++]=7;while(i<288)t.lens[i++]=8;Oe(as,t.lens,0,288,Hi,0,t.work,{bits:9}),i=0;while(i<32)t.lens[i++]=5;Oe(ls,t.lens,0,32,Zi,0,t.work,{bits:5}),Ur=!1}t.lencode=Hi,t.lenbits=9,t.distcode=Zi,t.distbits=5},ms=(t,i,e,r)=>{let n,s=t.state;if(s.window===null)s.window=new Uint8Array(1<<s.wbits);if(s.wsize===0)s.wsize=1<<s.wbits,s.wnext=0,s.whave=0;if(r>=s.wsize)s.window.set(i.subarray(e-s.wsize,e),0),s.wnext=0,s.whave=s.wsize;else{if(n=s.wsize-s.wnext,n>r)n=r;if(s.window.set(i.subarray(e-r,e-r+n),s.wnext),r-=n,r)s.window.set(i.subarray(e-r,e),0),s.wnext=r,s.whave=s.wsize;else{if(s.wnext+=n,s.wnext===s.wsize)s.wnext=0;if(s.whave<s.wsize)s.whave+=n}}return 0},Al=(t,i)=>{let e,r,n,s,a,l,c,o,h,d,u,f,p,y,m=0,g,k,x,_,b,S,w,O,A=new Uint8Array(4),v,E,Z=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]);if(Vt(t)||!t.output||!t.input&&t.avail_in!==0)return it;if(e=t.state,e.mode===bt)e.mode=Fi;a=t.next_out,n=t.output,c=t.avail_out,s=t.next_in,r=t.input,l=t.avail_in,o=e.hold,h=e.bits,d=l,u=c,O=Gt;t:for(;;)switch(e.mode){case ii:if(e.wrap===0){e.mode=Fi;break}while(h<16){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}if(e.wrap&2&&o===35615){if(e.wbits===0)e.wbits=15;e.check=0,A[0]=o&255,A[1]=o>>>8&255,e.check=M(e.check,A,2,0),o=0,h=0,e.mode=ur;break}if(e.head)e.head.done=!1;if(!(e.wrap&1)||(((o&255)<<8)+(o>>8))%31){t.msg="incorrect header check",e.mode=C;break}if((o&15)!==fr){t.msg="unknown compression method",e.mode=C;break}if(o>>>=4,h-=4,w=(o&15)+8,e.wbits===0)e.wbits=w;if(w>15||w>e.wbits){t.msg="invalid window size",e.mode=C;break}e.dmax=1<<e.wbits,e.flags=0,t.adler=e.check=1,e.mode=o&512?yr:bt,o=0,h=0;break;case ur:while(h<16){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}if(e.flags=o,(e.flags&255)!==fr){t.msg="unknown compression method",e.mode=C;break}if(e.flags&57344){t.msg="unknown header flags set",e.mode=C;break}if(e.head)e.head.text=o>>8&1;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,e.check=M(e.check,A,2,0);o=0,h=0,e.mode=dr;case dr:while(h<32){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}if(e.head)e.head.time=o;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,A[2]=o>>>16&255,A[3]=o>>>24&255,e.check=M(e.check,A,4,0);o=0,h=0,e.mode=pr;case pr:while(h<16){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}if(e.head)e.head.xflags=o&255,e.head.os=o>>8;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,e.check=M(e.check,A,2,0);o=0,h=0,e.mode=_r;case _r:if(e.flags&1024){while(h<16){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}if(e.length=o,e.head)e.head.extra_len=o;if(e.flags&512&&e.wrap&4)A[0]=o&255,A[1]=o>>>8&255,e.check=M(e.check,A,2,0);o=0,h=0}else if(e.head)e.head.extra=null;e.mode=gr;case gr:if(e.flags&1024){if(f=e.length,f>l)f=l;if(f){if(e.head){if(w=e.head.extra_len-e.length,!e.head.extra)e.head.extra=new Uint8Array(e.head.extra_len);e.head.extra.set(r.subarray(s,s+f),w)}if(e.flags&512&&e.wrap&4)e.check=M(e.check,r,f,s);l-=f,s+=f,e.length-=f}if(e.length)break t}e.length=0,e.mode=mr;case mr:if(e.flags&2048){if(l===0)break t;f=0;do if(w=r[s+f++],e.head&&w&&e.length<65536)e.head.name+=String.fromCharCode(w);while(w&&f<l);if(e.flags&512&&e.wrap&4)e.check=M(e.check,r,f,s);if(l-=f,s+=f,w)break t}else if(e.head)e.head.name=null;e.length=0,e.mode=xr;case xr:if(e.flags&4096){if(l===0)break t;f=0;do if(w=r[s+f++],e.head&&w&&e.length<65536)e.head.comment+=String.fromCharCode(w);while(w&&f<l);if(e.flags&512&&e.wrap&4)e.check=M(e.check,r,f,s);if(l-=f,s+=f,w)break t}else if(e.head)e.head.comment=null;e.mode=wr;case wr:if(e.flags&512){while(h<16){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}if(e.wrap&4&&o!==(e.check&65535)){t.msg="header crc mismatch",e.mode=C;break}o=0,h=0}if(e.head)e.head.hcrc=e.flags>>9&1,e.head.done=!0;t.adler=e.check=0,e.mode=bt;break;case yr:while(h<32){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}t.adler=e.check=Ir(o),o=0,h=0,e.mode=Qe;case Qe:if(e.havedict===0)return t.next_out=a,t.avail_out=c,t.next_in=s,t.avail_in=l,e.hold=o,e.bits=h,gl;t.adler=e.check=1,e.mode=bt;case bt:if(i===pl||i===Ke)break t;case Fi:if(e.last){o>>>=h&7,h-=h&7,e.mode=Pi;break}while(h<3){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}switch(e.last=o&1,o>>>=1,h-=1,o&3){case 0:e.mode=br;break;case 1:if(El(e),e.mode=Ge,i===Ke){o>>>=2,h-=2;break t}break;case 2:e.mode=vr;break;case 3:t.msg="invalid block type",e.mode=C}o>>>=2,h-=2;break;case br:o>>>=h&7,h-=h&7;while(h<32){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}if((o&65535)!==(o>>>16^65535)){t.msg="invalid stored block lengths",e.mode=C;break}if(e.length=o&65535,o=0,h=0,e.mode=ji,i===Ke)break t;case ji:e.mode=kr;case kr:if(f=e.length,f){if(f>l)f=l;if(f>c)f=c;if(f===0)break t;n.set(r.subarray(s,s+f),a),l-=f,s+=f,c-=f,a+=f,e.length-=f;break}e.mode=bt;break;case vr:while(h<14){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}if(e.nlen=(o&31)+257,o>>>=5,h-=5,e.ndist=(o&31)+1,o>>>=5,h-=5,e.ncode=(o&15)+4,o>>>=4,h-=4,e.nlen>286||e.ndist>30){t.msg="too many length or distance symbols",e.mode=C;break}e.have=0,e.mode=Er;case Er:while(e.have<e.ncode){while(h<3){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}e.lens[Z[e.have++]]=o&7,o>>>=3,h-=3}while(e.have<19)e.lens[Z[e.have++]]=0;if(e.lencode=e.lendyn,e.lenbits=7,v={bits:e.lenbits},O=Oe(dl,e.lens,0,19,e.lencode,0,e.work,v),e.lenbits=v.bits,O){t.msg="invalid code lengths set",e.mode=C;break}e.have=0,e.mode=Ar;case Ar:while(e.have<e.nlen+e.ndist){for(;;){if(m=e.lencode[o&(1<<e.lenbits)-1],g=m>>>24,k=m>>>16&255,x=m&65535,g<=h)break;if(l===0)break t;l--,o+=r[s++]<<h,h+=8}if(x<16)o>>>=g,h-=g,e.lens[e.have++]=x;else{if(x===16){E=g+2;while(h<E){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}if(o>>>=g,h-=g,e.have===0){t.msg="invalid bit length repeat",e.mode=C;break}w=e.lens[e.have-1],f=3+(o&3),o>>>=2,h-=2}else if(x===17){E=g+3;while(h<E){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}o>>>=g,h-=g,w=0,f=3+(o&7),o>>>=3,h-=3}else{E=g+7;while(h<E){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}o>>>=g,h-=g,w=0,f=11+(o&127),o>>>=7,h-=7}if(e.have+f>e.nlen+e.ndist){t.msg="invalid bit length repeat",e.mode=C;break}while(f--)e.lens[e.have++]=w}}if(e.mode===C)break;if(e.lens[256]===0){t.msg="invalid code -- missing end-of-block",e.mode=C;break}if(e.lenbits=9,v={bits:e.lenbits},O=Oe(as,e.lens,0,e.nlen,e.lencode,0,e.work,v),e.lenbits=v.bits,O){t.msg="invalid literal/lengths set",e.mode=C;break}if(e.distbits=6,e.distcode=e.distdyn,v={bits:e.distbits},O=Oe(ls,e.lens,e.nlen,e.ndist,e.distcode,0,e.work,v),e.distbits=v.bits,O){t.msg="invalid distances set",e.mode=C;break}if(e.mode=Ge,i===Ke)break t;case Ge:e.mode=Ve;case Ve:if(l>=6&&c>=258){if(t.next_out=a,t.avail_out=c,t.next_in=s,t.avail_in=l,e.hold=o,e.bits=h,al(t,u),a=t.next_out,n=t.output,c=t.avail_out,s=t.next_in,r=t.input,l=t.avail_in,o=e.hold,h=e.bits,e.mode===bt)e.back=-1;break}e.back=0;for(;;){if(m=e.lencode[o&(1<<e.lenbits)-1],g=m>>>24,k=m>>>16&255,x=m&65535,g<=h)break;if(l===0)break t;l--,o+=r[s++]<<h,h+=8}if(k&&(k&240)===0){_=g,b=k,S=x;for(;;){if(m=e.lencode[S+((o&(1<<_+b)-1)>>_)],g=m>>>24,k=m>>>16&255,x=m&65535,_+g<=h)break;if(l===0)break t;l--,o+=r[s++]<<h,h+=8}o>>>=_,h-=_,e.back+=_}if(o>>>=g,h-=g,e.back+=g,e.length=x,k===0){e.mode=Lr;break}if(k&32){e.back=-1,e.mode=bt;break}if(k&64){t.msg="invalid literal/length code",e.mode=C;break}e.extra=k&15,e.mode=Sr;case Sr:if(e.extra){E=e.extra;while(h<E){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}e.length+=o&(1<<e.extra)-1,o>>>=e.extra,h-=e.extra,e.back+=e.extra}e.was=e.length,e.mode=Or;case Or:for(;;){if(m=e.distcode[o&(1<<e.distbits)-1],g=m>>>24,k=m>>>16&255,x=m&65535,g<=h)break;if(l===0)break t;l--,o+=r[s++]<<h,h+=8}if((k&240)===0){_=g,b=k,S=x;for(;;){if(m=e.distcode[S+((o&(1<<_+b)-1)>>_)],g=m>>>24,k=m>>>16&255,x=m&65535,_+g<=h)break;if(l===0)break t;l--,o+=r[s++]<<h,h+=8}o>>>=_,h-=_,e.back+=_}if(o>>>=g,h-=g,e.back+=g,k&64){t.msg="invalid distance code",e.mode=C;break}e.offset=x,e.extra=k&15,e.mode=$r;case $r:if(e.extra){E=e.extra;while(h<E){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}e.offset+=o&(1<<e.extra)-1,o>>>=e.extra,h-=e.extra,e.back+=e.extra}if(e.offset>e.dmax){t.msg="invalid distance too far back",e.mode=C;break}e.mode=Tr;case Tr:if(c===0)break t;if(f=u-c,e.offset>f){if(f=e.offset-f,f>e.whave){if(e.sane){t.msg="invalid distance too far back",e.mode=C;break}}if(f>e.wnext)f-=e.wnext,p=e.wsize-f;else p=e.wnext-f;if(f>e.length)f=e.length;y=e.window}else y=n,p=a-e.offset,f=e.length;if(f>c)f=c;c-=f,e.length-=f;do n[a++]=y[p++];while(--f);if(e.length===0)e.mode=Ve;break;case Lr:if(c===0)break t;n[a++]=e.length,c--,e.mode=Ve;break;case Pi:if(e.wrap){while(h<32){if(l===0)break t;l--,o|=r[s++]<<h,h+=8}if(u-=c,t.total_out+=u,e.total+=u,e.wrap&4&&u)t.adler=e.check=e.flags?M(e.check,n,u,a-u):Re(e.check,n,u,a-u);if(u=c,e.wrap&4&&(e.flags?o:Ir(o))!==e.check){t.msg="incorrect data check",e.mode=C;break}o=0,h=0}e.mode=Nr;case Nr:if(e.wrap&&e.flags){while(h<32){if(l===0)break t;l--,o+=r[s++]<<h,h+=8}if(e.wrap&4&&o!==(e.total&4294967295)){t.msg="incorrect length check",e.mode=C;break}o=0,h=0}e.mode=Rr;case Rr:O=_l;break t;case C:O=hs;break t;case fs:return cs;case us:default:return it}if(t.next_out=a,t.avail_out=c,t.next_in=s,t.avail_in=l,e.hold=o,e.bits=h,e.wsize||u!==t.avail_out&&e.mode<C&&(e.mode<Pi||i!==cr)){if(ms(t,t.output,t.next_out,u-t.avail_out));}if(d-=t.avail_in,u-=t.avail_out,t.total_in+=d,t.total_out+=u,e.total+=u,e.wrap&4&&u)t.adler=e.check=e.flags?M(e.check,n,u,t.next_out-u):Re(e.check,n,u,t.next_out-u);if(t.data_type=e.bits+(e.last?64:0)+(e.mode===bt?128:0)+(e.mode===Ge||e.mode===ji?256:0),(d===0&&u===0||i===cr)&&O===Gt)O=ml;return O},Sl=(t)=>{if(Vt(t))return it;let i=t.state;if(i.window)i.window=null;return t.state=null,Gt},Ol=(t,i)=>{if(Vt(t))return it;let e=t.state;if((e.wrap&2)===0)return it;return e.head=i,i.done=!1,Gt},$l=(t,i)=>{let e=i.length,r,n,s;if(Vt(t))return it;if(r=t.state,r.wrap!==0&&r.mode!==Qe)return it;if(r.mode===Qe){if(n=1,n=Re(n,i,e,0),n!==r.check)return hs}if(s=ms(t,i,e,e),s)return r.mode=fs,cs;return r.havedict=1,Gt},Tl=ps,Ll=_s,Nl=ds,Rl=vl,Il=gs,Ul=Al,Cl=Sl,Bl=Ol,Ml=$l,Dl="pako inflate (from Nodeca project)",ft={inflateReset:Tl,inflateReset2:Ll,inflateResetKeep:Nl,inflateInit:Rl,inflateInit2:Il,inflate:Ul,inflateEnd:Cl,inflateGetHeader:Bl,inflateSetDictionary:Ml,inflateInfo:Dl};function zl(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}var Fl=zl,xs=Object.prototype.toString,{Z_NO_FLUSH:jl,Z_FINISH:Cr,Z_OK:oe,Z_STREAM_END:Xi,Z_NEED_DICT:Wi,Z_STREAM_ERROR:Pl,Z_DATA_ERROR:Br,Z_MEM_ERROR:Hl,Z_BUF_ERROR:Mr}=ce,Zl={chunkSize:65536,windowBits:15,to:""};function De(t){this.options=ei.assign({},Zl,t||{});let i=this.options;if(i.raw&&i.windowBits>=0&&i.windowBits<16){if(i.windowBits=-i.windowBits,i.windowBits===0)i.windowBits=-15}if(i.windowBits>=0&&i.windowBits<16&&!(t&&t.windowBits))i.windowBits+=32;if(i.windowBits>15&&i.windowBits<48){if((i.windowBits&15)===0)i.windowBits|=15}this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new ss,this.strm.avail_out=0;let e=ft.inflateInit2(this.strm,i.windowBits);if(e!==oe)throw Error(Xt[e]);if(this.header=new Fl,ft.inflateGetHeader(this.strm,this.header),i.dictionary){if(typeof i.dictionary==="string")i.dictionary=Ue.string2buf(i.dictionary);else if(xs.call(i.dictionary)==="[object ArrayBuffer]")i.dictionary=new Uint8Array(i.dictionary);if(i.raw){if(e=ft.inflateSetDictionary(this.strm,i.dictionary),e!==oe)throw Error(Xt[e])}}}De.prototype.push=function(t,i){let e=this.strm,r=this.options.chunkSize,n=this.options.dictionary,s,a,l;if(this.ended)return!1;if(i===~~i)a=i;else a=i===!0?Cr:jl;if(xs.call(t)==="[object ArrayBuffer]")e.input=new Uint8Array(t);else e.input=t;e.next_in=0,e.avail_in=e.input.length;for(;;){if(e.avail_out===0)e.output=new Uint8Array(r),e.next_out=0,e.avail_out=r;if(s=ft.inflate(e,a),s===Wi&&n){if(s=ft.inflateSetDictionary(e,n),s===oe)s=ft.inflate(e,a);else if(s===Br)s=Wi}while(e.avail_in>0&&s===Xi&&e.state.wrap&2&&e.state.flags!==0&&e.input[e.next_in]!==0)ft.inflateReset(e),s=ft.inflate(e,a);switch(s){case Pl:case Br:case Wi:case Hl:return this.onEnd(s),this.ended=!0,!1}if(l=e.avail_out,e.next_out){if(e.avail_out===0||s===Xi||a>0)if(this.options.to==="string"){let c=Ue.utf8border(e.output,e.next_out),o=e.next_out-c,h=Ue.buf2string(e.output,c);if(e.next_out=o,e.avail_out=r-o,o)e.output.set(e.output.subarray(c,c+o),0);this.onData(h)}else this.onData(e.output.length===e.next_out?e.output:e.output.subarray(0,e.next_out)),e.avail_out=0,e.next_out=0}if((s===oe||s===Mr)&&l===0)continue;if(s===Xi)return s=ft.inflateEnd(this.strm),this.onEnd(s),this.ended=!0,!0;if(e.avail_in===0){if(a===Cr)return s=ft.inflateEnd(this.strm),this.onEnd(s===oe?Mr:s),this.ended=!0,!1;break}}return!0};De.prototype.onData=function(t){this.chunks.push(t)};De.prototype.onEnd=function(t){if(t===oe)if(this.options.to==="string")this.result=this.chunks.join("");else this.result=ei.flattenChunks(this.chunks);this.chunks=[],this.err=t,this.msg=this.strm.msg};function cn(t,i){let e=new De(i);if(e.push(t,!0),e.err)throw e.msg||Xt[e.err];return e.result}function Xl(t,i){return i=i||{},i.raw=!0,cn(t,i)}var Wl=De,Kl=cn,Gl=Xl,Vl=cn,Yl=ce,Jl={Inflate:Wl,inflate:Kl,inflateRaw:Gl,ungzip:Vl,constants:Yl},{Deflate:ac,deflate:ql,deflateRaw:lc,gzip:hc}=sl,{Inflate:Ql,inflate:th,inflateRaw:cc,ungzip:fc}=Jl;var ws=ql;var fn=Ql,ys=th;var ks=[];for(let t=0;t<256;t++){let i=t;for(let e=0;e<8;e++)if(i&1)i=3988292384^i>>>1;else i=i>>>1;ks[t]=i}var bs=4294967295;function eh(t,i,e){let r=t;for(let n=0;n<e;n++)r=ks[(r^i[n])&255]^r>>>8;return r}function vs(t,i){return(eh(bs,t,i)^bs)>>>0}function un(t,i,e){let r=t.readUint32(),n=vs(new Uint8Array(t.buffer,t.byteOffset+t.offset-i-4,i),i);if(n!==r)throw Error(`CRC mismatch for chunk ${e}. Expected ${r}, found ${n}`)}function Ot(t,i){t.writeUint32(vs(new Uint8Array(t.buffer,t.byteOffset+t.offset-i,i),i))}function ni(t,i,e){for(let r=0;r<e;r++)i[r]=t[r]}function ri(t,i,e,r){let n=0;for(;n<r;n++)i[n]=t[n];for(;n<e;n++)i[n]=t[n]+i[n-r]&255}function si(t,i,e,r){let n=0;if(e.length===0)for(;n<r;n++)i[n]=t[n];else for(;n<r;n++)i[n]=t[n]+e[n]&255}function oi(t,i,e,r,n){let s=0;if(e.length===0){for(;s<n;s++)i[s]=t[s];for(;s<r;s++)i[s]=t[s]+(i[s-n]>>1)&255}else{for(;s<n;s++)i[s]=t[s]+(e[s]>>1)&255;for(;s<r;s++)i[s]=t[s]+(i[s-n]+e[s]>>1)&255}}function ai(t,i,e,r,n){let s=0;if(e.length===0){for(;s<n;s++)i[s]=t[s];for(;s<r;s++)i[s]=t[s]+i[s-n]&255}else{for(;s<n;s++)i[s]=t[s]+e[s]&255;for(;s<r;s++)i[s]=t[s]+ih(i[s-n],e[s],e[s-n])&255}}function ih(t,i,e){let r=t+i-e,n=Math.abs(r-t),s=Math.abs(r-i),a=Math.abs(r-e);if(n<=s&&n<=a)return t;else if(s<=a)return i;else return e}function Es(t,i,e,r,n,s){switch(t){case 0:ni(i,e,n);break;case 1:ri(i,e,n,s);break;case 2:si(i,e,r,n);break;case 3:oi(i,e,r,n,s);break;case 4:ai(i,e,r,n,s);break;default:throw Error(`Unsupported filter: ${t}`)}}var nh=new Uint16Array([255]),rh=new Uint8Array(nh.buffer),sh=rh[0]===255;function As(t){let{data:i,width:e,height:r,channels:n,depth:s}=t,a=[{x:0,y:0,xStep:8,yStep:8},{x:4,y:0,xStep:8,yStep:8},{x:0,y:4,xStep:4,yStep:8},{x:2,y:0,xStep:4,yStep:4},{x:0,y:2,xStep:2,yStep:4},{x:1,y:0,xStep:2,yStep:2},{x:0,y:1,xStep:1,yStep:2}],l=Math.ceil(s/8)*n,c=new Uint8Array(r*e*l),o=0;for(let h=0;h<7;h++){let d=a[h],u=Math.ceil((e-d.x)/d.xStep),f=Math.ceil((r-d.y)/d.yStep);if(u<=0||f<=0)continue;let p=u*l,y=new Uint8Array(p);for(let m=0;m<f;m++){let g=i[o++],k=i.subarray(o,o+p);o+=p;let x=new Uint8Array(p);Es(g,k,x,y,p,l),y.set(x);for(let _=0;_<u;_++){let b=d.x+_*d.xStep,S=d.y+m*d.yStep;if(b>=e||S>=r)continue;for(let w=0;w<l;w++)c[(S*e+b)*l+w]=x[_*l+w]}}}if(s===16){let h=new Uint16Array(c.buffer);if(sh)for(let d=0;d<h.length;d++)h[d]=oh(h[d]);return h}else return c}function oh(t){return(t&255)<<8|t>>8&255}var ah=new Uint16Array([255]),lh=new Uint8Array(ah.buffer),hh=lh[0]===255,ch=new Uint8Array(0);function dn(t){let{data:i,width:e,height:r,channels:n,depth:s}=t,a=Math.ceil(s/8)*n,l=Math.ceil(s/8*n*e),c=new Uint8Array(r*l),o=ch,h=0,d,u;for(let f=0;f<r;f++){switch(d=i.subarray(h+1,h+1+l),u=c.subarray(f*l,(f+1)*l),i[h]){case 0:ni(d,u,l);break;case 1:ri(d,u,l,a);break;case 2:si(d,u,o,l);break;case 3:oi(d,u,o,l,a);break;case 4:ai(d,u,o,l,a);break;default:throw Error(`Unsupported filter: ${i[h]}`)}o=u,h+=l+1}if(s===16){let f=new Uint16Array(c.buffer);if(hh)for(let p=0;p<f.length;p++)f[p]=fh(f[p]);return f}else return c}function fh(t){return(t&255)<<8|t>>8&255}var ze=Uint8Array.of(137,80,78,71,13,10,26,10);function Ss(t){t.writeBytes(ze)}function pn(t){if(!Os(t.readBytes(ze.length)))throw Error("wrong PNG signature")}function Os(t){if(t.length<ze.length)return!1;for(let i=0;i<ze.length;i++)if(t[i]!==ze[i])return!1;return!0}var _n="tEXt",$s=0,Ts=new TextDecoder("latin1");function Ls(t){if(Ns(t),t.length===0||t.length>79)throw Error("keyword length must be between 1 and 79")}var uh=/^[\u0000-\u00FF]*$/;function Ns(t){if(!uh.test(t))throw Error("invalid latin1 text")}function Rs(t,i,e){let r=gn(i);t[r]=dh(i,e-r.length-1)}function Is(t,i,e){Ls(i),Ns(e);let r=i.length+1+e.length;t.writeUint32(r),t.writeChars(_n),t.writeChars(i),t.writeByte($s),t.writeChars(e),Ot(t,r+4)}function gn(t){t.mark();while(t.readByte()!==$s);let i=t.offset;t.reset();let e=Ts.decode(t.readBytes(i-t.offset-1));return t.skip(1),Ls(e),e}function dh(t,i){return Ts.decode(t.readBytes(i))}var B={UNKNOWN:-1,GREYSCALE:0,TRUECOLOUR:2,INDEXED_COLOUR:3,GREYSCALE_ALPHA:4,TRUECOLOUR_ALPHA:6},de={UNKNOWN:-1,DEFLATE:0},Fe={UNKNOWN:-1,ADAPTIVE:0},_t={UNKNOWN:-1,NO_INTERLACE:0,ADAM7:1},je={NONE:0,BACKGROUND:1,PREVIOUS:2},li={SOURCE:0,OVER:1};class hi extends jt{_checkCrc;_inflator;_png;_apng;_end;_hasPalette;_palette;_hasTransparency;_transparency;_compressionMethod;_filterMethod;_interlaceMethod;_colorType;_isAnimated;_numberOfFrames;_numberOfPlays;_frames;_writingDataChunks;constructor(t,i={}){super(t);let{checkCrc:e=!1}=i;this._checkCrc=e,this._inflator=new fn,this._png={width:-1,height:-1,channels:-1,data:new Uint8Array(0),depth:1,text:{}},this._apng={width:-1,height:-1,channels:-1,depth:1,numberOfFrames:1,numberOfPlays:0,text:{},frames:[]},this._end=!1,this._hasPalette=!1,this._palette=[],this._hasTransparency=!1,this._transparency=new Uint16Array(0),this._compressionMethod=de.UNKNOWN,this._filterMethod=Fe.UNKNOWN,this._interlaceMethod=_t.UNKNOWN,this._colorType=B.UNKNOWN,this._isAnimated=!1,this._numberOfFrames=1,this._numberOfPlays=0,this._frames=[],this._writingDataChunks=!1,this.setBigEndian()}decode(){pn(this);while(!this._end){let t=this.readUint32(),i=this.readChars(4);this.decodeChunk(t,i)}return this.decodeImage(),this._png}decodeApng(){pn(this);while(!this._end){let t=this.readUint32(),i=this.readChars(4);this.decodeApngChunk(t,i)}return this.decodeApngImage(),this._apng}decodeChunk(t,i){let e=this.offset;switch(i){case"IHDR":this.decodeIHDR();break;case"PLTE":this.decodePLTE(t);break;case"IDAT":this.decodeIDAT(t);break;case"IEND":this._end=!0;break;case"tRNS":this.decodetRNS(t);break;case"iCCP":this.decodeiCCP(t);break;case _n:Rs(this._png.text,this,t);break;case"pHYs":this.decodepHYs();break;default:this.skip(t);break}if(this.offset-e!==t)throw Error(`Length mismatch while decoding chunk ${i}`);if(this._checkCrc)un(this,t+4,i);else this.skip(4)}decodeApngChunk(t,i){let e=this.offset;if(i!=="fdAT"&&i!=="IDAT"&&this._writingDataChunks)this.pushDataToFrame();switch(i){case"acTL":this.decodeACTL();break;case"fcTL":this.decodeFCTL();break;case"fdAT":this.decodeFDAT(t);break;default:this.decodeChunk(t,i),this.offset=e+t;break}if(this.offset-e!==t)throw Error(`Length mismatch while decoding chunk ${i}`);if(this._checkCrc)un(this,t+4,i);else this.skip(4)}decodeIHDR(){let t=this._png;t.width=this.readUint32(),t.height=this.readUint32(),t.depth=ph(this.readUint8());let i=this.readUint8();this._colorType=i;let e;switch(i){case B.GREYSCALE:e=1;break;case B.TRUECOLOUR:e=3;break;case B.INDEXED_COLOUR:e=1;break;case B.GREYSCALE_ALPHA:e=2;break;case B.TRUECOLOUR_ALPHA:e=4;break;case B.UNKNOWN:default:throw Error(`Unknown color type: ${i}`)}if(this._png.channels=e,this._compressionMethod=this.readUint8(),this._compressionMethod!==de.DEFLATE)throw Error(`Unsupported compression method: ${this._compressionMethod}`);this._filterMethod=this.readUint8(),this._interlaceMethod=this.readUint8()}decodeACTL(){this._numberOfFrames=this.readUint32(),this._numberOfPlays=this.readUint32(),this._isAnimated=!0}decodeFCTL(){let t={sequenceNumber:this.readUint32(),width:this.readUint32(),height:this.readUint32(),xOffset:this.readUint32(),yOffset:this.readUint32(),delayNumber:this.readUint16(),delayDenominator:this.readUint16(),disposeOp:this.readUint8(),blendOp:this.readUint8(),data:new Uint8Array(0)};this._frames.push(t)}decodePLTE(t){if(t%3!==0)throw RangeError(`PLTE field length must be a multiple of 3. Got ${t}`);let i=t/3;this._hasPalette=!0;let e=[];this._palette=e;for(let r=0;r<i;r++)e.push([this.readUint8(),this.readUint8(),this.readUint8()])}decodeIDAT(t){this._writingDataChunks=!0;let i=t,e=this.offset+this.byteOffset;if(this._inflator.push(new Uint8Array(this.buffer,e,i)),this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);this.skip(t)}decodeFDAT(t){this._writingDataChunks=!0;let i=t,e=this.offset+this.byteOffset;if(e+=4,i-=4,this._inflator.push(new Uint8Array(this.buffer,e,i)),this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);this.skip(t)}decodetRNS(t){switch(this._colorType){case B.GREYSCALE:case B.TRUECOLOUR:{if(t%2!==0)throw RangeError(`tRNS chunk length must be a multiple of 2. Got ${t}`);if(t/2>this._png.width*this._png.height)throw Error(`tRNS chunk contains more alpha values than there are pixels (${t/2} vs ${this._png.width*this._png.height})`);this._hasTransparency=!0,this._transparency=new Uint16Array(t/2);for(let i=0;i<t/2;i++)this._transparency[i]=this.readUint16();break}case B.INDEXED_COLOUR:{if(t>this._palette.length)throw Error(`tRNS chunk contains more alpha values than there are palette colors (${t} vs ${this._palette.length})`);let i=0;for(;i<t;i++){let e=this.readByte();this._palette[i].push(e)}for(;i<this._palette.length;i++)this._palette[i].push(255);break}case B.UNKNOWN:case B.GREYSCALE_ALPHA:case B.TRUECOLOUR_ALPHA:default:throw Error(`tRNS chunk is not supported for color type ${this._colorType}`)}}decodeiCCP(t){let i=gn(this),e=this.readUint8();if(e!==de.DEFLATE)throw Error(`Unsupported iCCP compression method: ${e}`);let r=this.readBytes(t-i.length-2);this._png.iccEmbeddedProfile={name:i,profile:ys(r)}}decodepHYs(){let t=this.readUint32(),i=this.readUint32(),e=this.readByte();this._png.resolution={x:t,y:i,unit:e}}decodeApngImage(){this._apng.width=this._png.width,this._apng.height=this._png.height,this._apng.channels=this._png.channels,this._apng.depth=this._png.depth,this._apng.numberOfFrames=this._numberOfFrames,this._apng.numberOfPlays=this._numberOfPlays,this._apng.text=this._png.text,this._apng.resolution=this._png.resolution;for(let t=0;t<this._numberOfFrames;t++){let i={sequenceNumber:this._frames[t].sequenceNumber,delayNumber:this._frames[t].delayNumber,delayDenominator:this._frames[t].delayDenominator,data:this._apng.depth===8?new Uint8Array(this._apng.width*this._apng.height*this._apng.channels):new Uint16Array(this._apng.width*this._apng.height*this._apng.channels)},e=this._frames.at(t);if(e){if(e.data=dn({data:e.data,width:e.width,height:e.height,channels:this._apng.channels,depth:this._apng.depth}),this._hasPalette)this._apng.palette=this._palette;if(this._hasTransparency)this._apng.transparency=this._transparency;if(t===0||e.xOffset===0&&e.yOffset===0&&e.width===this._png.width&&e.height===this._png.height)i.data=e.data;else{let r=this._apng.frames.at(t-1);this.disposeFrame(e,r,i),this.addFrameDataToCanvas(i,e)}this._apng.frames.push(i)}}return this._apng}disposeFrame(t,i,e){switch(t.disposeOp){case je.NONE:break;case je.BACKGROUND:for(let r=0;r<this._png.height;r++)for(let n=0;n<this._png.width;n++){let s=(r*t.width+n)*this._png.channels;for(let a=0;a<this._png.channels;a++)e.data[s+a]=0}break;case je.PREVIOUS:e.data.set(i.data);break;default:throw Error("Unknown disposeOp")}}addFrameDataToCanvas(t,i){let e=1<<this._png.depth,r=(n,s)=>{let a=((n+i.yOffset)*this._png.width+i.xOffset+s)*this._png.channels,l=(n*i.width+s)*this._png.channels;return{index:a,frameIndex:l}};switch(i.blendOp){case li.SOURCE:for(let n=0;n<i.height;n++)for(let s=0;s<i.width;s++){let{index:a,frameIndex:l}=r(n,s);for(let c=0;c<this._png.channels;c++)t.data[a+c]=i.data[l+c]}break;case li.OVER:for(let n=0;n<i.height;n++)for(let s=0;s<i.width;s++){let{index:a,frameIndex:l}=r(n,s);for(let c=0;c<this._png.channels;c++){let o=i.data[l+this._png.channels-1]/e,h=c%(this._png.channels-1)===0?1:i.data[l+c],d=Math.floor(o*h+(1-o)*t.data[a+c]);t.data[a+c]+=d}}break;default:throw Error("Unknown blendOp")}}decodeImage(){if(this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);let t=this._isAnimated?(this._frames?.at(0)).data:this._inflator.result;if(this._filterMethod!==Fe.ADAPTIVE)throw Error(`Filter method ${this._filterMethod} not supported`);if(this._interlaceMethod===_t.NO_INTERLACE)this._png.data=dn({data:t,width:this._png.width,height:this._png.height,channels:this._png.channels,depth:this._png.depth});else if(this._interlaceMethod===_t.ADAM7)this._png.data=As({data:t,width:this._png.width,height:this._png.height,channels:this._png.channels,depth:this._png.depth});else throw Error(`Interlace method ${this._interlaceMethod} not supported`);if(this._hasPalette)this._png.palette=this._palette;if(this._hasTransparency)this._png.transparency=this._transparency}pushDataToFrame(){let t=this._inflator.result,i=this._frames.at(-1);if(i)i.data=t;else this._frames.push({sequenceNumber:0,width:this._png.width,height:this._png.height,xOffset:0,yOffset:0,delayNumber:0,delayDenominator:0,disposeOp:je.NONE,blendOp:li.SOURCE,data:t});this._inflator=new fn,this._writingDataChunks=!1}}function ph(t){if(t!==1&&t!==2&&t!==4&&t!==8&&t!==16)throw Error(`invalid bit depth: ${t}`);return t}var _h={level:3};class ci extends jt{_png;_zlibOptions;_colorType;_interlaceMethod;constructor(t,i={}){super();this._colorType=B.UNKNOWN,this._zlibOptions={..._h,...i.zlib},this._png=this._checkData(t),this._interlaceMethod=(i.interlace==="Adam7"?_t.ADAM7:_t.NO_INTERLACE)??_t.NO_INTERLACE,this.setBigEndian()}encode(){if(Ss(this),this.encodeIHDR(),this._png.palette){if(this.encodePLTE(),this._png.palette[0].length===4)this.encodeTRNS()}if(this.encodeData(),this._png.text)for(let[t,i]of Object.entries(this._png.text))Is(this,t,i);return this.encodeIEND(),this.toArray()}encodeIHDR(){this.writeUint32(13),this.writeChars("IHDR"),this.writeUint32(this._png.width),this.writeUint32(this._png.height),this.writeByte(this._png.depth),this.writeByte(this._colorType),this.writeByte(de.DEFLATE),this.writeByte(Fe.ADAPTIVE),this.writeByte(this._interlaceMethod),Ot(this,17)}encodeIEND(){this.writeUint32(0),this.writeChars("IEND"),Ot(this,4)}encodePLTE(){let t=this._png.palette?.length*3;this.writeUint32(t),this.writeChars("PLTE");for(let i of this._png.palette)this.writeByte(i[0]),this.writeByte(i[1]),this.writeByte(i[2]);Ot(this,4+t)}encodeTRNS(){let t=this._png.palette.filter((i)=>i.at(-1)!==255);this.writeUint32(t.length),this.writeChars("tRNS");for(let i of t)this.writeByte(i.at(-1));Ot(this,4+t.length)}encodeIDAT(t){this.writeUint32(t.length),this.writeChars("IDAT"),this.writeBytes(t),Ot(this,t.length+4)}encodeData(){let{width:t,height:i,channels:e,depth:r,data:n}=this._png,s=r<=8?Math.ceil(t*r/8)*e:Math.ceil(t*r/8*e/2),a=new jt().setBigEndian(),l=0;if(this._interlaceMethod===_t.NO_INTERLACE)for(let h=0;h<i;h++)if(a.writeByte(0),r===16)l=wh(n,a,s,l);else l=mh(n,a,s,l);else if(this._interlaceMethod===_t.ADAM7)l=xh(this._png,n,a,l);let c=a.toArray(),o=ws(c,this._zlibOptions);this.encodeIDAT(o)}_checkData(t){let{colorType:i,channels:e,depth:r}=gh(t,t.palette),n={width:Us(t.width,"width"),height:Us(t.height,"height"),channels:e,data:t.data,depth:r,text:t.text,palette:t.palette};this._colorType=i;let s=r<8?Math.ceil(n.width*r/8)*n.height*e:n.width*n.height*e;if(n.data.length!==s)throw RangeError(`wrong data size. Found ${n.data.length}, expected ${s}`);return n}}function Us(t,i){if(Number.isInteger(t)&&t>0)return t;throw TypeError(`${i} must be a positive integer`)}function gh(t,i){let{channels:e=4,depth:r=8}=t;if(e!==4&&e!==3&&e!==2&&e!==1)throw RangeError(`unsupported number of channels: ${e}`);let n={channels:e,depth:r,colorType:B.UNKNOWN};switch(e){case 4:n.colorType=B.TRUECOLOUR_ALPHA;break;case 3:n.colorType=B.TRUECOLOUR;break;case 1:if(i)n.colorType=B.INDEXED_COLOUR;else n.colorType=B.GREYSCALE;break;case 2:n.colorType=B.GREYSCALE_ALPHA;break;default:throw Error("unsupported number of channels")}return n}function mh(t,i,e,r){for(let n=0;n<e;n++)i.writeByte(t[r++]);return r}function xh(t,i,e,r){let n=[{x:0,y:0,xStep:8,yStep:8},{x:4,y:0,xStep:8,yStep:8},{x:0,y:4,xStep:4,yStep:8},{x:2,y:0,xStep:4,yStep:4},{x:0,y:2,xStep:2,yStep:4},{x:1,y:0,xStep:2,yStep:2},{x:0,y:1,xStep:1,yStep:2}],{width:s,height:a,channels:l,depth:c}=t,o=0;if(c===16)o=l*c/8/2;else o=l*c/8;for(let h=0;h<7;h++){let d=n[h],u=Math.floor((s-d.x+d.xStep-1)/d.xStep),f=Math.floor((a-d.y+d.yStep-1)/d.yStep);if(u<=0||f<=0)continue;let p=u*o;for(let y=0;y<f;y++){let m=d.y+y*d.yStep,g=c<=8?new Uint8Array(p):new Uint16Array(p),k=0;for(let x=0;x<u;x++){let _=d.x+x*d.xStep;if(_<s&&m<a){let b=(m*s+_)*o;for(let S=0;S<o;S++)g[k++]=i[b+S]}}if(e.writeByte(0),c===8)e.writeBytes(g);else if(c===16)for(let x of g)e.writeByte(x>>8&255),e.writeByte(x&255)}}return r}function wh(t,i,e,r){for(let n=0;n<e;n++)i.writeUint16(t[r++]);return r}var Cs;(function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.METRE=1]="METRE"})(Cs||(Cs={}));function Bs(t,i){return new hi(t,i).decode()}function mn(t,i){return new ci(t,i).encode()}var Fs=ho(Ds(),1);function zs(t,i){if(!t||!i)throw Error("that picture is empty");if(t*i>2000000)throw Error("that picture is "+t+" x "+i+", more than the 2 million pixels this plugin can hold at once; use a smaller one")}function js(t){if(t[0]===71){let o=new Fs.GifReader(t),{width:h,height:d}=o;zs(h,d);let u=new Uint8Array(h*d*4);return o.decodeAndBlitFrameRGBA(0,u),{width:h,height:d,data:u}}let i=new DataView(t.buffer,t.byteOffset,t.byteLength);zs(i.getUint32(16),i.getUint32(20));let{width:e,height:r,channels:n,depth:s,data:a,palette:l}=Bs(t);if(n===4&&s===8)return{width:e,height:r,data:a};let c=new Uint8Array(e*r*4);for(let o=0;o<e*r;o++){let h=o*n;if(l){let u=s===8?a[o]:a[o*s>>3]>>8-s-o*s%8&(1<<s)-1,[f,p,y,m=255]=l[u];c.set([f,p,y,m],o*4);continue}let d=s===16?256:1;c[o*4]=a[h]/d,c[o*4+1]=a[h+(n>=3?1:0)]/d,c[o*4+2]=a[h+(n>=3?2:0)]/d,c[o*4+3]=n%2?255:a[h+n-1]/d}return{width:e,height:r,data:c}}var Ps={settings:[{key:"size",type:"integer",default:32},{key:"speed",type:"integer",default:10},{key:"fps",type:"integer",default:10},{key:"fur_color",type:"string",default:"#ffffff"},{key:"outline_color",type:"string",default:"#000000"},{key:"pet",type:"bool",default:!1}]};class wn{defaults=new Map;kinds=new Map;values=new Map;storage;pending=new Map;watch;load(t){for(let e of t.settings??[]){let r=e.options?.[0],n=e.type==="select"?r&&typeof r==="object"&&"value"in r?r.value:r:e.type==="bool"?!1:e.type==="list"?[]:["integer","number"].includes(e.type)?e.min??0:"";this.defaults.set(e.key,e.default??n??null),this.kinds.set(e.key,e.type)}let i=Bt("settings.on_change");if(i!=="unsupported"&&"pending"in i)this.watch=i.pending.tag}absorb({results:t}){let i=[],e=[];for(let{call:r,answer:n}of t){let s=String(r);if(s===this.watch){if(n!=="unsupported"&&"ok"in n){let a=n.ok;for(let[l,c]of Object.entries(a?.changed??{}))this.values.set(l,c),i.push(l)}}else if(this.pending.has(s))e.push([this.pending.get(s),n]),this.pending.delete(s)}return{settings:i,replies:e,touched:()=>i.length>0}}ask(t,i,e){let r=Bt(t,i);if(r!=="unsupported"&&"pending"in r){this.pending.set(r.pending.tag,e);return}return r}read_all(){for(let t of this.defaults.keys())this.setting(t)}setting(t){if(!this.values.has(t)){let i=Bt("settings.get",{key:t});if(i!=="unsupported"&&"ok"in i&&i.ok!=null)this.values.set(t,i.ok)}return this.values.get(t)??this.defaults.get(t)}declares(t){return this.defaults.has(t)}default_of(t){return this.defaults.get(t)}kind_of(t){return this.kinds.get(t)}string(t){let i=this.setting(t);return typeof i==="string"||typeof i==="number"?String(i):""}set(t,i){this.values.set(t,i),q("settings.set",{key:t,value:i})}boolean(t){return this.setting(t)===!0}}function yn(t){return t.storage??=new Map}function bn(t,i){let e=yn(t);if(!e.has(i)){let r=Bt("storage.get",{key:i});if(r!=="unsupported"&&"ok"in r)e.set(i,r.ok)}return G(e.get(i))??void 0}function Hs(t,i,e){yn(t).set(i,G(e)),q("storage.set",{key:i,value:e})}function Zs(t,i){yn(t).set(i,null),q("storage.delete",{key:i})}function Eh(t,i){return Number(t.setting(i))||0}function fi(t,i){return Math.round(Eh(t,i))}function Xs(){let t=Bt("app.now");return t!=="unsupported"&&"ok"in t?t.ok:0}function Ks(t){try{let i=z(ht(t.trim(),"#")),e;{let r=tt(i);if(r===3)e=Jt(Yt(Ft(i),(n)=>[n,n]));else if(r===6)e=i;else return}return yt(ye(e,16))}catch(i){return lt(i)}}function Gs(t){return{rows:X(L(t))}}function K(t){return{cells:X(L(t))}}function En(t,i){return{kind:t,text:nt(i,4000)}}function An(t){return En("muted",t)}function Vs(t){return En("heading",t)}function Ys(t,i,e){return{kind:"input",id:t,text:nt(i,64),value:e}}function ui(t,i,e,r,n,s){return{kind:"number",id:t,text:nt(i,64),value:Rh(e),min:r,max:n,step:s}}function Nh(t,i){return{kind:"color",id:t,value:di(i)??""}}function Sn(t,i,e,r){return Pe(t,i,Nh(e,r))}function di(t){if(typeof t!=="string")return;try{let i=z(ht(t.trim(),"#"));if(/[^0-9a-fA-F]/.test(i))return;return V(Ks(t),(e)=>`#${we(e,"06x")}`)}catch(i){return lt(i)}}function Rh(t){if(U(Vn(t),0)&&Math.abs(t)<9000000000000000)return`${F(t)}`;else return Si(t)}function Js(t,i){return{kind:"grid",columns:zt(t,1,8),cells:X(L(i))}}function qs(t){return En("caption",t)}function Pe(t,i,e){return Ih(t,i,[e])}function Ih(t,i,e){return{kind:"setting",text:nt(t,200),description:nt(i,600),cells:X(L(e))}}function Qs(t,i,e,r){return{kind:"toggle",id:t,text:nt(i,200),description:nt(e,600),checked:r}}function to(t,i,e){return{kind:"empty",icon:t,text:nt(i,200),description:nt(e,600)}}function nt(t,i){if(Ft(t).count()<=i)return t;let e=Jt(Ft(t).take(Zn(i,1)));return e=R(e,"…"),e}function eo(t,i){q("ui.set_slot",{slot:t,tree:i})}function On(t){q("ui.toast",{text:nt(t,400)})}var $n=`{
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
`;function Ch(){let i=[["Classic",X(V(L([["classic.neko","Neko","asset:oneko.gif"],["classic.tora","Tora","asset:sheets/tora.png"],["classic.dog","Dog","asset:sheets/dog.png"],["classic.kuroneko","Kuroneko","asset:sheets/kuroneko.png"],["custom","Your own","asset:sheets/custom.png"]]),(r)=>{let n=r[0],s=r[1],a=r[2];return Object.assign(new Ln,{key:n,name:s,src:a,origin:[0,0],source:"Classic"})}))]],e=Ai($n)??void 0;for(let r of ot(L(xe(e?.groups)))){let n=r,s=P(n?.title)??"",a=`asset:sheets/${P(n?.asset)??""}.png`,l=X(V(L(xe(n?.variants)),(c)=>Object.assign(new Ln,{key:P(c?.key)??"",name:P(c?.name)??"",src:G(a),origin:[F(Qt(c?.at[0])??0),F(Qt(c?.at[1])??0)],source:G(s)})));i=R(i,[s,l])}return i}function Bh(t){try{let i=z(yt(Ai($n)));for(let e of ot(z(xe(i?.groups)))){let r=e;for(let n of ot(z(xe(r?.variants)))){let s=n;if(U(s?.key,t)){let a=s?.at;return[z(P(r?.asset)),F(z(Qt(a[0]))),F(z(Qt(a[1])))]}}}return}catch(i){return lt(i)}}function Mh(t){return 1000/F(zt(t,1,60))}function Dh(t){let i=t;if(i==="idle")return[[-3,-3]];else if(i==="alert")return[[-7,-3]];else if(i==="scratchSelf")return[[-5,0],[-6,0],[-7,0]];else if(i==="scratchWallN")return[[0,0],[0,-1]];else if(i==="scratchWallS")return[[-7,-1],[-6,-2]];else if(i==="scratchWallE")return[[-2,-2],[-2,-3]];else if(i==="scratchWallW")return[[-4,0],[-4,-1]];else if(i==="tired")return[[-3,-2]];else if(i==="sleeping")return[[-2,0],[-2,-1]];else if(i==="N")return[[-1,-2],[-1,-3]];else if(i==="NE")return[[0,-2],[0,-3]];else if(i==="E")return[[-3,0],[-3,-1]];else if(i==="SE")return[[-5,-1],[-5,-2]];else if(i==="S")return[[-6,-3],[-7,-2]];else if(i==="SW")return[[-5,-3],[-6,-1]];else if(i==="W")return[[-4,-2],[-4,-3]];else if(i==="NW")return[[-1,0],[-1,-1]];else return[[-3,-3]]}function zh(t){try{if(ie(t,[137,80,78,71,13,10,26,10])&&tt(t)>=24){let i=Ze(z(yt(t.slice(16,20)))),e=Ze(z(yt(t.slice(20,24))));return[i,e]}if((ie(t,Un)||ie(t,Cn))&&tt(t)>=10){let i=F(Li([t[6],t[7]])),e=F(Li([t[8],t[9]]));return[i,e]}return}catch(i){return lt(i)}}function pi(t){try{let i=z(di(t)),e=z(yt(ye(i.slice(1,void 0),16)));return[F(e>>16),e>>8&255,e&255]}catch(i){return lt(i)}}function Fh(t,[i,e],r,n){try{let s=js(new Uint8Array(t)),a=new Uint8Array(131072);for(let l=0;l<128&&l+e<s.height;l++)for(let c=0;c<256&&c+i<s.width;c++){let o=4*((l+e)*s.width+i+c),h=4*(l*256+c),d=s.data[o],u=s.data[o+1],f=s.data[o+2];a.set(d===u&&u===f&&d===255?r:d===u&&u===f&&!d?n:[d,u,f],h),a[h+3]=s.data[o+3]}return mn({data:a,width:256,height:128,channels:4})}catch(s){Gn("Sheet conversion failed: "+s.message);return}}class Ln{key="";name="";src="";origin=[];source=""}class _i{constructor(t){this[0]=t}static new_(t){return new _i(BigInt(t)|1n)}$next(){let t=this[0];return t=BigInt.asUintN(64,t^t<<13n),t^=t>>7n,this[0]=BigInt.asUintN(64,t^t<<17n),Number(this[0]>>11n)/9007199254740992}}class Nn{x=0;y=0;mouse_x=0;mouse_y=0;frame_count=0;idle_time=0;idle_animation=void 0;idle_animation_frame=0;sprite=[];speed=0;random=new _i;static new_(t,i){return Object.assign(new Nn,{x:32,y:32,mouse_x:0,mouse_y:0,frame_count:0,idle_time:0,idle_animation:void 0,idle_animation_frame:0,sprite:[0,0],speed:i,random:_i.new_(t)})}$set_sprite(t,i){let e=Dh(t);this.sprite=e[F(i%F(tt(e)))]}$reset_idle_animation(){this.idle_animation=void 0,this.idle_animation_frame=0}$idle(t,i){if(this.idle_time+=1,this.idle_time>10&&U(Math.floor(this.random.$next()*200),0)&&this.idle_animation==null){let e=["sleeping","scratchSelf"];if(this.x<32)e=R(e,"scratchWallW");if(this.y<32)e=R(e,"scratchWallN");if(this.x>t-32)e=R(e,"scratchWallE");if(this.y>i-32)e=R(e,"scratchWallS");let r=F(Math.floor(this.random.$next()*tt(e)));this.idle_animation=e[Math.min(r,tt(e)-1)]}{let e=this.idle_animation;if(e!=null&&e==="sleeping"){if(this.idle_animation_frame<8)this.$set_sprite("tired",0);else if(this.$set_sprite("sleeping",Math.trunc(this.idle_animation_frame/4)),this.idle_animation_frame>192)this.$reset_idle_animation()}else if(e!=null){let r=e;if(this.$set_sprite(r,this.idle_animation_frame),this.idle_animation_frame>9)this.$reset_idle_animation()}else if(e==null){this.$set_sprite("idle",0);return}}this.idle_animation_frame+=1}$frame(t,i){this.frame_count+=1;let e=this.x-this.mouse_x,r=this.y-this.mouse_y,n=Math.sqrt(e*e+r*r);if(n<this.speed||n<48){this.$idle(t,i);return}if(this.idle_animation=void 0,this.idle_animation_frame=0,this.idle_time>1){this.$set_sprite("alert",0),this.idle_time=Math.min(this.idle_time,7),this.idle_time-=1;return}let s="";if(r/n>0.5)s=R(s,"N");if(r/n<-0.5)s=R(s,"S");if(e/n>0.5)s=R(s,"W");if(e/n<-0.5)s=R(s,"E");let a=this.frame_count;this.$set_sprite(s,a),this.x-=e/n*this.speed,this.y-=r/n*this.speed,this.x=Math.min(Math.max(this.x,16),t-16),this.y=Math.min(Math.max(this.y,16),i-16)}$asleep(){return U(this.idle_animation,"sleeping")&&this.idle_animation_frame>=8}}class io{host=new wn;sheet="";origin=[];group=void 0;search="";neko=void 0;due_ms=void 0;held=void 0;wanted=void 0;$size(){return zt(fi(this.host,"size"),16,128)}$speed(){return zt(fi(this.host,"speed"),1,100)}$fps(){return zt(fi(this.host,"fps"),1,60)}$pet(){return this.host.boolean("pet")}$chosen(){return Ei(bn(this.host,"picked"),()=>"classic.neko")}$choose_sheet(){this.$base_sheet(),this.$recolour()}$recolour(){let t=pi(this.host.string("fur_color"))??[255,255,255],i=pi(this.host.string("outline_color"))??[0,0,0];if(U(t,[255,255,255])&&U(i,[0,0,0])){this.wanted=void 0;return}let e=`${this.sheet}|${this.origin[0]}|${this.origin[1]}|${we(t,"?")}|${we(i,"?")}`;{let n,s,a;if((n=this.held,n!=null)&&(s=n[0],!0)&&(a=n[1],!0)&&U(s,e)){this.sheet=G(a),this.origin=[0,0];return}}this.wanted=G(e);let r=G(this.sheet);{let n=this.host.ask("assets.get",{name:r},`sheet:${e}`);if(n!=null)this.$reply(`sheet:${e}`,n)}}$reply(t,i){let e=i;if(!ge(e,"ok"))return;let r=e.ok;{let n=ht(t,"sheet:");if(n!=null){if(!U(this.wanted,n))return;let s=pi(this.host.string("fur_color"))??[255,255,255],a=pi(this.host.string("outline_color"))??[0,0,0],l=me(P(r?.bytes_base64),He);if(l==null)return;let c=l,o=V(Fn(Xn(n,"|"),1),(y)=>Oi(y)??0),h=[o.next()??0,o.next()??0],d=Fh(c,h,s,a);if(d==null){On("Couldn't recolour this sheet; showing its own colours");return}let f={bytes_base64:Kn(d)},p=`held:${n}`;{let y=this.host.ask("overlay.picture",f,p);if(y!=null)this.$reply(p,y)}}else{let s=ht(t,"held:");if(s!=null){let a=P(r?.image);if(a==null)return;let l=a;if(this.held=[s,l],U(this.wanted,s))this.wanted=void 0,this.sheet=l,this.origin=[0,0],this.$draw()}}}}$base_sheet(){this.origin=[0,0];let t=this.$chosen();{let e,r,n,s;if((e=Bh(t),e!=null)&&(r=e[0],!0)&&(n=e[1],!0)&&(s=e[2],!0)){this.sheet=r,this.origin=[n,s];return}}let i=ht(t,"classic.")??t;this.sheet=(()=>{let e=P(i);if(e==="tora"||e==="dog"||e==="kuroneko")return i;else if(e==="custom"){let r;{let n=this.host.ask("assets.get",{name:"custom"},"custom");if(n!=null&&ge(n,"ok")){let s=n.ok;r=me(me(P(s?.bytes_base64),He),(a)=>zh(a))}else r=void 0}if(U(r,[256,128]))return"custom";else return On(`Couldn't use sheets/custom.png: it has to be a 256 x 128 PNG or GIF in oneko.gif's layout${V(r,(n)=>{let s=n[0],a=n[1];return`, and it is ${s} x ${a}`})??""}; showing the classic cat`),"neko"}else return"neko"})()}$draw_page(){let t=Ch(),i=this.$chosen(),e=te(Yt(L(t),(u)=>{let f=u[1];return L(f)}),(u)=>U(u.key,i)),r=Ei(V(te(L(t),(u)=>{let f=u[1];return zn(L(f),(p)=>U(p.key,i))}),(u)=>{let f=u[0];return G(f)}),()=>"Classic"),n=G(this.group)??r,s=(u,f)=>[u*32,f*32,32,32],a=(u,f)=>{let p=f[0],y=f[1],m=s(p,y),g=m[0],k=m[1],x=m[2],_=m[3];return[u.origin[0]+g,u.origin[1]+k,x,_]},l=(u)=>({kind:"tile",id:`pick.${u.key}`,src:u.src,text:u.name,crop:a(u,[3,3]),hover_crop:a(u,[3,0]),pixelated:!0,width:80,selected:U(u.key,i)}),c=[];{let u=e;if(u!=null)c=R(c,K([{kind:"image",src:u.src,crop:a(u,[7,3]),pixelated:!0,width:96,height:96,text:u.name},Vs(`Chosen: ${u.name}`),An(u.source)]))}c=R(c,K([Pe("Size","Size in pixels. 32 is the original; other sizes scale its pixels without smoothing.",ui("size","",this.$size(),16,128,8))])),c=R(c,K([Pe("Speed","Pixels a tick. 10 is the original (nekoSpeed).",ui("speed","",this.$speed(),1,100,1))])),c=R(c,K([Pe("Fps","Framerate of your buddy: ticks a second. 10 is oneko.js's pace; Equicord's CursorBuddy starts at 24.",ui("fps","",this.$fps(),1,60,1))])),c=R(c,K([Sn("Fur Color","Fur hex color for Oneko","colour.fur",this.host.string("fur_color"))])),c=R(c,K([Sn("Outline Color","Outline hex color for Oneko","colour.outline",this.host.string("outline_color"))])),c=R(c,K([Qs("pet","Petting","It can be petted: it takes clicks on itself.",this.$pet())]));let o=jn(V(L(t),(u)=>{let f=u[1];return tt(f)}));c=R(c,K([Ys("search",`Search ${o} sheets`,this.search)]));let h=this.search.trim().toLowerCase(),d=(u,f)=>{for(let p of ot(Yn(f,28)))u=R(u,K([Js(7,V(L(p),(m)=>l(m)))]))};if(Mt(h)){let u=X(V(L(t),(p)=>{let y=p[0];return P(y)}));c=R(c,K([{kind:"select",id:"group",options:u,value:n}]));let f=X(Yt(qt(L(t),(p)=>{let y=p[0];return U(y,n)}),(p)=>{let y=p[1];return L(y)}));d(c,f)}else{let u=!1;for(let f of ot(t)){let p=f[0],y=f[1],m=X(qt(L(y),(g)=>ee(g.name.toLowerCase(),h)));if(!Mt(m))u=!0,c=R(c,K([qs(p)])),d(c,m)}if(!u)c=R(c,K([to("search","No sheet is called that","Try another name.")]))}c=R(c,K([An("Each sheet's source and licence: sheets/LICENSE-sheets.txt in the plugin. Your own sheet: replace sheets/custom.png with a 256 x 128 PNG in the same layout.")])),eo("settings.page",Gs(c))}$draw(){let t=this.neko;if(t==null)return;let i=t,e=this.$size(),r;if(i.$asleep())r=Math.max(Math.trunc(this.$fps()/2),1);else r=this.$fps();let n={id:"neko",image:this.sheet,x:i.x-e/2,y:i.y-e/2,width:e,height:e,crop:[F(this.origin[0])-i.sprite[0]*32,F(this.origin[1])-i.sprite[1]*32,32,32],clickable:this.$pet()};q("overlay.set",{sprites:[n],fps:r})}$activate(t,i){this.host.load(Ps);for(let r of ot(["size","speed","pet"])){let n=r;{let s,a;if((s=qt(bn(this.host,n),(l)=>l!=null),s!=null)&&(a=s,!0)){if(U(this.host.setting(n),this.host.default_of(n)))this.host.set(n,a);Zs(this.host,n)}}}this.$choose_sheet(),this.$draw_page();let e=Xs();this.neko=Nn.new_(e,this.$speed()),this.$draw();return}$answered(t){let i=this.host.absorb(t),e=i.touched();for(let r of ot(i.replies)){let n=r[0],s=r[1];this.$reply(n,s)}if(e){this.$choose_sheet(),this.$draw_page();let r=this.$speed();{let n,s;if((n=this.neko,n!=null)&&(s=n,!0))s.speed=r}this.$draw()}}$input(t,i){let e=i;if(e?.kind==="overlay_frame"){let{at_ms:r,pointer:n,width:s,height:a}=e;{let l=Mh(this.$fps()),c=this.neko;if(c==null)return;let o=c;{let u,f,p;if((u=n,u!=null)&&(f=u[0],!0)&&(p=u[1],!0))o.mouse_x=f,o.mouse_y=p}let h=this.due_ms??r+l,d=0;while(r>=h&&d<10)o.$frame(s,a),h+=l,d+=1;if(r>=h)h=r+l;this.due_ms=h,this.$draw()}}else if(e?.kind==="widget"&&(()=>{let{slot:r,id:n,value:s}=e;return U(r,"settings.page")})()){let{slot:r,id:n,value:s}=e;{let a=P(n);if(a==="group")this.group=s;else if(a==="size"||a==="speed"||a==="fps"){let l,c;if((l=Hn(s.trim()),!Dt(l))&&(c=l,!0)){this.host.set(n,F(Math.round(c)));let o=this.$speed();{let h,d;if((h=this.neko,h!=null)&&(d=h,!0))d.speed=o}this.$draw()}}else if(a==="pet")this.host.set("pet",U(s,"true")),this.$draw();else if(a==="colour.fur"||a==="colour.outline"){let l=di(s);if(l!=null){let c;if(U(n,"colour.fur"))c="fur_color";else c="outline_color";this.host.set(c,l),this.$choose_sheet(),this.$draw()}}else if(a==="search")this.search=s;else{let l=ht(n,"pick.");if(l!=null)Hs(this.host,"picked",l),this.$choose_sheet(),this.$draw()}}this.$draw_page()}else if(e?.kind==="overlay_click"){{let r,n;if((r=this.neko,r!=null)&&(n=r,!0))n.$reset_idle_animation(),n.idle_time=0,n.$set_sprite("alert",0)}this.$draw()}}}var Tn=new io;Bn({activate(t){Tn.$activate({},t)},input(t){Tn.$input(t,t)},event(t){if(t.results.length)Tn.$answered(t)}});})();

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
