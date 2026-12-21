(()=>{var as=Object.create;var{getPrototypeOf:ls,defineProperty:Ci,getOwnPropertyNames:cs}=Object;var Ui=Object.prototype.hasOwnProperty;function fs(t){return this[t]}var hs,us,ds=(t,n,e)=>{var i=t!=null&&typeof t==="object";if(i){var r=n?hs??=new WeakMap:us??=new WeakMap,o=r.get(t);if(o)return o}e=t!=null?as(ls(t)):{};let l=n||!t||!t.__esModule||!Ui.call(t,"default")?Ci(e,"default",{value:t,enumerable:!0}):e;if(t&&typeof t==="object"||typeof t==="function"){for(let a of cs(t))if(!Ui.call(l,a))Ci(l,a,{get:fs.bind(t,a),enumerable:!0})}if(i)r.set(t,l);return l};var ps=(t,n)=>()=>(n||t((n={exports:{}}).exports,n),n.exports);var Mo=ps(function(mi){function bc(t,n,e,o){var r=0,o=o===void 0?{}:o,l=o.loop===void 0?null:o.loop,a=o.palette===void 0?null:o.palette;if(n<=0||e<=0||n>65535||e>65535)throw Error("Width/Height invalid.");function f(m){var g=m.length;if(g<2||g>256||g&g-1)throw Error("Invalid code/color length, must be power of 2 and 2 .. 256.");return g}t[r++]=71,t[r++]=73,t[r++]=70,t[r++]=56,t[r++]=57,t[r++]=97;var s=0,c=0;if(a!==null){var d=f(a);while(d>>=1)++s;if(d=1<<s,--s,o.background!==void 0){if(c=o.background,c>=d)throw Error("Background index out of range.");if(c===0)throw Error("Background index explicitly passed as 0.")}}if(t[r++]=n&255,t[r++]=n>>8&255,t[r++]=e&255,t[r++]=e>>8&255,t[r++]=(a!==null?128:0)|s,t[r++]=c,t[r++]=0,a!==null)for(var u=0,h=a.length;u<h;++u){var p=a[u];t[r++]=p>>16&255,t[r++]=p>>8&255,t[r++]=p&255}if(l!==null){if(l<0||l>65535)throw Error("Loop count invalid.");t[r++]=33,t[r++]=255,t[r++]=11,t[r++]=78,t[r++]=69,t[r++]=84,t[r++]=83,t[r++]=67,t[r++]=65,t[r++]=80,t[r++]=69,t[r++]=50,t[r++]=46,t[r++]=48,t[r++]=3,t[r++]=1,t[r++]=l&255,t[r++]=l>>8&255,t[r++]=0}var w=!1;this.addFrame=function(m,g,k,x,_,b){if(w===!0)--r,w=!1;if(b=b===void 0?{}:b,m<0||g<0||m>65535||g>65535)throw Error("x/y invalid.");if(k<=0||x<=0||k>65535||x>65535)throw Error("Width/Height invalid.");if(_.length<k*x)throw Error("Not enough pixels for the frame size.");var S=!0,y=b.palette;if(y===void 0||y===null)S=!1,y=a;if(y===void 0||y===null)throw Error("Must supply either a local or global palette.");var O=f(y),A=0;while(O>>=1)++A;O=1<<A;var v=b.delay===void 0?0:b.delay,E=b.disposal===void 0?0:b.disposal;if(E<0||E>3)throw Error("Disposal out of range.");var z=!1,Q=0;if(b.transparent!==void 0&&b.transparent!==null){if(z=!0,Q=b.transparent,Q<0||Q>=O)throw Error("Transparent color index.")}if(E!==0||z||v!==0)t[r++]=33,t[r++]=249,t[r++]=4,t[r++]=E<<2|(z===!0?1:0),t[r++]=v&255,t[r++]=v>>8&255,t[r++]=Q,t[r++]=0;if(t[r++]=44,t[r++]=m&255,t[r++]=m>>8&255,t[r++]=g&255,t[r++]=g>>8&255,t[r++]=k&255,t[r++]=k>>8&255,t[r++]=x&255,t[r++]=x>>8&255,t[r++]=S===!0?128|A-1:0,S===!0)for(var Y=0,st=y.length;Y<st;++Y){var J=y[Y];t[r++]=J>>16&255,t[r++]=J>>8&255,t[r++]=J&255}return r=kc(t,r,A<2?2:A,_),r},this.end=function(){if(w===!1)t[r++]=59,w=!0;return r},this.getOutputBuffer=function(){return t},this.setOutputBuffer=function(m){t=m},this.getOutputBufferPosition=function(){return r},this.setOutputBufferPosition=function(m){r=m}}function kc(t,n,e,i){t[n++]=e;var r=n++,o=1<<e,l=o-1,a=o+1,f=a+1,s=e+1,c=0,d=0;function u(b){while(c>=b)if(t[n++]=d&255,d>>=8,c-=8,n===r+256)t[r]=255,r=n++}function h(b){d|=b<<c,c+=s,u(8)}var p=i[0]&l,w={};h(o);for(var m=1,g=i.length;m<g;++m){var k=i[m]&l,x=p<<8|k,_=w[x];if(_===void 0){d|=p<<c,c+=s;while(c>=8)if(t[n++]=d&255,d>>=8,c-=8,n===r+256)t[r]=255,r=n++;if(f===4096)h(o),f=a+1,s=e+1,w={};else{if(f>=1<<s)++s;w[x]=f++}p=k}else p=_}if(h(p),h(a),u(1),r+1===n)t[r]=0;else t[r]=n-r-1,t[n++]=0;return n}function vc(t){var n=0;if(t[n++]!==71||t[n++]!==73||t[n++]!==70||t[n++]!==56||(t[n++]+1&253)!==56||t[n++]!==97)throw Error("Invalid GIF 87a/89a header.");var e=t[n++]|t[n++]<<8,i=t[n++]|t[n++]<<8,r=t[n++],o=r>>7,l=r&7,a=1<<l+1,f=t[n++];t[n++];var s=null,c=null;if(o)s=n,c=a,n+=a*3;var d=!0,u=[],h=0,p=null,w=0,m=null;this.width=e,this.height=i;while(d&&n<t.length)switch(t[n++]){case 33:switch(t[n++]){case 255:if(t[n]!==11||t[n+1]==78&&t[n+2]==69&&t[n+3]==84&&t[n+4]==83&&t[n+5]==67&&t[n+6]==65&&t[n+7]==80&&t[n+8]==69&&t[n+9]==50&&t[n+10]==46&&t[n+11]==48&&t[n+12]==3&&t[n+13]==1&&t[n+16]==0)n+=14,m=t[n++]|t[n++]<<8,n++;else{n+=12;while(!0){var g=t[n++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;n+=g}}break;case 249:if(t[n++]!==4||t[n+4]!==0)throw Error("Invalid graphics extension block.");var k=t[n++];if(h=t[n++]|t[n++]<<8,p=t[n++],(k&1)===0)p=null;w=k>>2&7,n++;break;case 254:while(!0){var g=t[n++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;n+=g}break;default:throw Error("Unknown graphic control label: 0x"+t[n-1].toString(16))}break;case 44:var x=t[n++]|t[n++]<<8,_=t[n++]|t[n++]<<8,b=t[n++]|t[n++]<<8,S=t[n++]|t[n++]<<8,y=t[n++],O=y>>7,A=y>>6&1,v=y&7,E=1<<v+1,z=s,Q=c,Y=!1;if(O){var Y=!0;z=n,Q=E,n+=E*3}var st=n;n++;while(!0){var g=t[n++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;n+=g}u.push({x,y:_,width:b,height:S,has_local_palette:Y,palette_offset:z,palette_size:Q,data_offset:st,data_length:n-st,transparent_index:p,interlaced:!!A,delay:h,disposal:w});break;case 59:d=!1;break;default:throw Error("Unknown gif block: 0x"+t[n-1].toString(16))}this.numFrames=function(){return u.length},this.loopCount=function(){return m},this.frameInfo=function(J){if(J<0||J>=u.length)throw Error("Frame index out of range.");return u[J]},this.decodeAndBlitFrameBGRA=function(J,at){var R=this.frameInfo(J),ie=R.width*R.height,kt=new Uint8Array(ie);Uo(t,R.data_offset,kt,ie);var{palette_offset:vt,transparent_index:Et}=R;if(Et===null)Et=256;var lt=R.width,At=e-lt,St=lt,re=(R.y*e+R.x)*4,gn=((R.y+R.height)*e+R.x)*4,B=re,Ot=At*4;if(R.interlaced===!0)Ot+=e*4*7;var Tt=8;for(var Nt=0,mn=kt.length;Nt<mn;++Nt){var ct=kt[Nt];if(St===0){if(B+=Ot,St=lt,B>=gn)Ot=At*4+e*4*(Tt-1),B=re+(lt+At)*(Tt<<1),Tt>>=1}if(ct===Et)B+=4;else{var xn=t[vt+ct*3],yn=t[vt+ct*3+1],wn=t[vt+ct*3+2];at[B++]=wn,at[B++]=yn,at[B++]=xn,at[B++]=255}--St}},this.decodeAndBlitFrameRGBA=function(J,at){var R=this.frameInfo(J),ie=R.width*R.height,kt=new Uint8Array(ie);Uo(t,R.data_offset,kt,ie);var{palette_offset:vt,transparent_index:Et}=R;if(Et===null)Et=256;var lt=R.width,At=e-lt,St=lt,re=(R.y*e+R.x)*4,gn=((R.y+R.height)*e+R.x)*4,B=re,Ot=At*4;if(R.interlaced===!0)Ot+=e*4*7;var Tt=8;for(var Nt=0,mn=kt.length;Nt<mn;++Nt){var ct=kt[Nt];if(St===0){if(B+=Ot,St=lt,B>=gn)Ot=At*4+e*4*(Tt-1),B=re+(lt+At)*(Tt<<1),Tt>>=1}if(ct===Et)B+=4;else{var xn=t[vt+ct*3],yn=t[vt+ct*3+1],wn=t[vt+ct*3+2];at[B++]=xn,at[B++]=yn,at[B++]=wn,at[B++]=255}--St}}}function Uo(t,n,e,i){var r=t[n++],o=1<<r,l=o+1,a=l+1,f=r+1,s=(1<<f)-1,c=0,d=0,u=0,h=t[n++],p=new Int32Array(4096),w=null;while(!0){while(c<16){if(h===0)break;if(d|=t[n++]<<c,c+=8,h===1)h=t[n++];else--h}if(c<f)break;var m=d&s;if(d>>=f,c-=f,m===o){a=l+1,f=r+1,s=(1<<f)-1,w=null;continue}else if(m===l)break;var g=m<a?m:w,k=0,x=g;while(x>o)x=p[x]>>8,++k;var _=x,b=u+k+(g!==m?1:0);if(b>i){console.log("Warning, gif stream longer than expected.");return}e[u++]=_,u+=k;var S=u;if(g!==m)e[u++]=_;x=g;while(k--)x=p[x],e[--S]=x&255,x>>=8;if(w!==null&&a<4096){if(p[a++]=w<<8|_,a>=s+1&&f<12)++f,s=s<<1|1}w=m}if(u!==i)console.log("Warning, gif stream shorter than expected.");return e}try{mi.GifWriter=bc,mi.GifReader=vc}catch(t){}});var Mi=[71,73,70,56,55,97],Bi=[71,73,70,56,57,97];var bn=(t)=>yapfast.register(t),Rt=(t,...n)=>yapfast.call(t,...n),X=(t,n)=>{let e=yapfast.post;e(t,n)},kn=(t)=>yapfast.encodeUtf8(t),Li=(t,n=!1)=>yapfast.decodeUtf8(t,n);function Di(t,n="info"){X("log",{level:n,message:t})}class ft{constructor(t){this.values=t,this.index=0}[Symbol.iterator](){return this.remaining()[Symbol.iterator]()}remaining(){return this.values.slice(this.index)}next(){return this.values[this.index++]}count(){return Math.max(this.values.length-this.index,0)}take(t){return pt(this.values.slice(this.index,t<0?t:this.index+t))}}function _s(t){return t==null?[]:t instanceof ft?t.remaining():Array.isArray(t)?t:ArrayBuffer.isView(t)?Array.from(t):[t]}function pt(t){return t instanceof ft?t:new ft(gs(t)?Object.entries(t):_s(t))}var se=(t)=>t instanceof ft?t.remaining():[...t];var zi=(t)=>se(t).join("");function oe(t){if(t instanceof RegExp)return new RegExp(t.source,t.flags);if(t==null||typeof t!=="object"||t instanceof ft)return t;if(ArrayBuffer.isView(t))return t.slice();if(Array.isArray(t))return t.map(oe);let n=Object.create(Object.getPrototypeOf(t));for(let e of Object.keys(t))Object.defineProperty(n,e,{value:oe(t[e]),writable:!0,configurable:!0,enumerable:!0});return n}var q=(t,n)=>t===n||(ArrayBuffer.isView(t)||ArrayBuffer.isView(n))&&t?.length===n?.length&&t?.every((e,i)=>e===n[i])||t==null&&n==null||t!=null&&n!=null&&typeof t==="object"&&typeof n==="object"&&Array.isArray(t)===Array.isArray(n)&&Object.keys(t).length===Object.keys(n).length&&Object.keys(t).every((e)=>jt(n,e)&&q(t[e],n[e])),jt=(t,n)=>t!=null&&Object.hasOwn(t,n),gs=(t)=>t!=null&&typeof t==="object"&&!Array.isArray(t)&&!ArrayBuffer.isView(t);var Fi=(t)=>({failure:t}),Ie=(t)=>jt(t,"failure"),Ce=(t)=>Ie(t)?void 0:t;class vn{constructor(t){this.value=t}}function Ue(t){if(t==null||Ie(t))throw new vn(t);return t}function Me(t){if(t instanceof vn)return t.value;throw t}var Be=(t,n)=>t instanceof ft?pt(t.remaining().map((e)=>n(e))):t==null||Ie(t)?t:n(t),En=Be,Le=(t,n)=>t instanceof ft?pt(t.remaining().filter(n)):t!=null&&n(t)?t:void 0;function De(t,n){if(t==null)return;if(n?.start!=null&&n[Symbol.iterator])return n.start>=0&&n.start<=t.length&&(n.end??0)<=t.length?t.slice(n.start,n.end):void 0;if(jt(t,n))return t[n]}var j=(t)=>t instanceof ft?zi(t):typeof t==="string"?t:typeof t?.start==="function"?t.text:void 0;var ae=(t)=>Array.isArray(t)?t:void 0;var Ht=(t)=>Number.isInteger(t)&&t>=0?t:void 0;function An(t){try{return JSON.parse(t)}catch(n){return Fi(String(n))}}var Sn=(t)=>typeof t==="object"?JSON.stringify(t):String(t);function le(t,n){if(n==="0<3")return String(t).padEnd(3,"0");if(n==="+")return(t>=0?"+":"")+t;if(n==="?")return JSON.stringify(t);let e=/^0?(\d*)(?:\.(\d+))?([xXb]?)$/.exec(n);if(!e)return String(t);let i=e[3]?Number(t).toString(e[3]==="b"?2:16):e[2]?Number(t).toFixed(Number(e[2])):String(t);return(e[3]==="X"?i.toUpperCase():i).padStart(Number(e[1]),n.startsWith("0")?"0":" ")}var W=(t)=>typeof t==="string"&&[...t].length===1?t.codePointAt(0)??0:Math.trunc(t),{MAX_SAFE_INTEGER:af,MIN_SAFE_INTEGER:lf}=Number;var On=(t)=>/^[+-]?\d+$/.test(t)?Number(t):void 0,$i=(t)=>t!==""&&Number.isFinite(+t)?+t:void 0,Tn=(t,n)=>Number.isNaN(parseInt(t,n))?void 0:parseInt(t,n);var It=(t,n,e)=>Math.min(e,Math.max(n,t));var cf=String.fromCodePoint;function ms(t,n){return typeof t==="function"?t(n):Array.isArray(t)?t.includes(n):t===n}var Zt=(t,n)=>typeof t!=="string"&&typeof n!=="function"?n.every((e,i)=>t[i]===e):typeof n==="string"?t.startsWith(n):ms(n,t[0]);var _t=(t,n)=>Zt(t,n)?t.slice(typeof n==="string"?n.length:1):void 0;var Nn=kn;var Pi=(t)=>Li(t instanceof Uint8Array?t:new Uint8Array(t),!0)??"";function ji(t){let n=typeof t==="string"?kn(t):t;return(n instanceof Uint8Array?n:new Uint8Array(n)).toBase64()}function ze(t){if(typeof t!=="string"||/\s/.test(t))return;try{return Uint8Array.fromBase64(t)}catch(n){if(!(n instanceof SyntaxError))throw n}}var Fe=(t)=>t.reduce((n,e)=>n*256+e,0),Rn=(t)=>Fe([...t].reverse());var Hi=(t)=>Di(t,"warn");var Zi=(t)=>t-Math.trunc(t);function Xi(t,n){let e=[];for(let i=0;i<t.length;i+=n)e.push(t.slice(i,i+n));return pt(e)}globalThis.TextEncoder??=class{encode(t){return Nn(t)}};globalThis.TextDecoder??=class{constructor(t){this.latin=t==="latin1"}decode(t){return this.latin?Array.from(t,(n)=>String.fromCharCode(n)).join(""):Pi(t)}};function In(t,n="utf8"){return new TextDecoder(n).decode(t)}var xs=new TextEncoder;function Wi(t){return xs.encode(t)}var ys=8192,ws=(()=>{let t=new Uint8Array(4),n=new Uint32Array(t.buffer);return!((n[0]=1)&t[0])})(),Cn={int8:globalThis.Int8Array,uint8:globalThis.Uint8Array,int16:globalThis.Int16Array,uint16:globalThis.Uint16Array,int32:globalThis.Int32Array,uint32:globalThis.Uint32Array,uint64:globalThis.BigUint64Array,int64:globalThis.BigInt64Array,float32:globalThis.Float32Array,float64:globalThis.Float64Array};class Ct{buffer;byteLength;byteOffset;length;offset;lastWrittenByte;littleEndian;_data;_mark;_marks;constructor(t=ys,n={}){let e=!1;if(typeof t==="number")t=new ArrayBuffer(t);else e=!0,this.lastWrittenByte=t.byteLength;let i=n.offset?n.offset>>>0:0,r=t.byteLength-i,o=i;if(ArrayBuffer.isView(t)||t instanceof Ct){if(t.byteLength!==t.buffer.byteLength)o=t.byteOffset+i;t=t.buffer}if(e)this.lastWrittenByte=r;else this.lastWrittenByte=0;this.buffer=t,this.length=r,this.byteLength=r,this.byteOffset=o,this.offset=0,this.littleEndian=!0,this._data=new DataView(this.buffer,o,r),this._mark=0,this._marks=[]}available(t=1){return this.offset+t<=this.length}isLittleEndian(){return this.littleEndian}setLittleEndian(){return this.littleEndian=!0,this}isBigEndian(){return!this.littleEndian}setBigEndian(){return this.littleEndian=!1,this}skip(t=1){return this.offset+=t,this}back(t=1){return this.offset-=t,this}seek(t){return this.offset=t,this}mark(){return this._mark=this.offset,this}reset(){return this.offset=this._mark,this}pushMark(){return this._marks.push(this.offset),this}popMark(){let t=this._marks.pop();if(t===void 0)throw Error("Mark stack empty");return this.seek(t),this}rewind(){return this.offset=0,this}ensureAvailable(t=1){if(!this.available(t)){let e=(this.offset+t)*2,i=new Uint8Array(e);i.set(new Uint8Array(this.buffer)),this.buffer=i.buffer,this.length=e,this.byteLength=e,this._data=new DataView(this.buffer)}return this}readBoolean(){return this.readUint8()!==0}readInt8(){return this._data.getInt8(this.offset++)}readUint8(){return this._data.getUint8(this.offset++)}readByte(){return this.readUint8()}readBytes(t=1){return this.readArray(t,"uint8")}readArray(t,n){let e=Cn[n].BYTES_PER_ELEMENT*t,i=this.byteOffset+this.offset,r=this.buffer.slice(i,i+e);if(this.littleEndian===ws&&n!=="uint8"&&n!=="int8"){let l=new Uint8Array(this.buffer.slice(i,i+e));l.reverse();let a=new Cn[n](l.buffer);return this.offset+=e,a.reverse(),a}let o=new Cn[n](r);return this.offset+=e,o}readInt16(){let t=this._data.getInt16(this.offset,this.littleEndian);return this.offset+=2,t}readUint16(){let t=this._data.getUint16(this.offset,this.littleEndian);return this.offset+=2,t}readInt32(){let t=this._data.getInt32(this.offset,this.littleEndian);return this.offset+=4,t}readUint32(){let t=this._data.getUint32(this.offset,this.littleEndian);return this.offset+=4,t}readFloat32(){let t=this._data.getFloat32(this.offset,this.littleEndian);return this.offset+=4,t}readFloat64(){let t=this._data.getFloat64(this.offset,this.littleEndian);return this.offset+=8,t}readBigInt64(){let t=this._data.getBigInt64(this.offset,this.littleEndian);return this.offset+=8,t}readBigUint64(){let t=this._data.getBigUint64(this.offset,this.littleEndian);return this.offset+=8,t}readChar(){return String.fromCharCode(this.readInt8())}readChars(t=1){let n="";for(let e=0;e<t;e++)n+=this.readChar();return n}readUtf8(t=1){return In(this.readBytes(t))}decodeText(t=1,n="utf8"){return In(this.readBytes(t),n)}writeBoolean(t){return this.writeUint8(t?255:0),this}writeInt8(t){return this.ensureAvailable(1),this._data.setInt8(this.offset++,t),this._updateLastWrittenByte(),this}writeUint8(t){return this.ensureAvailable(1),this._data.setUint8(this.offset++,t),this._updateLastWrittenByte(),this}writeByte(t){return this.writeUint8(t)}writeBytes(t){this.ensureAvailable(t.length);for(let n=0;n<t.length;n++)this._data.setUint8(this.offset++,t[n]);return this._updateLastWrittenByte(),this}writeInt16(t){return this.ensureAvailable(2),this._data.setInt16(this.offset,t,this.littleEndian),this.offset+=2,this._updateLastWrittenByte(),this}writeUint16(t){return this.ensureAvailable(2),this._data.setUint16(this.offset,t,this.littleEndian),this.offset+=2,this._updateLastWrittenByte(),this}writeInt32(t){return this.ensureAvailable(4),this._data.setInt32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeUint32(t){return this.ensureAvailable(4),this._data.setUint32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeFloat32(t){return this.ensureAvailable(4),this._data.setFloat32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeFloat64(t){return this.ensureAvailable(8),this._data.setFloat64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeBigInt64(t){return this.ensureAvailable(8),this._data.setBigInt64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeBigUint64(t){return this.ensureAvailable(8),this._data.setBigUint64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeChar(t){return this.writeUint8(t.charCodeAt(0))}writeChars(t){for(let n=0;n<t.length;n++)this.writeUint8(t.charCodeAt(n));return this}writeUtf8(t){return this.writeBytes(Wi(t))}toArray(){return new Uint8Array(this.buffer,this.byteOffset,this.lastWrittenByte)}getWrittenByteLength(){return this.lastWrittenByte-this.byteOffset}_updateLastWrittenByte(){if(this.offset>this.lastWrittenByte)this.lastWrittenByte=this.offset}}/*! pako 2.2.0 https://github.com/nodeca/pako @license (MIT AND Zlib) */function Jt(t){let n=t.length;while(--n>=0)t[n]=0}var bs=0,Ur=1,ks=2,vs=3,Es=258,ni=29,ke=256,_e=ke+1+ni,Gt=30,ii=19,Mr=2*_e+1,Ut=15,Un=16,As=7,ri=256,Br=16,Lr=17,Dr=18,Gn=new Uint8Array([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0]),We=new Uint8Array([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13]),Ss=new Uint8Array([0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7]),zr=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Os=512,ut=Array((_e+2)*2);Jt(ut);var ue=Array(Gt*2);Jt(ue);var ge=Array(Os);Jt(ge);var me=Array(Es-vs+1);Jt(me);var oi=Array(ni);Jt(oi);var Ge=Array(Gt);Jt(Ge);function Mn(t,n,e,i,r){this.static_tree=t,this.extra_bits=n,this.extra_base=e,this.elems=i,this.max_length=r,this.has_stree=t&&t.length}var Fr,$r,Pr;function Bn(t,n){this.dyn_tree=t,this.max_code=0,this.stat_desc=n}var jr=(t)=>t<256?ge[t]:ge[256+(t>>>7)],xe=(t,n)=>{t.pending_buf[t.pending++]=n&255,t.pending_buf[t.pending++]=n>>>8&255},F=(t,n,e)=>{if(t.bi_valid>Un-e)t.bi_buf|=n<<t.bi_valid&65535,xe(t,t.bi_buf),t.bi_buf=n>>Un-t.bi_valid,t.bi_valid+=e-Un;else t.bi_buf|=n<<t.bi_valid&65535,t.bi_valid+=e},nt=(t,n,e)=>{F(t,e[n*2],e[n*2+1])},Hr=(t,n)=>{let e=0;do e|=t&1,t>>>=1,e<<=1;while(--n>0);return e>>>1},Ts=(t)=>{if(t.bi_valid===16)xe(t,t.bi_buf),t.bi_buf=0,t.bi_valid=0;else if(t.bi_valid>=8)t.pending_buf[t.pending++]=t.bi_buf&255,t.bi_buf>>=8,t.bi_valid-=8},Ns=(t,n)=>{let{dyn_tree:e,max_code:i}=n,r=n.stat_desc.static_tree,o=n.stat_desc.has_stree,l=n.stat_desc.extra_bits,a=n.stat_desc.extra_base,f=n.stat_desc.max_length,s,c,d,u,h,p,w=0;for(u=0;u<=Ut;u++)t.bl_count[u]=0;e[t.heap[t.heap_max]*2+1]=0;for(s=t.heap_max+1;s<Mr;s++){if(c=t.heap[s],u=e[e[c*2+1]*2+1]+1,u>f)u=f,w++;if(e[c*2+1]=u,c>i)continue;if(t.bl_count[u]++,h=0,c>=a)h=l[c-a];if(p=e[c*2],t.opt_len+=p*(u+h),o)t.static_len+=p*(r[c*2+1]+h)}if(w===0)return;do{u=f-1;while(t.bl_count[u]===0)u--;t.bl_count[u]--,t.bl_count[u+1]+=2,t.bl_count[f]--,w-=2}while(w>0);for(u=f;u!==0;u--){c=t.bl_count[u];while(c!==0){if(d=t.heap[--s],d>i)continue;if(e[d*2+1]!==u)t.opt_len+=(u-e[d*2+1])*e[d*2],e[d*2+1]=u;c--}}},Zr=(t,n,e)=>{let i=Array(Ut+1),r=0,o,l;for(o=1;o<=Ut;o++)r=r+e[o-1]<<1,i[o]=r;for(l=0;l<=n;l++){let a=t[l*2+1];if(a===0)continue;t[l*2]=Hr(i[a]++,a)}},Rs=()=>{let t,n,e,i,r,o=Array(Ut+1);e=0;for(i=0;i<ni-1;i++){oi[i]=e;for(t=0;t<1<<Gn[i];t++)me[e++]=i}me[e-1]=i,r=0;for(i=0;i<16;i++){Ge[i]=r;for(t=0;t<1<<We[i];t++)ge[r++]=i}r>>=7;for(;i<Gt;i++){Ge[i]=r<<7;for(t=0;t<1<<We[i]-7;t++)ge[256+r++]=i}for(n=0;n<=Ut;n++)o[n]=0;t=0;while(t<=143)ut[t*2+1]=8,t++,o[8]++;while(t<=255)ut[t*2+1]=9,t++,o[9]++;while(t<=279)ut[t*2+1]=7,t++,o[7]++;while(t<=287)ut[t*2+1]=8,t++,o[8]++;Zr(ut,_e+1,o);for(t=0;t<Gt;t++)ue[t*2+1]=5,ue[t*2]=Hr(t,5);Fr=new Mn(ut,Gn,ke+1,_e,Ut),$r=new Mn(ue,We,0,Gt,Ut),Pr=new Mn([],Ss,0,ii,As)},Xr=(t)=>{let n;for(n=0;n<_e;n++)t.dyn_ltree[n*2]=0;for(n=0;n<Gt;n++)t.dyn_dtree[n*2]=0;for(n=0;n<ii;n++)t.bl_tree[n*2]=0;t.dyn_ltree[ri*2]=1,t.opt_len=t.static_len=0,t.sym_next=t.matches=0},Wr=(t)=>{if(t.bi_valid>8)xe(t,t.bi_buf);else if(t.bi_valid>0)t.pending_buf[t.pending++]=t.bi_buf;t.bi_buf=0,t.bi_valid=0},Gi=(t,n,e,i)=>{let r=n*2,o=e*2;return t[r]<t[o]||t[r]===t[o]&&i[n]<=i[e]},Ln=(t,n,e)=>{let i=t.heap[e],r=e<<1;while(r<=t.heap_len){if(r<t.heap_len&&Gi(n,t.heap[r+1],t.heap[r],t.depth))r++;if(Gi(n,i,t.heap[r],t.depth))break;t.heap[e]=t.heap[r],e=r,r<<=1}t.heap[e]=i},Ki=(t,n,e)=>{let i,r,o=0,l,a;if(t.sym_next!==0)do if(i=t.pending_buf[t.sym_buf+o++]&255,i+=(t.pending_buf[t.sym_buf+o++]&255)<<8,r=t.pending_buf[t.sym_buf+o++],i===0)nt(t,r,n);else{if(l=me[r],nt(t,l+ke+1,n),a=Gn[l],a!==0)r-=oi[l],F(t,r,a);if(i--,l=jr(i),nt(t,l,e),a=We[l],a!==0)i-=Ge[l],F(t,i,a)}while(o<t.sym_next);nt(t,ri,n)},Kn=(t,n)=>{let e=n.dyn_tree,i=n.stat_desc.static_tree,r=n.stat_desc.has_stree,o=n.stat_desc.elems,l,a,f=-1,s;t.heap_len=0,t.heap_max=Mr;for(l=0;l<o;l++)if(e[l*2]!==0)t.heap[++t.heap_len]=f=l,t.depth[l]=0;else e[l*2+1]=0;while(t.heap_len<2)if(s=t.heap[++t.heap_len]=f<2?++f:0,e[s*2]=1,t.depth[s]=0,t.opt_len--,r)t.static_len-=i[s*2+1];n.max_code=f;for(l=t.heap_len>>1;l>=1;l--)Ln(t,e,l);s=o;do l=t.heap[1],t.heap[1]=t.heap[t.heap_len--],Ln(t,e,1),a=t.heap[1],t.heap[--t.heap_max]=l,t.heap[--t.heap_max]=a,e[s*2]=e[l*2]+e[a*2],t.depth[s]=(t.depth[l]>=t.depth[a]?t.depth[l]:t.depth[a])+1,e[l*2+1]=e[a*2+1]=s,t.heap[1]=s++,Ln(t,e,1);while(t.heap_len>=2);t.heap[--t.heap_max]=t.heap[1],Ns(t,n),Zr(e,f,t.bl_count)},Vi=(t,n,e)=>{let i,r=-1,o,l=n[1],a=0,f=7,s=4;if(l===0)f=138,s=3;n[(e+1)*2+1]=65535;for(i=0;i<=e;i++){if(o=l,l=n[(i+1)*2+1],++a<f&&o===l)continue;else if(a<s)t.bl_tree[o*2]+=a;else if(o!==0){if(o!==r)t.bl_tree[o*2]++;t.bl_tree[Br*2]++}else if(a<=10)t.bl_tree[Lr*2]++;else t.bl_tree[Dr*2]++;if(a=0,r=o,l===0)f=138,s=3;else if(o===l)f=6,s=3;else f=7,s=4}},Yi=(t,n,e)=>{let i,r=-1,o,l=n[1],a=0,f=7,s=4;if(l===0)f=138,s=3;for(i=0;i<=e;i++){if(o=l,l=n[(i+1)*2+1],++a<f&&o===l)continue;else if(a<s)do nt(t,o,t.bl_tree);while(--a!==0);else if(o!==0){if(o!==r)nt(t,o,t.bl_tree),a--;nt(t,Br,t.bl_tree),F(t,a-3,2)}else if(a<=10)nt(t,Lr,t.bl_tree),F(t,a-3,3);else nt(t,Dr,t.bl_tree),F(t,a-11,7);if(a=0,r=o,l===0)f=138,s=3;else if(o===l)f=6,s=3;else f=7,s=4}},Is=(t)=>{let n;Vi(t,t.dyn_ltree,t.l_desc.max_code),Vi(t,t.dyn_dtree,t.d_desc.max_code),Kn(t,t.bl_desc);for(n=ii-1;n>=3;n--)if(t.bl_tree[zr[n]*2+1]!==0)break;return t.opt_len+=3*(n+1)+5+5+4,n},Cs=(t,n,e,i)=>{let r;F(t,n-257,5),F(t,e-1,5),F(t,i-4,4);for(r=0;r<i;r++)F(t,t.bl_tree[zr[r]*2+1],3);Yi(t,t.dyn_ltree,n-1),Yi(t,t.dyn_dtree,e-1)},Us=(t)=>{let n=4093624447,e;for(e=0;e<=31;e++,n>>>=1)if(n&1&&t.dyn_ltree[e*2]!==0)return 0;if(t.dyn_ltree[18]!==0||t.dyn_ltree[20]!==0||t.dyn_ltree[26]!==0)return 1;for(e=32;e<ke;e++)if(t.dyn_ltree[e*2]!==0)return 1;return 0},Ji=!1,Ms=(t)=>{if(!Ji)Rs(),Ji=!0;t.l_desc=new Bn(t.dyn_ltree,Fr),t.d_desc=new Bn(t.dyn_dtree,$r),t.bl_desc=new Bn(t.bl_tree,Pr),t.bi_buf=0,t.bi_valid=0,Xr(t)},Gr=(t,n,e,i)=>{if(F(t,(bs<<1)+(i?1:0),3),Wr(t),xe(t,e),xe(t,~e),e)t.pending_buf.set(t.window.subarray(n,n+e),t.pending);t.pending+=e},Bs=(t)=>{F(t,Ur<<1,3),nt(t,ri,ut),Ts(t)},Ls=(t,n,e,i)=>{let r,o,l=0;if(t.level>0){if(t.strm.data_type===2)t.strm.data_type=Us(t);if(Kn(t,t.l_desc),Kn(t,t.d_desc),l=Is(t),r=t.opt_len+3+7>>>3,o=t.static_len+3+7>>>3,o<=r)r=o}else r=o=e+5;if(e+4<=r&&n!==-1)Gr(t,n,e,i);else if(t.strategy===4||o===r)F(t,(Ur<<1)+(i?1:0),3),Ki(t,ut,ue);else F(t,(ks<<1)+(i?1:0),3),Cs(t,t.l_desc.max_code+1,t.d_desc.max_code+1,l+1),Ki(t,t.dyn_ltree,t.dyn_dtree);if(Xr(t),i)Wr(t)},Ds=(t,n,e)=>{if(t.pending_buf[t.sym_buf+t.sym_next++]=n,t.pending_buf[t.sym_buf+t.sym_next++]=n>>8,t.pending_buf[t.sym_buf+t.sym_next++]=e,n===0)t.dyn_ltree[e*2]++;else t.matches++,n--,t.dyn_ltree[(me[e]+ke+1)*2]++,t.dyn_dtree[jr(n)*2]++;return t.sym_next===t.sym_end},zs=Ms,Fs=Gr,$s=Ls,Ps=Ds,js=Bs,Hs={_tr_init:zs,_tr_stored_block:Fs,_tr_flush_block:$s,_tr_tally:Ps,_tr_align:js},Zs=(t,n,e,i)=>{let r=t&65535|0,o=t>>>16&65535|0,l=0;while(e!==0){l=e>2000?2000:e,e-=l;do r=r+n[i++]|0,o=o+r|0;while(--l);r%=65521,o%=65521}return r|o<<16|0},ye=Zs,Xs=()=>{let t,n=[];for(var e=0;e<256;e++){t=e;for(var i=0;i<8;i++)t=t&1?3988292384^t>>>1:t>>>1;n[e]=t}return n},Ws=new Uint32Array(Xs()),Gs=(t,n,e,i)=>{let r=Ws,o=i+e;t^=-1;for(let l=i;l<o;l++)t=t>>>8^r[(t^n[l])&255];return t^-1},M=Gs,Lt={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"},qt={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_MEM_ERROR:-4,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8},{_tr_init:Ks,_tr_stored_block:Vn,_tr_flush_block:Vs,_tr_tally:xt,_tr_align:Ys}=Hs,{Z_NO_FLUSH:yt,Z_PARTIAL_FLUSH:Js,Z_FULL_FLUSH:qs,Z_FINISH:G,Z_BLOCK:qi,Z_OK:L,Z_STREAM_END:Qi,Z_STREAM_ERROR:it,Z_DATA_ERROR:Qs,Z_BUF_ERROR:Dn,Z_DEFAULT_COMPRESSION:ta,Z_FILTERED:ea,Z_HUFFMAN_ONLY:Pe,Z_RLE:na,Z_FIXED:ia,Z_DEFAULT_STRATEGY:ra,Z_UNKNOWN:oa,Z_DEFLATED:Ye}=qt,sa=9,aa=15,la=8,ca=29,fa=256,Yn=fa+1+ca,ha=30,ua=19,da=2*Yn+1,pa=15,T=3,mt=258,rt=mt+T+1,_a=32,Vt=42,si=57,Jn=69,qn=73,Qn=91,ti=103,Mt=113,fe=666,D=1,Qt=2,Dt=3,te=4,ga=3,Bt=(t,n)=>(t.msg=Lt[n],n),tr=(t)=>t*2-(t>4?9:0),gt=(t)=>{let n=t.length;while(--n>=0)t[n]=0},ma=(t)=>{let n,e,i,r=t.w_size;n=t.hash_size,i=n;do e=t.head[--i],t.head[i]=e>=r?e-r:0;while(--n);n=r,i=n;do e=t.prev[--i],t.prev[i]=e>=r?e-r:0;while(--n)},ai=(t,n,e)=>(n<<t.hash_shift^e)&t.hash_mask,zt=(t,n)=>{let e;if(t.legacy_hash)e=t.ins_h=ai(t,t.ins_h,t.window[n+T-1]);else{let r=t.window,o=r[n]|r[n+1]<<8|r[n+2]<<16|r[n+3]<<24;e=t.ins_h=Math.imul(o,66521)+66521>>>16&t.hash_mask}let i=t.prev[n&t.w_mask]=t.head[e];return t.head[e]=n,i},H=(t)=>{let n=t.state,e=n.pending;if(e>t.avail_out)e=t.avail_out;if(e===0)return;if(t.output.set(n.pending_buf.subarray(n.pending_out,n.pending_out+e),t.next_out),t.next_out+=e,n.pending_out+=e,t.total_out+=e,t.avail_out-=e,n.pending-=e,n.pending===0)n.pending_out=0},Z=(t,n)=>{Vs(t,t.block_start>=0?t.block_start:-1,t.strstart-t.block_start,n),t.block_start=t.strstart,H(t.strm)},N=(t,n)=>{t.pending_buf[t.pending++]=n},ce=(t,n)=>{t.pending_buf[t.pending++]=n>>>8&255,t.pending_buf[t.pending++]=n&255},ei=(t,n,e,i)=>{let r=t.avail_in;if(r>i)r=i;if(r===0)return 0;if(t.avail_in-=r,n.set(t.input.subarray(t.next_in,t.next_in+r),e),t.state.wrap===1)t.adler=ye(t.adler,n,r,e);else if(t.state.wrap===2)t.adler=M(t.adler,n,r,e);return t.next_in+=r,t.total_in+=r,r},Kr=(t,n)=>{let{max_chain_length:e,strstart:i}=t,r,o,{prev_length:l,nice_match:a}=t,f=t.strstart>t.w_size-rt?t.strstart-(t.w_size-rt):0,{window:s,w_mask:c,prev:d}=t,u=t.strstart+mt,h=s[i+l-1],p=s[i+l];if(t.prev_length>=t.good_match)e>>=2;if(a>t.lookahead)a=t.lookahead;do{if(r=n,s[r+l]!==p||s[r+l-1]!==h||s[r]!==s[i]||s[++r]!==s[i+1])continue;i+=2,r++;do;while(s[++i]===s[++r]&&s[++i]===s[++r]&&s[++i]===s[++r]&&s[++i]===s[++r]&&s[++i]===s[++r]&&s[++i]===s[++r]&&s[++i]===s[++r]&&s[++i]===s[++r]&&i<u);if(o=mt-(u-i),i=u-mt,o>l){if(t.match_start=n,l=o,o>=a)break;h=s[i+l-1],p=s[i+l]}}while((n=d[n&c])>f&&--e!==0);if(l<=t.lookahead)return l;return t.lookahead},Yt=(t)=>{let n=t.w_size,e,i,r;do{if(i=t.window_size-t.lookahead-t.strstart,t.strstart>=n+(n-rt)){if(t.window.set(t.window.subarray(n,n+n-i),0),t.match_start-=n,t.strstart-=n,t.block_start-=n,t.insert>t.strstart)t.insert=t.strstart;ma(t),i+=n}if(t.strm.avail_in===0)break;if(e=ei(t.strm,t.window,t.strstart+t.lookahead,i),t.lookahead+=e,!t.legacy_hash){if(t.lookahead+t.insert>T){r=t.strstart-t.insert;while(t.insert)if(zt(t,r),r++,t.insert--,t.lookahead+t.insert<=T)break}}else if(t.lookahead+t.insert>=T){r=t.strstart-t.insert,t.ins_h=t.window[r],t.ins_h=ai(t,t.ins_h,t.window[r+1]);while(t.insert)if(zt(t,r),r++,t.insert--,t.lookahead+t.insert<T)break}}while(t.lookahead<rt&&t.strm.avail_in!==0)},Vr=(t,n)=>{let e=t.pending_buf_size-5>t.w_size?t.w_size:t.pending_buf_size-5,i,r,o,l=0,a=t.strm.avail_in;do{if(i=65535,o=t.bi_valid+42>>3,t.strm.avail_out<o)break;if(o=t.strm.avail_out-o,r=t.strstart-t.block_start,i>r+t.strm.avail_in)i=r+t.strm.avail_in;if(i>o)i=o;if(i<e&&(i===0&&n!==G||n===yt||i!==r+t.strm.avail_in))break;if(l=n===G&&i===r+t.strm.avail_in?1:0,Vn(t,0,0,l),t.pending_buf[t.pending-4]=i,t.pending_buf[t.pending-3]=i>>8,t.pending_buf[t.pending-2]=~i,t.pending_buf[t.pending-1]=~i>>8,H(t.strm),r){if(r>i)r=i;t.strm.output.set(t.window.subarray(t.block_start,t.block_start+r),t.strm.next_out),t.strm.next_out+=r,t.strm.avail_out-=r,t.strm.total_out+=r,t.block_start+=r,i-=r}if(i)ei(t.strm,t.strm.output,t.strm.next_out,i),t.strm.next_out+=i,t.strm.avail_out-=i,t.strm.total_out+=i}while(l===0);if(a-=t.strm.avail_in,a){if(a>=t.w_size)t.matches=2,t.window.set(t.strm.input.subarray(t.strm.next_in-t.w_size,t.strm.next_in),0),t.strstart=t.w_size,t.insert=t.strstart;else{if(t.window_size-t.strstart<=a){if(t.strstart-=t.w_size,t.window.set(t.window.subarray(t.w_size,t.w_size+t.strstart),0),t.matches<2)t.matches++;if(t.insert>t.strstart)t.insert=t.strstart}t.window.set(t.strm.input.subarray(t.strm.next_in-a,t.strm.next_in),t.strstart),t.strstart+=a,t.insert+=a>t.w_size-t.insert?t.w_size-t.insert:a}t.block_start=t.strstart}if(t.high_water<t.strstart)t.high_water=t.strstart;if(l)return te;if(n!==yt&&n!==G&&t.strm.avail_in===0&&t.strstart===t.block_start)return Qt;if(o=t.window_size-t.strstart,t.strm.avail_in>o&&t.block_start>=t.w_size){if(t.block_start-=t.w_size,t.strstart-=t.w_size,t.window.set(t.window.subarray(t.w_size,t.w_size+t.strstart),0),t.matches<2)t.matches++;if(o+=t.w_size,t.insert>t.strstart)t.insert=t.strstart}if(o>t.strm.avail_in)o=t.strm.avail_in;if(o)ei(t.strm,t.window,t.strstart,o),t.strstart+=o,t.insert+=o>t.w_size-t.insert?t.w_size-t.insert:o;if(t.high_water<t.strstart)t.high_water=t.strstart;if(o=t.bi_valid+42>>3,o=t.pending_buf_size-o>65535?65535:t.pending_buf_size-o,e=o>t.w_size?t.w_size:o,r=t.strstart-t.block_start,r>=e||(r||n===G)&&n!==yt&&t.strm.avail_in===0&&r<=o)i=r>o?o:r,l=n===G&&t.strm.avail_in===0&&i===r?1:0,Vn(t,t.block_start,i,l),t.block_start+=i,H(t.strm);return l?Dt:D},zn=(t,n)=>{let e,i;for(;;){if(t.lookahead<rt){if(Yt(t),t.lookahead<rt&&n===yt)return D;if(t.lookahead===0)break}if(e=0,t.lookahead>=T)e=zt(t,t.strstart);if(e!==0&&t.strstart-e<=t.w_size-rt)t.match_length=Kr(t,e);if(t.match_length>=T){if(i=xt(t,t.strstart-t.match_start,t.match_length-T),t.lookahead-=t.match_length,t.match_length<=t.max_lazy_match&&t.lookahead>=T){t.match_length--;do t.strstart++,e=zt(t,t.strstart);while(--t.match_length!==0);t.strstart++}else if(t.strstart+=t.match_length,t.match_length=0,t.legacy_hash)t.ins_h=t.window[t.strstart],t.ins_h=ai(t,t.ins_h,t.window[t.strstart+1])}else i=xt(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++;if(i){if(Z(t,!1),t.strm.avail_out===0)return D}}if(t.insert=t.strstart<T-1?t.strstart:T-1,n===G){if(Z(t,!0),t.strm.avail_out===0)return Dt;return te}if(t.sym_next){if(Z(t,!1),t.strm.avail_out===0)return D}return Qt},Xt=(t,n)=>{let e,i,r;for(;;){if(t.lookahead<rt){if(Yt(t),t.lookahead<rt&&n===yt)return D;if(t.lookahead===0)break}if(e=0,t.lookahead>=T)e=zt(t,t.strstart);if(t.prev_length=t.match_length,t.prev_match=t.match_start,t.match_length=T-1,e!==0&&t.prev_length<t.max_lazy_match&&t.strstart-e<=t.w_size-rt){if(t.match_length=Kr(t,e),t.match_length<=5&&(t.strategy===ea||t.match_length===T&&t.strstart-t.match_start>4096))t.match_length=T-1}if(t.prev_length>=T&&t.match_length<=t.prev_length){r=t.strstart+t.lookahead-T,i=xt(t,t.strstart-1-t.prev_match,t.prev_length-T),t.lookahead-=t.prev_length-1,t.prev_length-=2;do if(++t.strstart<=r)e=zt(t,t.strstart);while(--t.prev_length!==0);if(t.match_available=0,t.match_length=T-1,t.strstart++,i){if(Z(t,!1),t.strm.avail_out===0)return D}}else if(t.match_available){if(i=xt(t,0,t.window[t.strstart-1]),i)Z(t,!1);if(t.strstart++,t.lookahead--,t.strm.avail_out===0)return D}else t.match_available=1,t.strstart++,t.lookahead--}if(t.match_available)i=xt(t,0,t.window[t.strstart-1]),t.match_available=0;if(t.insert=t.strstart<T-1?t.strstart:T-1,n===G){if(Z(t,!0),t.strm.avail_out===0)return Dt;return te}if(t.sym_next){if(Z(t,!1),t.strm.avail_out===0)return D}return Qt},xa=(t,n)=>{let e,i,r,o,l=t.window;for(;;){if(t.lookahead<=mt){if(Yt(t),t.lookahead<=mt&&n===yt)return D;if(t.lookahead===0)break}if(t.match_length=0,t.lookahead>=T&&t.strstart>0){if(r=t.strstart-1,i=l[r],i===l[++r]&&i===l[++r]&&i===l[++r]){o=t.strstart+mt;do;while(i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&i===l[++r]&&r<o);if(t.match_length=mt-(o-r),t.match_length>t.lookahead)t.match_length=t.lookahead}}if(t.match_length>=T)e=xt(t,1,t.match_length-T),t.lookahead-=t.match_length,t.strstart+=t.match_length,t.match_length=0;else e=xt(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++;if(e){if(Z(t,!1),t.strm.avail_out===0)return D}}if(t.insert=0,n===G){if(Z(t,!0),t.strm.avail_out===0)return Dt;return te}if(t.sym_next){if(Z(t,!1),t.strm.avail_out===0)return D}return Qt},ya=(t,n)=>{let e;for(;;){if(t.lookahead===0){if(Yt(t),t.lookahead===0){if(n===yt)return D;break}}if(t.match_length=0,e=xt(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++,e){if(Z(t,!1),t.strm.avail_out===0)return D}}if(t.insert=0,n===G){if(Z(t,!0),t.strm.avail_out===0)return Dt;return te}if(t.sym_next){if(Z(t,!1),t.strm.avail_out===0)return D}return Qt};function tt(t,n,e,i,r){this.good_length=t,this.max_lazy=n,this.nice_length=e,this.max_chain=i,this.func=r}var he=[new tt(0,0,0,0,Vr),new tt(4,4,8,4,zn),new tt(4,5,16,8,zn),new tt(4,6,32,32,zn),new tt(4,4,16,16,Xt),new tt(8,16,32,32,Xt),new tt(8,16,128,128,Xt),new tt(8,32,128,256,Xt),new tt(32,128,258,1024,Xt),new tt(32,258,258,4096,Xt)],wa=(t)=>{t.window_size=2*t.w_size,gt(t.head),t.max_lazy_match=he[t.level].max_lazy,t.good_match=he[t.level].good_length,t.nice_match=he[t.level].nice_length,t.max_chain_length=he[t.level].max_chain,t.strstart=0,t.block_start=0,t.lookahead=0,t.insert=0,t.match_length=t.prev_length=T-1,t.match_available=0,t.ins_h=0};function ba(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=Ye,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.legacy_hash=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new Uint16Array(da*2),this.dyn_dtree=new Uint16Array((2*ha+1)*2),this.bl_tree=new Uint16Array((2*ua+1)*2),gt(this.dyn_ltree),gt(this.dyn_dtree),gt(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new Uint16Array(pa+1),this.heap=new Uint16Array(2*Yn+1),gt(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new Uint16Array(2*Yn+1),gt(this.depth),this.sym_buf=0,this.lit_bufsize=0,this.sym_next=0,this.sym_end=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}var ve=(t)=>{if(!t)return 1;let n=t.state;if(!n||n.strm!==t||n.status!==Vt&&n.status!==si&&n.status!==Jn&&n.status!==qn&&n.status!==Qn&&n.status!==ti&&n.status!==Mt&&n.status!==fe)return 1;return 0},Yr=(t)=>{if(ve(t))return Bt(t,it);t.total_in=t.total_out=0,t.data_type=oa;let n=t.state;if(n.pending=0,n.pending_out=0,n.wrap<0)n.wrap=-n.wrap;return n.status=n.wrap===2?si:n.wrap?Vt:Mt,t.adler=n.wrap===2?0:1,n.last_flush=-2,Ks(n),L},Jr=(t)=>{let n=Yr(t);if(n===L)wa(t.state);return n},ka=(t,n)=>{if(ve(t)||t.state.wrap!==2)return it;return t.state.gzhead=n,L},qr=(t,n,e,i,r,o,l)=>{if(!t)return it;let a=1;if(n===ta)n=6;if(i<0)a=0,i=-i;else if(i>15)a=2,i-=16;if(r<1||r>sa||e!==Ye||i<8||i>15||n<0||n>9||o<0||o>ia||i===8&&a!==1)return Bt(t,it);if(i===8)i=9;let f=new ba;if(t.state=f,f.strm=t,f.status=Vt,f.wrap=a,f.gzhead=null,f.w_bits=i,f.w_size=1<<f.w_bits,f.w_mask=f.w_size-1,f.legacy_hash=l?1:0,f.hash_bits=r+7,!f.legacy_hash&&f.hash_bits<15)f.hash_bits=15;return f.hash_size=1<<f.hash_bits,f.hash_mask=f.hash_size-1,f.hash_shift=~~((f.hash_bits+T-1)/T),f.window=new Uint8Array(f.w_size*2),f.head=new Uint16Array(f.hash_size),f.prev=new Uint16Array(f.w_size),f.lit_bufsize=1<<r+6,f.pending_buf_size=f.lit_bufsize*4,f.pending_buf=new Uint8Array(f.pending_buf_size),f.sym_buf=f.lit_bufsize,f.sym_end=(f.lit_bufsize-1)*3,f.level=n,f.strategy=o,f.method=e,Jr(t)},va=(t,n)=>qr(t,n,Ye,aa,la,ra),Ea=(t,n)=>{if(ve(t)||n>qi||n<0)return t?Bt(t,it):it;let e=t.state;if(!t.output||t.avail_in!==0&&!t.input||e.status===fe&&n!==G)return Bt(t,t.avail_out===0?Dn:it);let i=e.last_flush;if(e.last_flush=n,e.pending!==0){if(H(t),t.avail_out===0)return e.last_flush=-1,L}else if(t.avail_in===0&&tr(n)<=tr(i)&&n!==G)return Bt(t,Dn);if(e.status===fe&&t.avail_in!==0)return Bt(t,Dn);if(e.status===Vt&&e.wrap===0)e.status=Mt;if(e.status===Vt){let r=Ye+(e.w_bits-8<<4)<<8,o=-1;if(e.strategy>=Pe||e.level<2)o=0;else if(e.level<6)o=1;else if(e.level===6)o=2;else o=3;if(r|=o<<6,e.strstart!==0)r|=_a;if(r+=31-r%31,ce(e,r),e.strstart!==0)ce(e,t.adler>>>16),ce(e,t.adler&65535);if(t.adler=1,e.status=Mt,H(t),e.pending!==0)return e.last_flush=-1,L}if(e.status===si)if(t.adler=0,N(e,31),N(e,139),N(e,8),!e.gzhead){if(N(e,0),N(e,0),N(e,0),N(e,0),N(e,0),N(e,e.level===9?2:e.strategy>=Pe||e.level<2?4:0),N(e,ga),e.status=Mt,H(t),e.pending!==0)return e.last_flush=-1,L}else{if(N(e,(e.gzhead.text?1:0)+(e.gzhead.hcrc?2:0)+(!e.gzhead.extra?0:4)+(!e.gzhead.name?0:8)+(!e.gzhead.comment?0:16)),N(e,e.gzhead.time&255),N(e,e.gzhead.time>>8&255),N(e,e.gzhead.time>>16&255),N(e,e.gzhead.time>>24&255),N(e,e.level===9?2:e.strategy>=Pe||e.level<2?4:0),N(e,e.gzhead.os&255),e.gzhead.extra&&e.gzhead.extra.length)N(e,e.gzhead.extra.length&255),N(e,e.gzhead.extra.length>>8&255);if(e.gzhead.hcrc)t.adler=M(t.adler,e.pending_buf,e.pending,0);e.gzindex=0,e.status=Jn}if(e.status===Jn){if(e.gzhead.extra){let r=e.pending,o=(e.gzhead.extra.length&65535)-e.gzindex;while(e.pending+o>e.pending_buf_size){let a=e.pending_buf_size-e.pending;if(e.pending_buf.set(e.gzhead.extra.subarray(e.gzindex,e.gzindex+a),e.pending),e.pending=e.pending_buf_size,e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);if(e.gzindex+=a,H(t),e.pending!==0)return e.last_flush=-1,L;r=0,o-=a}let l=new Uint8Array(e.gzhead.extra);if(e.pending_buf.set(l.subarray(e.gzindex,e.gzindex+o),e.pending),e.pending+=o,e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);e.gzindex=0}e.status=qn}if(e.status===qn){if(e.gzhead.name){let r=e.pending,o;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);if(H(t),e.pending!==0)return e.last_flush=-1,L;r=0}if(e.gzindex<e.gzhead.name.length)o=e.gzhead.name.charCodeAt(e.gzindex++)&255;else o=0;N(e,o)}while(o!==0);if(e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);e.gzindex=0}e.status=Qn}if(e.status===Qn){if(e.gzhead.comment){let r=e.pending,o;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r);if(H(t),e.pending!==0)return e.last_flush=-1,L;r=0}if(e.gzindex<e.gzhead.comment.length)o=e.gzhead.comment.charCodeAt(e.gzindex++)&255;else o=0;N(e,o)}while(o!==0);if(e.gzhead.hcrc&&e.pending>r)t.adler=M(t.adler,e.pending_buf,e.pending-r,r)}e.status=ti}if(e.status===ti){if(e.gzhead.hcrc){if(e.pending+2>e.pending_buf_size){if(H(t),e.pending!==0)return e.last_flush=-1,L}N(e,t.adler&255),N(e,t.adler>>8&255),t.adler=0}if(e.status=Mt,H(t),e.pending!==0)return e.last_flush=-1,L}if(t.avail_in!==0||e.lookahead!==0||n!==yt&&e.status!==fe){let r=e.level===0?Vr(e,n):e.strategy===Pe?ya(e,n):e.strategy===na?xa(e,n):he[e.level].func(e,n);if(r===Dt||r===te)e.status=fe;if(r===D||r===Dt){if(t.avail_out===0)e.last_flush=-1;return L}if(r===Qt){if(n===Js)Ys(e);else if(n!==qi){if(Vn(e,0,0,!1),n===qs){if(gt(e.head),e.lookahead===0)e.strstart=0,e.block_start=0,e.insert=0}}if(H(t),t.avail_out===0)return e.last_flush=-1,L}}if(n!==G)return L;if(e.wrap<=0)return Qi;if(e.wrap===2)N(e,t.adler&255),N(e,t.adler>>8&255),N(e,t.adler>>16&255),N(e,t.adler>>24&255),N(e,t.total_in&255),N(e,t.total_in>>8&255),N(e,t.total_in>>16&255),N(e,t.total_in>>24&255);else ce(e,t.adler>>>16),ce(e,t.adler&65535);if(H(t),e.wrap>0)e.wrap=-e.wrap;return e.pending!==0?L:Qi},Aa=(t)=>{if(ve(t))return it;let n=t.state.status;return t.state=null,n===Mt?Bt(t,Qs):L},Sa=(t,n)=>{let e=n.length;if(ve(t))return it;let i=t.state,r=i.wrap;if(r===2||r===1&&i.status!==Vt||i.lookahead)return it;if(r===1)t.adler=ye(t.adler,n,e,0);if(i.wrap=0,e>=i.w_size){if(r===0)gt(i.head),i.strstart=0,i.block_start=0,i.insert=0;let f=new Uint8Array(i.w_size);f.set(n.subarray(e-i.w_size,e),0),n=f,e=i.w_size}let{avail_in:o,next_in:l,input:a}=t;t.avail_in=e,t.next_in=0,t.input=n,Yt(i);while(i.lookahead>=T){let f=i.strstart,s=i.lookahead-(T-1);do zt(i,f),f++;while(--s);i.strstart=f,i.lookahead=T-1,Yt(i)}return i.strstart+=i.lookahead,i.block_start=i.strstart,i.insert=i.lookahead,i.lookahead=0,i.match_length=i.prev_length=T-1,i.match_available=0,t.next_in=l,t.input=a,t.avail_in=o,i.wrap=r,L},Oa=va,Ta=qr,Na=Jr,Ra=Yr,Ia=ka,Ca=Ea,Ua=Aa,Ma=Sa,Ba="pako deflate (from Nodeca project)",de={deflateInit:Oa,deflateInit2:Ta,deflateReset:Na,deflateResetKeep:Ra,deflateSetHeader:Ia,deflate:Ca,deflateEnd:Ua,deflateSetDictionary:Ma,deflateInfo:Ba},La=(t,n)=>Object.prototype.hasOwnProperty.call(t,n),Da=function(t){let n=Array.prototype.slice.call(arguments,1);while(n.length){let e=n.shift();if(!e)continue;if(typeof e!=="object")throw TypeError(e+"must be non-object");for(let i in e)if(La(e,i))t[i]=e[i]}return t},za=(t)=>{let n=0;for(let i=0,r=t.length;i<r;i++)n+=t[i].length;let e=new Uint8Array(n);for(let i=0,r=0,o=t.length;i<o;i++){let l=t[i];e.set(l,r),r+=l.length}return e},Je={assign:Da,flattenChunks:za},Qr=!0;try{String.fromCharCode.apply(null,new Uint8Array(1))}catch(t){Qr=!1}var we=new Uint8Array(256);for(let t=0;t<256;t++)we[t]=t>=252?6:t>=248?5:t>=240?4:t>=224?3:t>=192?2:1;we[254]=we[255]=1;var Fa=(t)=>{if(typeof TextEncoder==="function"&&TextEncoder.prototype.encode)return new TextEncoder().encode(t);let n,e,i,r,o,l=t.length,a=0;for(r=0;r<l;r++){if(e=t.charCodeAt(r),(e&64512)===55296&&r+1<l){if(i=t.charCodeAt(r+1),(i&64512)===56320)e=65536+(e-55296<<10)+(i-56320),r++}a+=e<128?1:e<2048?2:e<65536?3:4}n=new Uint8Array(a);for(o=0,r=0;o<a;r++){if(e=t.charCodeAt(r),(e&64512)===55296&&r+1<l){if(i=t.charCodeAt(r+1),(i&64512)===56320)e=65536+(e-55296<<10)+(i-56320),r++}if(e<128)n[o++]=e;else if(e<2048)n[o++]=192|e>>>6,n[o++]=128|e&63;else if(e<65536)n[o++]=224|e>>>12,n[o++]=128|e>>>6&63,n[o++]=128|e&63;else n[o++]=240|e>>>18,n[o++]=128|e>>>12&63,n[o++]=128|e>>>6&63,n[o++]=128|e&63}return n},$a=(t,n)=>{if(n<65534){if(t.subarray&&Qr)return String.fromCharCode.apply(null,t.length===n?t:t.subarray(0,n))}let e="";for(let i=0;i<n;i++)e+=String.fromCharCode(t[i]);return e},Pa=(t,n)=>{let e=n||t.length;if(typeof TextDecoder==="function"&&TextDecoder.prototype.decode)return new TextDecoder().decode(t.subarray(0,n));let i,r,o=Array(e*2);for(r=0,i=0;i<e;){let l=t[i++];if(l<128){o[r++]=l;continue}let a=we[l];if(a>4){o[r++]=65533,i+=a-1;continue}l&=a===2?31:a===3?15:7;while(a>1&&i<e)l=l<<6|t[i++]&63,a--;if(a>1){o[r++]=65533;continue}if(l<65536)o[r++]=l;else l-=65536,o[r++]=55296|l>>10&1023,o[r++]=56320|l&1023}return $a(o,r)},ja=(t,n)=>{if(n=n||t.length,n>t.length)n=t.length;let e=n-1;while(e>=0&&(t[e]&192)===128)e--;if(e<0)return n;if(e===0)return n;return e+we[t[e]]>n?e:n},be={string2buf:Fa,buf2string:Pa,utf8border:ja};function Ha(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}var to=Ha,eo=Object.prototype.toString,{Z_NO_FLUSH:Za,Z_SYNC_FLUSH:Xa,Z_FULL_FLUSH:Wa,Z_FINISH:Ga,Z_OK:Ke,Z_STREAM_END:Ka,Z_DEFAULT_COMPRESSION:Va,Z_DEFAULT_STRATEGY:Ya,Z_DEFLATED:Ja}=qt,qa={level:Va,method:Ja,chunkSize:16384,windowBits:15,memLevel:8,strategy:Ya,legacyHash:!0};function Ee(t){this.options=Je.assign({},qa,t||{});let n=this.options;if(n.raw&&n.windowBits>0)n.windowBits=-n.windowBits;else if(n.gzip&&n.windowBits>0&&n.windowBits<16)n.windowBits+=16;this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new to,this.strm.avail_out=0;let e=de.deflateInit2(this.strm,n.level,n.method,n.windowBits,n.memLevel,n.strategy,n.legacyHash);if(e!==Ke)throw Error(Lt[e]);if(n.header)de.deflateSetHeader(this.strm,n.header);if(n.dictionary){let i;if(typeof n.dictionary==="string")i=be.string2buf(n.dictionary);else if(eo.call(n.dictionary)==="[object ArrayBuffer]")i=new Uint8Array(n.dictionary);else i=n.dictionary;if(e=de.deflateSetDictionary(this.strm,i),e!==Ke)throw Error(Lt[e]);this._dict_set=!0}}Ee.prototype.push=function(t,n){let e=this.strm,i=this.options.chunkSize,r,o;if(this.ended)return!1;if(n===~~n)o=n;else o=n===!0?Ga:Za;if(typeof t==="string")e.input=be.string2buf(t);else if(eo.call(t)==="[object ArrayBuffer]")e.input=new Uint8Array(t);else e.input=t;e.next_in=0,e.avail_in=e.input.length;for(;;){if(e.avail_out===0)e.output=new Uint8Array(i),e.next_out=0,e.avail_out=i;if((o===Xa||o===Wa)&&e.avail_out<=6){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(r=de.deflate(e,o),r===Ka){if(e.next_out>0)this.onData(e.output.subarray(0,e.next_out));return r=de.deflateEnd(this.strm),this.onEnd(r),this.ended=!0,r===Ke}if(e.avail_out===0){this.onData(e.output);continue}if(o>0&&e.next_out>0){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(e.avail_in===0)break}return!0};Ee.prototype.onData=function(t){this.chunks.push(t)};Ee.prototype.onEnd=function(t){if(t===Ke)this.result=Je.flattenChunks(this.chunks);this.chunks=[],this.err=t,this.msg=this.strm.msg};function li(t,n){let e=new Ee(n);if(e.push(t,!0),e.err)throw e.msg||Lt[e.err];return e.result}function Qa(t,n){return n=n||{},n.raw=!0,li(t,n)}function tl(t,n){return n=n||{},n.gzip=!0,li(t,n)}var el=Ee,nl=li,il=Qa,rl=tl,ol=qt,sl={Deflate:el,deflate:nl,deflateRaw:il,gzip:rl,constants:ol},je=16209,al=16191,ll=function(n,e){let i,r,o,l,a,f,s,c,d,u,h,p,w,m,g,k,x,_,b,S,y,O,A,v,E=n.state;i=n.next_in,A=n.input,r=i+(n.avail_in-5),o=n.next_out,v=n.output,l=o-(e-n.avail_out),a=o+(n.avail_out-257),f=E.dmax,s=E.wsize,c=E.whave,d=E.wnext,u=E.window,h=E.hold,p=E.bits,w=E.lencode,m=E.distcode,g=(1<<E.lenbits)-1,k=(1<<E.distbits)-1;t:do{if(p<15)h+=A[i++]<<p,p+=8,h+=A[i++]<<p,p+=8;x=w[h&g];e:for(;;){if(_=x>>>24,h>>>=_,p-=_,_=x>>>16&255,_===0)v[o++]=x&65535;else if(_&16){if(b=x&65535,_&=15,_){if(p<_)h+=A[i++]<<p,p+=8;b+=h&(1<<_)-1,h>>>=_,p-=_}if(p<15)h+=A[i++]<<p,p+=8,h+=A[i++]<<p,p+=8;x=m[h&k];n:for(;;){if(_=x>>>24,h>>>=_,p-=_,_=x>>>16&255,_&16){if(S=x&65535,_&=15,p<_){if(h+=A[i++]<<p,p+=8,p<_)h+=A[i++]<<p,p+=8}if(S+=h&(1<<_)-1,S>f){n.msg="invalid distance too far back",E.mode=je;break t}if(h>>>=_,p-=_,_=o-l,S>_){if(_=S-_,_>c){if(E.sane){n.msg="invalid distance too far back",E.mode=je;break t}}if(y=0,O=u,d===0){if(y+=s-_,_<b){b-=_;do v[o++]=u[y++];while(--_);y=o-S,O=v}}else if(d<_){if(y+=s+d-_,_-=d,_<b){b-=_;do v[o++]=u[y++];while(--_);if(y=0,d<b){_=d,b-=_;do v[o++]=u[y++];while(--_);y=o-S,O=v}}}else if(y+=d-_,_<b){b-=_;do v[o++]=u[y++];while(--_);y=o-S,O=v}while(b>2)v[o++]=O[y++],v[o++]=O[y++],v[o++]=O[y++],b-=3;if(b){if(v[o++]=O[y++],b>1)v[o++]=O[y++]}}else{y=o-S;do v[o++]=v[y++],v[o++]=v[y++],v[o++]=v[y++],b-=3;while(b>2);if(b){if(v[o++]=v[y++],b>1)v[o++]=v[y++]}}}else if((_&64)===0){x=m[(x&65535)+(h&(1<<_)-1)];continue n}else{n.msg="invalid distance code",E.mode=je;break t}break}}else if((_&64)===0){x=w[(x&65535)+(h&(1<<_)-1)];continue e}else if(_&32){E.mode=al;break t}else{n.msg="invalid literal/length code",E.mode=je;break t}break}}while(i<r&&o<a);b=p>>3,i-=b,p-=b<<3,h&=(1<<p)-1,n.next_in=i,n.next_out=o,n.avail_in=i<r?5+(r-i):5-(i-r),n.avail_out=o<a?257+(a-o):257-(o-a),E.hold=h,E.bits=p;return},Wt=15,er=852,nr=592,ir=0,Fn=1,rr=2,cl=new Uint16Array([3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0]),fl=new Uint8Array([16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,199,75]),hl=new Uint16Array([1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0]),ul=new Uint8Array([16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64]),dl=(t,n,e,i,r,o,l,a)=>{let f=a.bits,s=0,c=0,d=0,u=0,h=0,p=0,w=0,m=0,g=0,k=0,x,_,b,S,y,O=null,A,v=new Uint16Array(Wt+1),E=new Uint16Array(Wt+1),z=null,Q,Y,st;for(s=0;s<=Wt;s++)v[s]=0;for(c=0;c<i;c++)v[n[e+c]]++;h=f;for(u=Wt;u>=1;u--)if(v[u]!==0)break;if(h>u)h=u;if(u===0)return r[o++]=20971520,r[o++]=20971520,a.bits=1,0;for(d=1;d<u;d++)if(v[d]!==0)break;if(h<d)h=d;m=1;for(s=1;s<=Wt;s++)if(m<<=1,m-=v[s],m<0)return-1;if(m>0&&(t===ir||u!==1))return-1;E[1]=0;for(s=1;s<Wt;s++)E[s+1]=E[s]+v[s];for(c=0;c<i;c++)if(n[e+c]!==0)l[E[n[e+c]]++]=c;if(t===ir)O=z=l,A=20;else if(t===Fn)O=cl,z=fl,A=257;else O=hl,z=ul,A=0;if(k=0,c=0,s=d,y=o,p=h,w=0,b=-1,g=1<<h,S=g-1,t===Fn&&g>er||t===rr&&g>nr)return 1;for(;;){if(Q=s-w,l[c]+1<A)Y=0,st=l[c];else if(l[c]>=A)Y=z[l[c]-A],st=O[l[c]-A];else Y=96,st=0;x=1<<s-w,_=1<<p,d=_;do _-=x,r[y+(k>>w)+_]=Q<<24|Y<<16|st|0;while(_!==0);x=1<<s-1;while(k&x)x>>=1;if(x!==0)k&=x-1,k+=x;else k=0;if(c++,--v[s]===0){if(s===u)break;s=n[e+l[c]]}if(s>h&&(k&S)!==b){if(w===0)w=h;y+=d,p=s-w,m=1<<p;while(p+w<u){if(m-=v[p+w],m<=0)break;p++,m<<=1}if(g+=1<<p,t===Fn&&g>er||t===rr&&g>nr)return 1;b=k&S,r[b]=h<<24|p<<16|y-o|0}}if(k!==0)r[y+k]=s-w<<24|4194304|0;return a.bits=h,0},pe=dl,pl=0,no=1,io=2,{Z_FINISH:or,Z_BLOCK:_l,Z_TREES:He,Z_OK:Ft,Z_STREAM_END:gl,Z_NEED_DICT:ml,Z_STREAM_ERROR:K,Z_DATA_ERROR:ro,Z_MEM_ERROR:oo,Z_BUF_ERROR:xl,Z_DEFLATED:sr}=qt,qe=16180,ar=16181,lr=16182,cr=16183,fr=16184,hr=16185,ur=16186,dr=16187,pr=16188,_r=16189,Ve=16190,ht=16191,$n=16192,gr=16193,Pn=16194,mr=16195,xr=16196,yr=16197,wr=16198,Ze=16199,Xe=16200,br=16201,kr=16202,vr=16203,Er=16204,Ar=16205,jn=16206,Sr=16207,Or=16208,C=16209,so=16210,ao=16211,yl=852,wl=592,bl=15,kl=bl,Tr=(t)=>(t>>>24&255)+(t>>>8&65280)+((t&65280)<<8)+((t&255)<<24);function vl(){this.strm=null,this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new Uint16Array(320),this.work=new Uint16Array(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}var $t=(t)=>{if(!t)return 1;let n=t.state;if(!n||n.strm!==t||n.mode<qe||n.mode>ao)return 1;return 0},lo=(t)=>{if($t(t))return K;let n=t.state;if(t.total_in=t.total_out=n.total=0,t.msg="",n.wrap)t.adler=n.wrap&1;return n.mode=qe,n.last=0,n.havedict=0,n.flags=-1,n.dmax=32768,n.head=null,n.hold=0,n.bits=0,n.lencode=n.lendyn=new Int32Array(yl),n.distcode=n.distdyn=new Int32Array(wl),n.sane=1,n.back=-1,Ft},co=(t)=>{if($t(t))return K;let n=t.state;return n.wsize=0,n.whave=0,n.wnext=0,lo(t)},fo=(t,n)=>{let e;if($t(t))return K;let i=t.state;if(n<0)e=0,n=-n;else if(e=(n>>4)+5,n<48)n&=15;if(n&&(n<8||n>15))return K;if(i.window!==null&&i.wbits!==n)i.window=null;return i.wrap=e,i.wbits=n,co(t)},ho=(t,n)=>{if(!t)return K;let e=new vl;t.state=e,e.strm=t,e.window=null,e.mode=qe;let i=fo(t,n);if(i!==Ft)t.state=null;return i},El=(t)=>ho(t,kl),Nr=!0,Hn,Zn,Al=(t)=>{if(Nr){Hn=new Int32Array(512),Zn=new Int32Array(32);let n=0;while(n<144)t.lens[n++]=8;while(n<256)t.lens[n++]=9;while(n<280)t.lens[n++]=7;while(n<288)t.lens[n++]=8;pe(no,t.lens,0,288,Hn,0,t.work,{bits:9}),n=0;while(n<32)t.lens[n++]=5;pe(io,t.lens,0,32,Zn,0,t.work,{bits:5}),Nr=!1}t.lencode=Hn,t.lenbits=9,t.distcode=Zn,t.distbits=5},uo=(t,n,e,i)=>{let r,o=t.state;if(o.window===null)o.window=new Uint8Array(1<<o.wbits);if(o.wsize===0)o.wsize=1<<o.wbits,o.wnext=0,o.whave=0;if(i>=o.wsize)o.window.set(n.subarray(e-o.wsize,e),0),o.wnext=0,o.whave=o.wsize;else{if(r=o.wsize-o.wnext,r>i)r=i;if(o.window.set(n.subarray(e-i,e-i+r),o.wnext),i-=r,i)o.window.set(n.subarray(e-i,e),0),o.wnext=i,o.whave=o.wsize;else{if(o.wnext+=r,o.wnext===o.wsize)o.wnext=0;if(o.whave<o.wsize)o.whave+=r}}return 0},Sl=(t,n)=>{let e,i,r,o,l,a,f,s,c,d,u,h,p,w,m=0,g,k,x,_,b,S,y,O,A=new Uint8Array(4),v,E,z=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]);if($t(t)||!t.output||!t.input&&t.avail_in!==0)return K;if(e=t.state,e.mode===ht)e.mode=$n;l=t.next_out,r=t.output,f=t.avail_out,o=t.next_in,i=t.input,a=t.avail_in,s=e.hold,c=e.bits,d=a,u=f,O=Ft;t:for(;;)switch(e.mode){case qe:if(e.wrap===0){e.mode=$n;break}while(c<16){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}if(e.wrap&2&&s===35615){if(e.wbits===0)e.wbits=15;e.check=0,A[0]=s&255,A[1]=s>>>8&255,e.check=M(e.check,A,2,0),s=0,c=0,e.mode=ar;break}if(e.head)e.head.done=!1;if(!(e.wrap&1)||(((s&255)<<8)+(s>>8))%31){t.msg="incorrect header check",e.mode=C;break}if((s&15)!==sr){t.msg="unknown compression method",e.mode=C;break}if(s>>>=4,c-=4,y=(s&15)+8,e.wbits===0)e.wbits=y;if(y>15||y>e.wbits){t.msg="invalid window size",e.mode=C;break}e.dmax=1<<e.wbits,e.flags=0,t.adler=e.check=1,e.mode=s&512?_r:ht,s=0,c=0;break;case ar:while(c<16){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}if(e.flags=s,(e.flags&255)!==sr){t.msg="unknown compression method",e.mode=C;break}if(e.flags&57344){t.msg="unknown header flags set",e.mode=C;break}if(e.head)e.head.text=s>>8&1;if(e.flags&512&&e.wrap&4)A[0]=s&255,A[1]=s>>>8&255,e.check=M(e.check,A,2,0);s=0,c=0,e.mode=lr;case lr:while(c<32){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}if(e.head)e.head.time=s;if(e.flags&512&&e.wrap&4)A[0]=s&255,A[1]=s>>>8&255,A[2]=s>>>16&255,A[3]=s>>>24&255,e.check=M(e.check,A,4,0);s=0,c=0,e.mode=cr;case cr:while(c<16){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}if(e.head)e.head.xflags=s&255,e.head.os=s>>8;if(e.flags&512&&e.wrap&4)A[0]=s&255,A[1]=s>>>8&255,e.check=M(e.check,A,2,0);s=0,c=0,e.mode=fr;case fr:if(e.flags&1024){while(c<16){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}if(e.length=s,e.head)e.head.extra_len=s;if(e.flags&512&&e.wrap&4)A[0]=s&255,A[1]=s>>>8&255,e.check=M(e.check,A,2,0);s=0,c=0}else if(e.head)e.head.extra=null;e.mode=hr;case hr:if(e.flags&1024){if(h=e.length,h>a)h=a;if(h){if(e.head){if(y=e.head.extra_len-e.length,!e.head.extra)e.head.extra=new Uint8Array(e.head.extra_len);e.head.extra.set(i.subarray(o,o+h),y)}if(e.flags&512&&e.wrap&4)e.check=M(e.check,i,h,o);a-=h,o+=h,e.length-=h}if(e.length)break t}e.length=0,e.mode=ur;case ur:if(e.flags&2048){if(a===0)break t;h=0;do if(y=i[o+h++],e.head&&y&&e.length<65536)e.head.name+=String.fromCharCode(y);while(y&&h<a);if(e.flags&512&&e.wrap&4)e.check=M(e.check,i,h,o);if(a-=h,o+=h,y)break t}else if(e.head)e.head.name=null;e.length=0,e.mode=dr;case dr:if(e.flags&4096){if(a===0)break t;h=0;do if(y=i[o+h++],e.head&&y&&e.length<65536)e.head.comment+=String.fromCharCode(y);while(y&&h<a);if(e.flags&512&&e.wrap&4)e.check=M(e.check,i,h,o);if(a-=h,o+=h,y)break t}else if(e.head)e.head.comment=null;e.mode=pr;case pr:if(e.flags&512){while(c<16){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}if(e.wrap&4&&s!==(e.check&65535)){t.msg="header crc mismatch",e.mode=C;break}s=0,c=0}if(e.head)e.head.hcrc=e.flags>>9&1,e.head.done=!0;t.adler=e.check=0,e.mode=ht;break;case _r:while(c<32){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}t.adler=e.check=Tr(s),s=0,c=0,e.mode=Ve;case Ve:if(e.havedict===0)return t.next_out=l,t.avail_out=f,t.next_in=o,t.avail_in=a,e.hold=s,e.bits=c,ml;t.adler=e.check=1,e.mode=ht;case ht:if(n===_l||n===He)break t;case $n:if(e.last){s>>>=c&7,c-=c&7,e.mode=jn;break}while(c<3){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}switch(e.last=s&1,s>>>=1,c-=1,s&3){case 0:e.mode=gr;break;case 1:if(Al(e),e.mode=Ze,n===He){s>>>=2,c-=2;break t}break;case 2:e.mode=xr;break;case 3:t.msg="invalid block type",e.mode=C}s>>>=2,c-=2;break;case gr:s>>>=c&7,c-=c&7;while(c<32){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}if((s&65535)!==(s>>>16^65535)){t.msg="invalid stored block lengths",e.mode=C;break}if(e.length=s&65535,s=0,c=0,e.mode=Pn,n===He)break t;case Pn:e.mode=mr;case mr:if(h=e.length,h){if(h>a)h=a;if(h>f)h=f;if(h===0)break t;r.set(i.subarray(o,o+h),l),a-=h,o+=h,f-=h,l+=h,e.length-=h;break}e.mode=ht;break;case xr:while(c<14){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}if(e.nlen=(s&31)+257,s>>>=5,c-=5,e.ndist=(s&31)+1,s>>>=5,c-=5,e.ncode=(s&15)+4,s>>>=4,c-=4,e.nlen>286||e.ndist>30){t.msg="too many length or distance symbols",e.mode=C;break}e.have=0,e.mode=yr;case yr:while(e.have<e.ncode){while(c<3){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}e.lens[z[e.have++]]=s&7,s>>>=3,c-=3}while(e.have<19)e.lens[z[e.have++]]=0;if(e.lencode=e.lendyn,e.lenbits=7,v={bits:e.lenbits},O=pe(pl,e.lens,0,19,e.lencode,0,e.work,v),e.lenbits=v.bits,O){t.msg="invalid code lengths set",e.mode=C;break}e.have=0,e.mode=wr;case wr:while(e.have<e.nlen+e.ndist){for(;;){if(m=e.lencode[s&(1<<e.lenbits)-1],g=m>>>24,k=m>>>16&255,x=m&65535,g<=c)break;if(a===0)break t;a--,s+=i[o++]<<c,c+=8}if(x<16)s>>>=g,c-=g,e.lens[e.have++]=x;else{if(x===16){E=g+2;while(c<E){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}if(s>>>=g,c-=g,e.have===0){t.msg="invalid bit length repeat",e.mode=C;break}y=e.lens[e.have-1],h=3+(s&3),s>>>=2,c-=2}else if(x===17){E=g+3;while(c<E){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}s>>>=g,c-=g,y=0,h=3+(s&7),s>>>=3,c-=3}else{E=g+7;while(c<E){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}s>>>=g,c-=g,y=0,h=11+(s&127),s>>>=7,c-=7}if(e.have+h>e.nlen+e.ndist){t.msg="invalid bit length repeat",e.mode=C;break}while(h--)e.lens[e.have++]=y}}if(e.mode===C)break;if(e.lens[256]===0){t.msg="invalid code -- missing end-of-block",e.mode=C;break}if(e.lenbits=9,v={bits:e.lenbits},O=pe(no,e.lens,0,e.nlen,e.lencode,0,e.work,v),e.lenbits=v.bits,O){t.msg="invalid literal/lengths set",e.mode=C;break}if(e.distbits=6,e.distcode=e.distdyn,v={bits:e.distbits},O=pe(io,e.lens,e.nlen,e.ndist,e.distcode,0,e.work,v),e.distbits=v.bits,O){t.msg="invalid distances set",e.mode=C;break}if(e.mode=Ze,n===He)break t;case Ze:e.mode=Xe;case Xe:if(a>=6&&f>=258){if(t.next_out=l,t.avail_out=f,t.next_in=o,t.avail_in=a,e.hold=s,e.bits=c,ll(t,u),l=t.next_out,r=t.output,f=t.avail_out,o=t.next_in,i=t.input,a=t.avail_in,s=e.hold,c=e.bits,e.mode===ht)e.back=-1;break}e.back=0;for(;;){if(m=e.lencode[s&(1<<e.lenbits)-1],g=m>>>24,k=m>>>16&255,x=m&65535,g<=c)break;if(a===0)break t;a--,s+=i[o++]<<c,c+=8}if(k&&(k&240)===0){_=g,b=k,S=x;for(;;){if(m=e.lencode[S+((s&(1<<_+b)-1)>>_)],g=m>>>24,k=m>>>16&255,x=m&65535,_+g<=c)break;if(a===0)break t;a--,s+=i[o++]<<c,c+=8}s>>>=_,c-=_,e.back+=_}if(s>>>=g,c-=g,e.back+=g,e.length=x,k===0){e.mode=Ar;break}if(k&32){e.back=-1,e.mode=ht;break}if(k&64){t.msg="invalid literal/length code",e.mode=C;break}e.extra=k&15,e.mode=br;case br:if(e.extra){E=e.extra;while(c<E){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}e.length+=s&(1<<e.extra)-1,s>>>=e.extra,c-=e.extra,e.back+=e.extra}e.was=e.length,e.mode=kr;case kr:for(;;){if(m=e.distcode[s&(1<<e.distbits)-1],g=m>>>24,k=m>>>16&255,x=m&65535,g<=c)break;if(a===0)break t;a--,s+=i[o++]<<c,c+=8}if((k&240)===0){_=g,b=k,S=x;for(;;){if(m=e.distcode[S+((s&(1<<_+b)-1)>>_)],g=m>>>24,k=m>>>16&255,x=m&65535,_+g<=c)break;if(a===0)break t;a--,s+=i[o++]<<c,c+=8}s>>>=_,c-=_,e.back+=_}if(s>>>=g,c-=g,e.back+=g,k&64){t.msg="invalid distance code",e.mode=C;break}e.offset=x,e.extra=k&15,e.mode=vr;case vr:if(e.extra){E=e.extra;while(c<E){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}e.offset+=s&(1<<e.extra)-1,s>>>=e.extra,c-=e.extra,e.back+=e.extra}if(e.offset>e.dmax){t.msg="invalid distance too far back",e.mode=C;break}e.mode=Er;case Er:if(f===0)break t;if(h=u-f,e.offset>h){if(h=e.offset-h,h>e.whave){if(e.sane){t.msg="invalid distance too far back",e.mode=C;break}}if(h>e.wnext)h-=e.wnext,p=e.wsize-h;else p=e.wnext-h;if(h>e.length)h=e.length;w=e.window}else w=r,p=l-e.offset,h=e.length;if(h>f)h=f;f-=h,e.length-=h;do r[l++]=w[p++];while(--h);if(e.length===0)e.mode=Xe;break;case Ar:if(f===0)break t;r[l++]=e.length,f--,e.mode=Xe;break;case jn:if(e.wrap){while(c<32){if(a===0)break t;a--,s|=i[o++]<<c,c+=8}if(u-=f,t.total_out+=u,e.total+=u,e.wrap&4&&u)t.adler=e.check=e.flags?M(e.check,r,u,l-u):ye(e.check,r,u,l-u);if(u=f,e.wrap&4&&(e.flags?s:Tr(s))!==e.check){t.msg="incorrect data check",e.mode=C;break}s=0,c=0}e.mode=Sr;case Sr:if(e.wrap&&e.flags){while(c<32){if(a===0)break t;a--,s+=i[o++]<<c,c+=8}if(e.wrap&4&&s!==(e.total&4294967295)){t.msg="incorrect length check",e.mode=C;break}s=0,c=0}e.mode=Or;case Or:O=gl;break t;case C:O=ro;break t;case so:return oo;case ao:default:return K}if(t.next_out=l,t.avail_out=f,t.next_in=o,t.avail_in=a,e.hold=s,e.bits=c,e.wsize||u!==t.avail_out&&e.mode<C&&(e.mode<jn||n!==or)){if(uo(t,t.output,t.next_out,u-t.avail_out));}if(d-=t.avail_in,u-=t.avail_out,t.total_in+=d,t.total_out+=u,e.total+=u,e.wrap&4&&u)t.adler=e.check=e.flags?M(e.check,r,u,t.next_out-u):ye(e.check,r,u,t.next_out-u);if(t.data_type=e.bits+(e.last?64:0)+(e.mode===ht?128:0)+(e.mode===Ze||e.mode===Pn?256:0),(d===0&&u===0||n===or)&&O===Ft)O=xl;return O},Ol=(t)=>{if($t(t))return K;let n=t.state;if(n.window)n.window=null;return t.state=null,Ft},Tl=(t,n)=>{if($t(t))return K;let e=t.state;if((e.wrap&2)===0)return K;return e.head=n,n.done=!1,Ft},Nl=(t,n)=>{let e=n.length,i,r,o;if($t(t))return K;if(i=t.state,i.wrap!==0&&i.mode!==Ve)return K;if(i.mode===Ve){if(r=1,r=ye(r,n,e,0),r!==i.check)return ro}if(o=uo(t,n,e,e),o)return i.mode=so,oo;return i.havedict=1,Ft},Rl=co,Il=fo,Cl=lo,Ul=El,Ml=ho,Bl=Sl,Ll=Ol,Dl=Tl,zl=Nl,Fl="pako inflate (from Nodeca project)",et={inflateReset:Rl,inflateReset2:Il,inflateResetKeep:Cl,inflateInit:Ul,inflateInit2:Ml,inflate:Bl,inflateEnd:Ll,inflateGetHeader:Dl,inflateSetDictionary:zl,inflateInfo:Fl};function $l(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}var Pl=$l,po=Object.prototype.toString,{Z_NO_FLUSH:jl,Z_FINISH:Rr,Z_OK:Kt,Z_STREAM_END:Xn,Z_NEED_DICT:Wn,Z_STREAM_ERROR:Hl,Z_DATA_ERROR:Ir,Z_MEM_ERROR:Zl,Z_BUF_ERROR:Cr}=qt,Xl={chunkSize:65536,windowBits:15,to:""};function Ae(t){this.options=Je.assign({},Xl,t||{});let n=this.options;if(n.raw&&n.windowBits>=0&&n.windowBits<16){if(n.windowBits=-n.windowBits,n.windowBits===0)n.windowBits=-15}if(n.windowBits>=0&&n.windowBits<16&&!(t&&t.windowBits))n.windowBits+=32;if(n.windowBits>15&&n.windowBits<48){if((n.windowBits&15)===0)n.windowBits|=15}this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new to,this.strm.avail_out=0;let e=et.inflateInit2(this.strm,n.windowBits);if(e!==Kt)throw Error(Lt[e]);if(this.header=new Pl,et.inflateGetHeader(this.strm,this.header),n.dictionary){if(typeof n.dictionary==="string")n.dictionary=be.string2buf(n.dictionary);else if(po.call(n.dictionary)==="[object ArrayBuffer]")n.dictionary=new Uint8Array(n.dictionary);if(n.raw){if(e=et.inflateSetDictionary(this.strm,n.dictionary),e!==Kt)throw Error(Lt[e])}}}Ae.prototype.push=function(t,n){let e=this.strm,i=this.options.chunkSize,r=this.options.dictionary,o,l,a;if(this.ended)return!1;if(n===~~n)l=n;else l=n===!0?Rr:jl;if(po.call(t)==="[object ArrayBuffer]")e.input=new Uint8Array(t);else e.input=t;e.next_in=0,e.avail_in=e.input.length;for(;;){if(e.avail_out===0)e.output=new Uint8Array(i),e.next_out=0,e.avail_out=i;if(o=et.inflate(e,l),o===Wn&&r){if(o=et.inflateSetDictionary(e,r),o===Kt)o=et.inflate(e,l);else if(o===Ir)o=Wn}while(e.avail_in>0&&o===Xn&&e.state.wrap&2&&e.state.flags!==0&&e.input[e.next_in]!==0)et.inflateReset(e),o=et.inflate(e,l);switch(o){case Hl:case Ir:case Wn:case Zl:return this.onEnd(o),this.ended=!0,!1}if(a=e.avail_out,e.next_out){if(e.avail_out===0||o===Xn||l>0)if(this.options.to==="string"){let f=be.utf8border(e.output,e.next_out),s=e.next_out-f,c=be.buf2string(e.output,f);if(e.next_out=s,e.avail_out=i-s,s)e.output.set(e.output.subarray(f,f+s),0);this.onData(c)}else this.onData(e.output.length===e.next_out?e.output:e.output.subarray(0,e.next_out)),e.avail_out=0,e.next_out=0}if((o===Kt||o===Cr)&&a===0)continue;if(o===Xn)return o=et.inflateEnd(this.strm),this.onEnd(o),this.ended=!0,!0;if(e.avail_in===0){if(l===Rr)return o=et.inflateEnd(this.strm),this.onEnd(o===Kt?Cr:o),this.ended=!0,!1;break}}return!0};Ae.prototype.onData=function(t){this.chunks.push(t)};Ae.prototype.onEnd=function(t){if(t===Kt)if(this.options.to==="string")this.result=this.chunks.join("");else this.result=Je.flattenChunks(this.chunks);this.chunks=[],this.err=t,this.msg=this.strm.msg};function ci(t,n){let e=new Ae(n);if(e.push(t,!0),e.err)throw e.msg||Lt[e.err];return e.result}function Wl(t,n){return n=n||{},n.raw=!0,ci(t,n)}var Gl=Ae,Kl=ci,Vl=Wl,Yl=ci,Jl=qt,ql={Inflate:Gl,inflate:Kl,inflateRaw:Vl,ungzip:Yl,constants:Jl},{Deflate:gf,deflate:Ql,deflateRaw:mf,gzip:xf}=sl,{Inflate:tc,inflate:ec,inflateRaw:yf,ungzip:wf}=ql;var _o=Ql;var fi=tc,go=ec;var xo=[];for(let t=0;t<256;t++){let n=t;for(let e=0;e<8;e++)if(n&1)n=3988292384^n>>>1;else n=n>>>1;xo[t]=n}var mo=4294967295;function nc(t,n,e){let i=t;for(let r=0;r<e;r++)i=xo[(i^n[r])&255]^i>>>8;return i}function yo(t,n){return(nc(mo,t,n)^mo)>>>0}function hi(t,n,e){let i=t.readUint32(),r=yo(new Uint8Array(t.buffer,t.byteOffset+t.offset-n-4,n),n);if(r!==i)throw Error(`CRC mismatch for chunk ${e}. Expected ${i}, found ${r}`)}function wt(t,n){t.writeUint32(yo(new Uint8Array(t.buffer,t.byteOffset+t.offset-n,n),n))}function Qe(t,n,e){for(let i=0;i<e;i++)n[i]=t[i]}function tn(t,n,e,i){let r=0;for(;r<i;r++)n[r]=t[r];for(;r<e;r++)n[r]=t[r]+n[r-i]&255}function en(t,n,e,i){let r=0;if(e.length===0)for(;r<i;r++)n[r]=t[r];else for(;r<i;r++)n[r]=t[r]+e[r]&255}function nn(t,n,e,i,r){let o=0;if(e.length===0){for(;o<r;o++)n[o]=t[o];for(;o<i;o++)n[o]=t[o]+(n[o-r]>>1)&255}else{for(;o<r;o++)n[o]=t[o]+(e[o]>>1)&255;for(;o<i;o++)n[o]=t[o]+(n[o-r]+e[o]>>1)&255}}function rn(t,n,e,i,r){let o=0;if(e.length===0){for(;o<r;o++)n[o]=t[o];for(;o<i;o++)n[o]=t[o]+n[o-r]&255}else{for(;o<r;o++)n[o]=t[o]+e[o]&255;for(;o<i;o++)n[o]=t[o]+ic(n[o-r],e[o],e[o-r])&255}}function ic(t,n,e){let i=t+n-e,r=Math.abs(i-t),o=Math.abs(i-n),l=Math.abs(i-e);if(r<=o&&r<=l)return t;else if(o<=l)return n;else return e}function wo(t,n,e,i,r,o){switch(t){case 0:Qe(n,e,r);break;case 1:tn(n,e,r,o);break;case 2:en(n,e,i,r);break;case 3:nn(n,e,i,r,o);break;case 4:rn(n,e,i,r,o);break;default:throw Error(`Unsupported filter: ${t}`)}}var rc=new Uint16Array([255]),oc=new Uint8Array(rc.buffer),sc=oc[0]===255;function bo(t){let{data:n,width:e,height:i,channels:r,depth:o}=t,l=[{x:0,y:0,xStep:8,yStep:8},{x:4,y:0,xStep:8,yStep:8},{x:0,y:4,xStep:4,yStep:8},{x:2,y:0,xStep:4,yStep:4},{x:0,y:2,xStep:2,yStep:4},{x:1,y:0,xStep:2,yStep:2},{x:0,y:1,xStep:1,yStep:2}],a=Math.ceil(o/8)*r,f=new Uint8Array(i*e*a),s=0;for(let c=0;c<7;c++){let d=l[c],u=Math.ceil((e-d.x)/d.xStep),h=Math.ceil((i-d.y)/d.yStep);if(u<=0||h<=0)continue;let p=u*a,w=new Uint8Array(p);for(let m=0;m<h;m++){let g=n[s++],k=n.subarray(s,s+p);s+=p;let x=new Uint8Array(p);wo(g,k,x,w,p,a),w.set(x);for(let _=0;_<u;_++){let b=d.x+_*d.xStep,S=d.y+m*d.yStep;if(b>=e||S>=i)continue;for(let y=0;y<a;y++)f[(S*e+b)*a+y]=x[_*a+y]}}}if(o===16){let c=new Uint16Array(f.buffer);if(sc)for(let d=0;d<c.length;d++)c[d]=ac(c[d]);return c}else return f}function ac(t){return(t&255)<<8|t>>8&255}var lc=new Uint16Array([255]),cc=new Uint8Array(lc.buffer),fc=cc[0]===255,hc=new Uint8Array(0);function ui(t){let{data:n,width:e,height:i,channels:r,depth:o}=t,l=Math.ceil(o/8)*r,a=Math.ceil(o/8*r*e),f=new Uint8Array(i*a),s=hc,c=0,d,u;for(let h=0;h<i;h++){switch(d=n.subarray(c+1,c+1+a),u=f.subarray(h*a,(h+1)*a),n[c]){case 0:Qe(d,u,a);break;case 1:tn(d,u,a,l);break;case 2:en(d,u,s,a);break;case 3:nn(d,u,s,a,l);break;case 4:rn(d,u,s,a,l);break;default:throw Error(`Unsupported filter: ${n[c]}`)}s=u,c+=a+1}if(o===16){let h=new Uint16Array(f.buffer);if(fc)for(let p=0;p<h.length;p++)h[p]=uc(h[p]);return h}else return f}function uc(t){return(t&255)<<8|t>>8&255}var Se=Uint8Array.of(137,80,78,71,13,10,26,10);function ko(t){t.writeBytes(Se)}function di(t){if(!vo(t.readBytes(Se.length)))throw Error("wrong PNG signature")}function vo(t){if(t.length<Se.length)return!1;for(let n=0;n<Se.length;n++)if(t[n]!==Se[n])return!1;return!0}var pi="tEXt",Eo=0,Ao=new TextDecoder("latin1");function So(t){if(Oo(t),t.length===0||t.length>79)throw Error("keyword length must be between 1 and 79")}var dc=/^[\u0000-\u00FF]*$/;function Oo(t){if(!dc.test(t))throw Error("invalid latin1 text")}function To(t,n,e){let i=_i(n);t[i]=pc(n,e-i.length-1)}function No(t,n,e){So(n),Oo(e);let i=n.length+1+e.length;t.writeUint32(i),t.writeChars(pi),t.writeChars(n),t.writeByte(Eo),t.writeChars(e),wt(t,i+4)}function _i(t){t.mark();while(t.readByte()!==Eo);let n=t.offset;t.reset();let e=Ao.decode(t.readBytes(n-t.offset-1));return t.skip(1),So(e),e}function pc(t,n){return Ao.decode(t.readBytes(n))}var U={UNKNOWN:-1,GREYSCALE:0,TRUECOLOUR:2,INDEXED_COLOUR:3,GREYSCALE_ALPHA:4,TRUECOLOUR_ALPHA:6},ee={UNKNOWN:-1,DEFLATE:0},Oe={UNKNOWN:-1,ADAPTIVE:0},ot={UNKNOWN:-1,NO_INTERLACE:0,ADAM7:1},Te={NONE:0,BACKGROUND:1,PREVIOUS:2},on={SOURCE:0,OVER:1};class sn extends Ct{_checkCrc;_inflator;_png;_apng;_end;_hasPalette;_palette;_hasTransparency;_transparency;_compressionMethod;_filterMethod;_interlaceMethod;_colorType;_isAnimated;_numberOfFrames;_numberOfPlays;_frames;_writingDataChunks;constructor(t,n={}){super(t);let{checkCrc:e=!1}=n;this._checkCrc=e,this._inflator=new fi,this._png={width:-1,height:-1,channels:-1,data:new Uint8Array(0),depth:1,text:{}},this._apng={width:-1,height:-1,channels:-1,depth:1,numberOfFrames:1,numberOfPlays:0,text:{},frames:[]},this._end=!1,this._hasPalette=!1,this._palette=[],this._hasTransparency=!1,this._transparency=new Uint16Array(0),this._compressionMethod=ee.UNKNOWN,this._filterMethod=Oe.UNKNOWN,this._interlaceMethod=ot.UNKNOWN,this._colorType=U.UNKNOWN,this._isAnimated=!1,this._numberOfFrames=1,this._numberOfPlays=0,this._frames=[],this._writingDataChunks=!1,this.setBigEndian()}decode(){di(this);while(!this._end){let t=this.readUint32(),n=this.readChars(4);this.decodeChunk(t,n)}return this.decodeImage(),this._png}decodeApng(){di(this);while(!this._end){let t=this.readUint32(),n=this.readChars(4);this.decodeApngChunk(t,n)}return this.decodeApngImage(),this._apng}decodeChunk(t,n){let e=this.offset;switch(n){case"IHDR":this.decodeIHDR();break;case"PLTE":this.decodePLTE(t);break;case"IDAT":this.decodeIDAT(t);break;case"IEND":this._end=!0;break;case"tRNS":this.decodetRNS(t);break;case"iCCP":this.decodeiCCP(t);break;case pi:To(this._png.text,this,t);break;case"pHYs":this.decodepHYs();break;default:this.skip(t);break}if(this.offset-e!==t)throw Error(`Length mismatch while decoding chunk ${n}`);if(this._checkCrc)hi(this,t+4,n);else this.skip(4)}decodeApngChunk(t,n){let e=this.offset;if(n!=="fdAT"&&n!=="IDAT"&&this._writingDataChunks)this.pushDataToFrame();switch(n){case"acTL":this.decodeACTL();break;case"fcTL":this.decodeFCTL();break;case"fdAT":this.decodeFDAT(t);break;default:this.decodeChunk(t,n),this.offset=e+t;break}if(this.offset-e!==t)throw Error(`Length mismatch while decoding chunk ${n}`);if(this._checkCrc)hi(this,t+4,n);else this.skip(4)}decodeIHDR(){let t=this._png;t.width=this.readUint32(),t.height=this.readUint32(),t.depth=_c(this.readUint8());let n=this.readUint8();this._colorType=n;let e;switch(n){case U.GREYSCALE:e=1;break;case U.TRUECOLOUR:e=3;break;case U.INDEXED_COLOUR:e=1;break;case U.GREYSCALE_ALPHA:e=2;break;case U.TRUECOLOUR_ALPHA:e=4;break;case U.UNKNOWN:default:throw Error(`Unknown color type: ${n}`)}if(this._png.channels=e,this._compressionMethod=this.readUint8(),this._compressionMethod!==ee.DEFLATE)throw Error(`Unsupported compression method: ${this._compressionMethod}`);this._filterMethod=this.readUint8(),this._interlaceMethod=this.readUint8()}decodeACTL(){this._numberOfFrames=this.readUint32(),this._numberOfPlays=this.readUint32(),this._isAnimated=!0}decodeFCTL(){let t={sequenceNumber:this.readUint32(),width:this.readUint32(),height:this.readUint32(),xOffset:this.readUint32(),yOffset:this.readUint32(),delayNumber:this.readUint16(),delayDenominator:this.readUint16(),disposeOp:this.readUint8(),blendOp:this.readUint8(),data:new Uint8Array(0)};this._frames.push(t)}decodePLTE(t){if(t%3!==0)throw RangeError(`PLTE field length must be a multiple of 3. Got ${t}`);let n=t/3;this._hasPalette=!0;let e=[];this._palette=e;for(let i=0;i<n;i++)e.push([this.readUint8(),this.readUint8(),this.readUint8()])}decodeIDAT(t){this._writingDataChunks=!0;let n=t,e=this.offset+this.byteOffset;if(this._inflator.push(new Uint8Array(this.buffer,e,n)),this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);this.skip(t)}decodeFDAT(t){this._writingDataChunks=!0;let n=t,e=this.offset+this.byteOffset;if(e+=4,n-=4,this._inflator.push(new Uint8Array(this.buffer,e,n)),this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);this.skip(t)}decodetRNS(t){switch(this._colorType){case U.GREYSCALE:case U.TRUECOLOUR:{if(t%2!==0)throw RangeError(`tRNS chunk length must be a multiple of 2. Got ${t}`);if(t/2>this._png.width*this._png.height)throw Error(`tRNS chunk contains more alpha values than there are pixels (${t/2} vs ${this._png.width*this._png.height})`);this._hasTransparency=!0,this._transparency=new Uint16Array(t/2);for(let n=0;n<t/2;n++)this._transparency[n]=this.readUint16();break}case U.INDEXED_COLOUR:{if(t>this._palette.length)throw Error(`tRNS chunk contains more alpha values than there are palette colors (${t} vs ${this._palette.length})`);let n=0;for(;n<t;n++){let e=this.readByte();this._palette[n].push(e)}for(;n<this._palette.length;n++)this._palette[n].push(255);break}case U.UNKNOWN:case U.GREYSCALE_ALPHA:case U.TRUECOLOUR_ALPHA:default:throw Error(`tRNS chunk is not supported for color type ${this._colorType}`)}}decodeiCCP(t){let n=_i(this),e=this.readUint8();if(e!==ee.DEFLATE)throw Error(`Unsupported iCCP compression method: ${e}`);let i=this.readBytes(t-n.length-2);this._png.iccEmbeddedProfile={name:n,profile:go(i)}}decodepHYs(){let t=this.readUint32(),n=this.readUint32(),e=this.readByte();this._png.resolution={x:t,y:n,unit:e}}decodeApngImage(){this._apng.width=this._png.width,this._apng.height=this._png.height,this._apng.channels=this._png.channels,this._apng.depth=this._png.depth,this._apng.numberOfFrames=this._numberOfFrames,this._apng.numberOfPlays=this._numberOfPlays,this._apng.text=this._png.text,this._apng.resolution=this._png.resolution;for(let t=0;t<this._numberOfFrames;t++){let n={sequenceNumber:this._frames[t].sequenceNumber,delayNumber:this._frames[t].delayNumber,delayDenominator:this._frames[t].delayDenominator,data:this._apng.depth===8?new Uint8Array(this._apng.width*this._apng.height*this._apng.channels):new Uint16Array(this._apng.width*this._apng.height*this._apng.channels)},e=this._frames.at(t);if(e){if(e.data=ui({data:e.data,width:e.width,height:e.height,channels:this._apng.channels,depth:this._apng.depth}),this._hasPalette)this._apng.palette=this._palette;if(this._hasTransparency)this._apng.transparency=this._transparency;if(t===0||e.xOffset===0&&e.yOffset===0&&e.width===this._png.width&&e.height===this._png.height)n.data=e.data;else{let i=this._apng.frames.at(t-1);this.disposeFrame(e,i,n),this.addFrameDataToCanvas(n,e)}this._apng.frames.push(n)}}return this._apng}disposeFrame(t,n,e){switch(t.disposeOp){case Te.NONE:break;case Te.BACKGROUND:for(let i=0;i<this._png.height;i++)for(let r=0;r<this._png.width;r++){let o=(i*t.width+r)*this._png.channels;for(let l=0;l<this._png.channels;l++)e.data[o+l]=0}break;case Te.PREVIOUS:e.data.set(n.data);break;default:throw Error("Unknown disposeOp")}}addFrameDataToCanvas(t,n){let e=1<<this._png.depth,i=(r,o)=>{let l=((r+n.yOffset)*this._png.width+n.xOffset+o)*this._png.channels,a=(r*n.width+o)*this._png.channels;return{index:l,frameIndex:a}};switch(n.blendOp){case on.SOURCE:for(let r=0;r<n.height;r++)for(let o=0;o<n.width;o++){let{index:l,frameIndex:a}=i(r,o);for(let f=0;f<this._png.channels;f++)t.data[l+f]=n.data[a+f]}break;case on.OVER:for(let r=0;r<n.height;r++)for(let o=0;o<n.width;o++){let{index:l,frameIndex:a}=i(r,o);for(let f=0;f<this._png.channels;f++){let s=n.data[a+this._png.channels-1]/e,c=f%(this._png.channels-1)===0?1:n.data[a+f],d=Math.floor(s*c+(1-s)*t.data[l+f]);t.data[l+f]+=d}}break;default:throw Error("Unknown blendOp")}}decodeImage(){if(this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);let t=this._isAnimated?(this._frames?.at(0)).data:this._inflator.result;if(this._filterMethod!==Oe.ADAPTIVE)throw Error(`Filter method ${this._filterMethod} not supported`);if(this._interlaceMethod===ot.NO_INTERLACE)this._png.data=ui({data:t,width:this._png.width,height:this._png.height,channels:this._png.channels,depth:this._png.depth});else if(this._interlaceMethod===ot.ADAM7)this._png.data=bo({data:t,width:this._png.width,height:this._png.height,channels:this._png.channels,depth:this._png.depth});else throw Error(`Interlace method ${this._interlaceMethod} not supported`);if(this._hasPalette)this._png.palette=this._palette;if(this._hasTransparency)this._png.transparency=this._transparency}pushDataToFrame(){let t=this._inflator.result,n=this._frames.at(-1);if(n)n.data=t;else this._frames.push({sequenceNumber:0,width:this._png.width,height:this._png.height,xOffset:0,yOffset:0,delayNumber:0,delayDenominator:0,disposeOp:Te.NONE,blendOp:on.SOURCE,data:t});this._inflator=new fi,this._writingDataChunks=!1}}function _c(t){if(t!==1&&t!==2&&t!==4&&t!==8&&t!==16)throw Error(`invalid bit depth: ${t}`);return t}var gc={level:3};class an extends Ct{_png;_zlibOptions;_colorType;_interlaceMethod;constructor(t,n={}){super();this._colorType=U.UNKNOWN,this._zlibOptions={...gc,...n.zlib},this._png=this._checkData(t),this._interlaceMethod=(n.interlace==="Adam7"?ot.ADAM7:ot.NO_INTERLACE)??ot.NO_INTERLACE,this.setBigEndian()}encode(){if(ko(this),this.encodeIHDR(),this._png.palette){if(this.encodePLTE(),this._png.palette[0].length===4)this.encodeTRNS()}if(this.encodeData(),this._png.text)for(let[t,n]of Object.entries(this._png.text))No(this,t,n);return this.encodeIEND(),this.toArray()}encodeIHDR(){this.writeUint32(13),this.writeChars("IHDR"),this.writeUint32(this._png.width),this.writeUint32(this._png.height),this.writeByte(this._png.depth),this.writeByte(this._colorType),this.writeByte(ee.DEFLATE),this.writeByte(Oe.ADAPTIVE),this.writeByte(this._interlaceMethod),wt(this,17)}encodeIEND(){this.writeUint32(0),this.writeChars("IEND"),wt(this,4)}encodePLTE(){let t=this._png.palette?.length*3;this.writeUint32(t),this.writeChars("PLTE");for(let n of this._png.palette)this.writeByte(n[0]),this.writeByte(n[1]),this.writeByte(n[2]);wt(this,4+t)}encodeTRNS(){let t=this._png.palette.filter((n)=>n.at(-1)!==255);this.writeUint32(t.length),this.writeChars("tRNS");for(let n of t)this.writeByte(n.at(-1));wt(this,4+t.length)}encodeIDAT(t){this.writeUint32(t.length),this.writeChars("IDAT"),this.writeBytes(t),wt(this,t.length+4)}encodeData(){let{width:t,height:n,channels:e,depth:i,data:r}=this._png,o=i<=8?Math.ceil(t*i/8)*e:Math.ceil(t*i/8*e/2),l=new Ct().setBigEndian(),a=0;if(this._interlaceMethod===ot.NO_INTERLACE)for(let c=0;c<n;c++)if(l.writeByte(0),i===16)a=wc(r,l,o,a);else a=xc(r,l,o,a);else if(this._interlaceMethod===ot.ADAM7)a=yc(this._png,r,l,a);let f=l.toArray(),s=_o(f,this._zlibOptions);this.encodeIDAT(s)}_checkData(t){let{colorType:n,channels:e,depth:i}=mc(t,t.palette),r={width:Ro(t.width,"width"),height:Ro(t.height,"height"),channels:e,data:t.data,depth:i,text:t.text,palette:t.palette};this._colorType=n;let o=i<8?Math.ceil(r.width*i/8)*r.height*e:r.width*r.height*e;if(r.data.length!==o)throw RangeError(`wrong data size. Found ${r.data.length}, expected ${o}`);return r}}function Ro(t,n){if(Number.isInteger(t)&&t>0)return t;throw TypeError(`${n} must be a positive integer`)}function mc(t,n){let{channels:e=4,depth:i=8}=t;if(e!==4&&e!==3&&e!==2&&e!==1)throw RangeError(`unsupported number of channels: ${e}`);let r={channels:e,depth:i,colorType:U.UNKNOWN};switch(e){case 4:r.colorType=U.TRUECOLOUR_ALPHA;break;case 3:r.colorType=U.TRUECOLOUR;break;case 1:if(n)r.colorType=U.INDEXED_COLOUR;else r.colorType=U.GREYSCALE;break;case 2:r.colorType=U.GREYSCALE_ALPHA;break;default:throw Error("unsupported number of channels")}return r}function xc(t,n,e,i){for(let r=0;r<e;r++)n.writeByte(t[i++]);return i}function yc(t,n,e,i){let r=[{x:0,y:0,xStep:8,yStep:8},{x:4,y:0,xStep:8,yStep:8},{x:0,y:4,xStep:4,yStep:8},{x:2,y:0,xStep:4,yStep:4},{x:0,y:2,xStep:2,yStep:4},{x:1,y:0,xStep:2,yStep:2},{x:0,y:1,xStep:1,yStep:2}],{width:o,height:l,channels:a,depth:f}=t,s=0;if(f===16)s=a*f/8/2;else s=a*f/8;for(let c=0;c<7;c++){let d=r[c],u=Math.floor((o-d.x+d.xStep-1)/d.xStep),h=Math.floor((l-d.y+d.yStep-1)/d.yStep);if(u<=0||h<=0)continue;let p=u*s;for(let w=0;w<h;w++){let m=d.y+w*d.yStep,g=f<=8?new Uint8Array(p):new Uint16Array(p),k=0;for(let x=0;x<u;x++){let _=d.x+x*d.xStep;if(_<o&&m<l){let b=(m*o+_)*s;for(let S=0;S<s;S++)g[k++]=n[b+S]}}if(e.writeByte(0),f===8)e.writeBytes(g);else if(f===16)for(let x of g)e.writeByte(x>>8&255),e.writeByte(x&255)}}return i}function wc(t,n,e,i){for(let r=0;r<e;r++)n.writeUint16(t[i++]);return i}var Io;(function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.METRE=1]="METRE"})(Io||(Io={}));function Co(t,n){return new sn(t,n).decode()}function gi(t,n){return new an(t,n).encode()}var Lo=ds(Mo(),1);function Bo(t,n){if(!t||!n)throw Error("that picture is empty");if(t*n>2000000)throw Error("that picture is "+t+" x "+n+", more than the 2 million pixels this plugin can hold at once; use a smaller one")}function Do(t){if(t[0]===71){let s=new Lo.GifReader(t),{width:c,height:d}=s;Bo(c,d);let u=new Uint8Array(c*d*4);return s.decodeAndBlitFrameRGBA(0,u),{width:c,height:d,data:u}}let n=new DataView(t.buffer,t.byteOffset,t.byteLength);Bo(n.getUint32(16),n.getUint32(20));let{width:e,height:i,channels:r,depth:o,data:l,palette:a}=Co(t);if(r===4&&o===8)return{width:e,height:i,data:l};let f=new Uint8Array(e*i*4);for(let s=0;s<e*i;s++){let c=s*r;if(a){let u=o===8?l[s]:l[s*o>>3]>>8-o-s*o%8&(1<<o)-1,[h,p,w,m=255]=a[u];f.set([h,p,w,m],s*4);continue}let d=o===16?256:1;f[s*4]=l[c]/d,f[s*4+1]=l[c+(r>=3?1:0)]/d,f[s*4+2]=l[c+(r>=3?2:0)]/d,f[s*4+3]=r%2?255:l[c+r-1]/d}return{width:e,height:i,data:f}}var zo={settings:[{key:"size",type:"integer",default:32},{key:"speed",type:"integer",default:10},{key:"fps",type:"integer",default:10},{key:"fur_color",type:"string",default:"#ffffff"},{key:"outline_color",type:"string",default:"#000000"},{key:"pet",type:"bool",default:!1}]};class xi{defaults=new Map;kinds=new Map;values=new Map;storage;pending=new Map;watch;load(t){for(let e of t.settings??[]){let i=e.options?.[0],r=e.type==="select"?i&&typeof i==="object"&&"value"in i?i.value:i:e.type==="bool"?!1:e.type==="list"?[]:["integer","number"].includes(e.type)?e.min??0:"";this.defaults.set(e.key,e.default??r??null),this.kinds.set(e.key,e.type)}let n=Rt("settings.on_change");if(n!=="unsupported"&&"pending"in n)this.watch=n.pending.tag}absorb({results:t}){let n=[],e=[];for(let{call:i,answer:r}of t){let o=String(i);if(o===this.watch){if(r!=="unsupported"&&"ok"in r){let l=r.ok;for(let[a,f]of Object.entries(l?.changed??{}))this.values.set(a,f),n.push(a)}}else if(this.pending.has(o))e.push([this.pending.get(o),r]),this.pending.delete(o)}return{settings:n,replies:e,touched:()=>n.length>0}}ask(t,n,e){let i=Rt(t,n);if(i!=="unsupported"&&"pending"in i){this.pending.set(i.pending.tag,e);return}return i}read_all(){for(let t of this.defaults.keys())this.setting(t)}setting(t){if(!this.values.has(t)){let n=Rt("settings.get",{key:t});if(n!=="unsupported"&&"ok"in n&&n.ok!=null)this.values.set(t,n.ok)}return this.values.get(t)??this.defaults.get(t)}declares(t){return this.defaults.has(t)}default_of(t){return this.defaults.get(t)}kind_of(t){return this.kinds.get(t)}string(t){let n=this.setting(t);return typeof n==="string"||typeof n==="number"?String(n):""}set(t,n){this.values.set(t,n),X("settings.set",{key:t,value:n})}boolean(t){return this.setting(t)===!0}}function yi(t){return t.storage??=new Map}function wi(t,n){let e=yi(t);if(!e.has(n)){let i=Rt("storage.get",{key:n});if(i!=="unsupported"&&"ok"in i)e.set(n,i.ok)}return oe(e.get(n))??void 0}function Fo(t,n,e){yi(t).set(n,oe(e)),X("storage.set",{key:n,value:e})}function $o(t,n){yi(t).set(n,null),X("storage.delete",{key:n})}function Ac(t,n){return Number(t.setting(n))||0}function ln(t,n){return Math.round(Ac(t,n))}function Po(){let t=Rt("app.now");return t!=="unsupported"&&"ok"in t?t.ok:0}function Wo(t){let n=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t.trim())?.[1];if(!n)return;return parseInt(n.length===3?n.replace(/./g,"$&$&"):n,16)}function Go(t){return{rows:[...t]}}function P(t){return{cells:[...t]}}function ki(t,n){return{kind:t,text:V(n,4000)}}function vi(t){return ki("muted",t)}function Ko(t){return ki("heading",t)}function Vo(t,n,e){return{kind:"input",id:t,text:V(n,64),value:e}}function cn(t,n,e,i,r,o){return{kind:"number",id:t,text:V(n,64),value:Uc(e),min:i,max:r,step:o}}function Cc(t,n){return{kind:"color",id:t,value:fn(n)??""}}function Ei(t,n,e,i){return Ne(t,n,Cc(e,i))}function fn(t){if(typeof t!=="string")return;try{let n=Ue(_t(t.trim(),"#"));if(/[^0-9a-fA-F]/.test(n))return;return Be(Wo(t),(e)=>`#${le(e,"06x")}`)}catch(n){return Me(n)}}function Uc(t){if(q(Zi(t),0)&&Math.abs(t)<9000000000000000)return`${W(t)}`;else return Sn(t)}function Yo(t,n){return{kind:"grid",columns:It(t,1,8),cells:[...n]}}function Jo(t){return ki("caption",t)}function Ne(t,n,e){return Mc(t,n,[e])}function Mc(t,n,e){return{kind:"setting",text:V(t,200),description:V(n,600),cells:se(pt(e))}}function qo(t,n,e,i){return{kind:"toggle",id:t,text:V(n,200),description:V(e,600),checked:i}}function Qo(t,n,e){return{kind:"empty",icon:t,text:V(n,200),description:V(e,600)}}function V(t,n){if(t==null||t.length<=n)return t;let e=0,i=0;for(let r of t){if(++e>n)return t.slice(0,i)+"…";if(e<n)i+=r.length}return t}function ts(t,n){X("ui.set_slot",{slot:t,tree:n})}function Ai(t){X("ui.toast",{text:V(t,400)})}var Si=`{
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
`;function Lc(){let n=[["Classic",[["classic.neko","Neko","asset:oneko.gif"],["classic.tora","Tora","asset:sheets/tora.png"],["classic.dog","Dog","asset:sheets/dog.png"],["classic.kuroneko","Kuroneko","asset:sheets/kuroneko.png"],["custom","Your own","asset:sheets/custom.png"]].map((i)=>{let r=i[0],o=i[1],l=i[2];return Object.assign(new Oi,{key:r,name:o,src:l,origin:[0,0],source:"Classic"})})]],e=An(Si)??void 0;for(let i of ae(e?.groups)??[]){let r=j(i?.title)??"",o=`asset:sheets/${j(i?.asset)??""}.png`,l=(ae(i?.variants)??[]).map((a)=>Object.assign(new Oi,{key:j(a?.key)??"",name:j(a?.name)??"",src:o,origin:[W(Ht(a?.at[0])??0),W(Ht(a?.at[1])??0)],source:r}));n.push([r,l])}return n}function Dc(t){let n=Ce(An(Si));if(n==null)return;let e=ae(n?.groups);if(e==null)return;for(let i of e){let r=ae(i?.variants);if(r==null)return;for(let o of r)if(o?.key===t){let l=o?.at,a=j(i?.asset);if(a==null)return;let f=Ht(l[0]);if(f==null)return;let s=Ht(l[1]);if(s==null)return;return[a,W(f),W(s)]}}return}function zc(t){return 1000/Math.trunc(It(t,1,60))}function Fc(t){if(t==="idle")return[[-3,-3]];if(t==="alert")return[[-7,-3]];if(t==="scratchSelf")return[[-5,0],[-6,0],[-7,0]];if(t==="scratchWallN")return[[0,0],[0,-1]];if(t==="scratchWallS")return[[-7,-1],[-6,-2]];if(t==="scratchWallE")return[[-2,-2],[-2,-3]];if(t==="scratchWallW")return[[-4,0],[-4,-1]];if(t==="tired")return[[-3,-2]];if(t==="sleeping")return[[-2,0],[-2,-1]];if(t==="N")return[[-1,-2],[-1,-3]];if(t==="NE")return[[0,-2],[0,-3]];if(t==="E")return[[-3,0],[-3,-1]];if(t==="SE")return[[-5,-1],[-5,-2]];if(t==="S")return[[-6,-3],[-7,-2]];if(t==="SW")return[[-5,-3],[-6,-1]];if(t==="W")return[[-4,-2],[-4,-3]];if(t==="NW")return[[-1,0],[-1,-1]];return[[-3,-3]]}function $c(t){if(Zt(t,[137,80,78,71,13,10,26,10])&&t.length>=24){let n=Fe(t.slice(16,20)),e=Fe(t.slice(20,24));return[n,e]}if((Zt(t,Mi)||Zt(t,Bi))&&t.length>=10){let n=W(Rn([t[6],t[7]])),e=W(Rn([t[8],t[9]]));return[n,e]}return}function hn(t){let n=fn(t);if(n==null)return;let e=Tn(n.slice(1),16);if(e==null)return;return[Math.trunc(e>>16),e>>8&255,e&255]}function Pc(t,[n,e],i,r){try{let o=Do(new Uint8Array(t)),l=new Uint8Array(131072);for(let a=0;a<128&&a+e<o.height;a++)for(let f=0;f<256&&f+n<o.width;f++){let s=4*((a+e)*o.width+n+f),c=4*(a*256+f),d=o.data[s],u=o.data[s+1],h=o.data[s+2];l.set(d===u&&u===h&&d===255?i:d===u&&u===h&&!d?r:[d,u,h],c),l[c+3]=o.data[s+3]}return gi({data:l,width:256,height:128,channels:4})}catch(o){Hi("Sheet conversion failed: "+(o instanceof Error?o.message:String(o)));return}}class Oi{key="";name="";src="";origin=[];source=""}class un{seed;constructor(t=1n){this.seed=t}static create(t){return new un(BigInt(t)|1n)}next(){let t=this.seed;return t=BigInt.asUintN(64,t^t<<13n),t^=t>>7n,this.seed=BigInt.asUintN(64,t^t<<17n),Number(this.seed>>11n)/9007199254740992}}class Ni{x=0;y=0;mouse_x=0;mouse_y=0;frame_count=0;idle_time=0;idle_animation=void 0;idle_animation_frame=0;sprite=[];speed=0;random=new un;static create(t,n){return Object.assign(new Ni,{x:32,y:32,mouse_x:0,mouse_y:0,frame_count:0,idle_time:0,idle_animation:void 0,idle_animation_frame:0,sprite:[0,0],speed:n,random:un.create(t)})}setSprite(t,n){let e=Fc(t);this.sprite=e[Math.trunc(n%W(e.length))]}resetIdleAnimation(){this.idle_animation=void 0,this.idle_animation_frame=0}idle(t,n){if(this.idle_time+=1,this.idle_time>10&&Math.floor(this.random.next()*200)===0&&this.idle_animation==null){let i=["sleeping","scratchSelf"];if(this.x<32)i.push("scratchWallW");if(this.y<32)i.push("scratchWallN");if(this.x>t-32)i.push("scratchWallE");if(this.y>n-32)i.push("scratchWallS");let r=Math.trunc(Math.floor(this.random.next()*i.length));this.idle_animation=i[Math.min(r,i.length-1)]}let e=this.idle_animation;if(e!=null&&e==="sleeping"){if(this.idle_animation_frame<8)this.setSprite("tired",0);else if(this.setSprite("sleeping",Math.trunc(this.idle_animation_frame/4)),this.idle_animation_frame>192)this.resetIdleAnimation()}else if(e!=null){if(this.setSprite(e,this.idle_animation_frame),this.idle_animation_frame>9)this.resetIdleAnimation()}else{this.setSprite("idle",0);return}this.idle_animation_frame+=1}frame(t,n){this.frame_count+=1;let e=this.x-this.mouse_x,i=this.y-this.mouse_y,r=Math.sqrt(e*e+i*i);if(r<this.speed||r<48){this.idle(t,n);return}if(this.idle_animation=void 0,this.idle_animation_frame=0,this.idle_time>1){this.setSprite("alert",0),this.idle_time=Math.min(this.idle_time,7),this.idle_time-=1;return}let o="";if(i/r>0.5)o+="N";if(i/r<-0.5)o+="S";if(e/r>0.5)o+="W";if(e/r<-0.5)o+="E";let l=this.frame_count;this.setSprite(o,l),this.x-=e/r*this.speed,this.y-=i/r*this.speed,this.x=Math.min(Math.max(this.x,16),t-16),this.y=Math.min(Math.max(this.y,16),n-16)}asleep(){return this.idle_animation==="sleeping"&&this.idle_animation_frame>=8}}var I=new xi,Pt="",bt=[],ns=void 0,Ti="",ne=void 0,es=void 0,is=void 0,Re=void 0;function rs(){return It(ln(I,"size"),16,128)}function _n(){return It(ln(I,"speed"),1,100)}function dn(){return It(ln(I,"fps"),1,60)}function os(){return I.boolean("pet")}function ss(){return wi(I,"picked")??"classic.neko"}function pn(){Hc(),jc()}function jc(){let t=hn(I.string("fur_color"))??[255,255,255],n=hn(I.string("outline_color"))??[0,0,0];if(q(t,[255,255,255])&&q(n,[0,0,0])){Re=void 0;return}let e=`${Pt}|${bt[0]}|${bt[1]}|${le(t,"?")}|${le(n,"?")}`,i=is;if(i!=null){let[l,a]=i;if(l===e){Pt=a,bt=[0,0];return}}Re=e;let r=Pt,o=I.ask("assets.get",{name:r},`sheet:${e}`);if(o!=null)Ri(`sheet:${e}`,o)}function Ri(t,n){if(!jt(n,"ok"))return;let e=n.ok,i=_t(t,"sheet:");if(i!=null){if(!q(Re,i))return;let r=hn(I.string("fur_color"))??[255,255,255],o=hn(I.string("outline_color"))??[0,0,0],l=En(j(De(e,"bytes_base64")),ze);if(l==null)return;let a=l,f=String(i).split("|").slice(1).map((w)=>On(w)??0),s=[f[0]??0,f[1]??0],c=Pc(a,s,r,o);if(c==null){Ai("Couldn't recolour this sheet; showing its own colours");return}let u={bytes_base64:ji(c)},h=`held:${i}`,p=I.ask("overlay.picture",u,h);if(p!=null)Ri(h,p)}else{let r=_t(t,"held:");if(r!=null){let o=j(De(e,"image"));if(o==null)return;let l=o;if(is=[r,l],q(Re,r))Re=void 0,Pt=l,bt=[0,0],dt()}}}function Hc(){bt=[0,0];let t=ss(),n=Dc(t);if(n!=null){let i=n[0],r=n[1],o=n[2];Pt=i,bt=[r,o];return}let e=_t(t,"classic.")??t;Pt=Zc(e)}function Zc(t){if(["tora","dog","kuroneko"].includes(t))return t;if(t!=="custom")return"neko";let n=I.ask("assets.get",{name:"custom"},"custom"),e=jt(n,"ok")?j(De(n.ok,"bytes_base64")):void 0,i=e==null?void 0:ze(e),r=i&&$c(i);if(r?.[0]===256&&r[1]===128)return"custom";let o=r?`, and it is ${r[0]} x ${r[1]}`:"";return Ai(`Couldn't use sheets/custom.png: it has to be a 256 x 128 PNG or GIF in oneko.gif's layout${o}; showing the classic cat`),"neko"}function Ii(){let t=Lc(),n=ss(),e=t.find(([,h])=>h.some((p)=>p.key===n)),i=e?.[1].find((h)=>h.key===n),r=e?.[0]??"Classic",o=ns??r,l=(h,p)=>[h*32,p*32,32,32],a=(h,p)=>{let[w,m]=p,g=l(w,m),k=g[0],x=g[1],_=g[2],b=g[3];return[h.origin[0]+k,h.origin[1]+x,_,b]},f=(h)=>({kind:"tile",id:`pick.${h.key}`,src:h.src,text:h.name,crop:a(h,[3,3]),hover_crop:a(h,[3,0]),pixelated:!0,width:80,selected:h.key===n}),s=[];if(i!=null)s.push(P([{kind:"image",src:i.src,crop:a(i,[7,3]),pixelated:!0,width:96,height:96,text:i.name},Ko(`Chosen: ${i.name}`),vi(i.source)]));s.push(P([Ne("Size","Size in pixels. 32 is the original; other sizes scale its pixels without smoothing.",cn("size","",rs(),16,128,8))])),s.push(P([Ne("Speed","Pixels a tick. 10 is the original (nekoSpeed).",cn("speed","",_n(),1,100,1))])),s.push(P([Ne("Fps","Framerate of your buddy: ticks a second. 10 is oneko.js's pace; Equicord's CursorBuddy starts at 24.",cn("fps","",dn(),1,60,1))])),s.push(P([Ei("Fur Color","Fur hex color for Oneko","colour.fur",I.string("fur_color"))])),s.push(P([Ei("Outline Color","Outline hex color for Oneko","colour.outline",I.string("outline_color"))])),s.push(P([qo("pet","Petting","It can be petted: it takes clicks on itself.",os())]));let c=t.map((h)=>h[1].length).reduce((h,p)=>h+p,0);s.push(P([Vo("search",`Search ${c} sheets`,Ti)]));let d=Ti.trim().toLowerCase(),u=(h,p)=>{for(let w of Xi(p,28))h.push(P([Yo(7,w.map((m)=>f(m)))]))};if(d.length===0){let h=t.map((w)=>{let m=w[0];return j(m)});s.push(P([{kind:"select",id:"group",options:h,value:o}]));let p=t.filter((w)=>w[0]===o).flatMap((w)=>w[1]);u(s,p)}else{let h=!1;for(let[p,w]of t){let m=w.filter((g)=>g.name.toLowerCase().includes(d));if(m.length!==0)h=!0,s.push(P([Jo(p)])),u(s,m)}if(!h)s.push(P([Qo("search","No sheet is called that","Try another name.")]))}s.push(P([vi("Each sheet's source and licence: sheets/LICENSE-sheets.txt in the plugin. Your own sheet: replace sheets/custom.png with a 256 x 128 PNG in the same layout.")])),ts("settings.page",Go(s))}function dt(){let t=ne;if(t==null)return;let n=rs(),e=t.asleep()?Math.max(Math.trunc(dn()/2),1):dn(),i={id:"neko",image:Pt,x:t.x-n/2,y:t.y-n/2,width:n,height:n,crop:[W(bt[0])-t.sprite[0]*32,W(bt[1])-t.sprite[1]*32,32,32],clickable:os()};X("overlay.set",{sprites:[i],fps:e})}function Xc(){I.load(zo);for(let n of["size","speed","pet"]){let e=Le(wi(I,n),(i)=>i!=null);if(e!=null){if(q(I.setting(n),I.default_of(n)))I.set(n,e);$o(I,n)}}pn(),Ii();let t=Po();ne=Ni.create(t,_n()),dt()}function Wc(t){let n=I.absorb(t),e=n.touched();for(let[i,r]of n.replies)Ri(i,r);if(e){pn(),Ii();let i=_n(),r=ne;if(r!=null)r.speed=i;dt()}}function Gc(t){if(t.kind==="overlay_frame"){let{at_ms:n,pointer:e,width:i,height:r}=t,o=zc(dn()),l=ne;if(l==null)return;if(e!=null){let[s,c]=e;l.mouse_x=s,l.mouse_y=c}let a=es??n+o,f=0;while(n>=a&&f<10)l.frame(i,r),a+=o,f+=1;if(n>=a)a=n+o;es=a,dt()}else if(t.kind==="widget"&&t.slot==="settings.page"){let{id:n,value:e}=t;if(n==="group")ns=e;else if(n==="size"||n==="speed"||n==="fps"){let i=$i(e.trim());if(i!=null){I.set(n,Math.trunc(Math.round(i)));let r=_n(),o=ne;if(o!=null)o.speed=r;dt()}}else if(n==="pet")I.set("pet",e==="true"),dt();else if(n==="colour.fur"||n==="colour.outline"){let i=fn(e);if(i!=null){let r=n==="colour.fur"?"fur_color":"outline_color";I.set(r,i),pn(),dt()}}else if(n==="search")Ti=e;else{let i=_t(n,"pick.");if(i!=null)Fo(I,"picked",i),pn(),dt()}Ii()}else if(t.kind==="overlay_click"){let n=ne;if(n!=null)n.resetIdleAnimation(),n.idle_time=0,n.setSprite("alert",0);dt()}}bn({activate:Xc,input:Gc,event(t){if(t.results.length)Wc(t)}});})();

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
