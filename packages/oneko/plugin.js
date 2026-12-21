(()=>{var Gs=Object.create;var{getPrototypeOf:Vs,defineProperty:Rn,getOwnPropertyNames:Ys}=Object;var Ln=Object.prototype.hasOwnProperty;function qs(t){return this[t]}var Js,Qs,ta=(t,i,e)=>{var r=t!=null&&typeof t==="object";if(r){var n=i?Js??=new WeakMap:Qs??=new WeakMap,s=n.get(t);if(s)return s}e=t!=null?Gs(Vs(t)):{};let o=i||!t||!t.__esModule||!Ln.call(t,"default")?Rn(e,"default",{value:t,enumerable:!0}):e;if(t&&typeof t==="object"||typeof t==="function"){for(let l of Ys(t))if(!Ln.call(o,l))Rn(o,l,{get:qs.bind(t,l),enumerable:!0})}if(r)n.set(t,o);return o};var ea=(t,i)=>()=>(i||t((i={exports:{}}).exports,i),i.exports);var Rs=ea(function(bn){function hh(t,i,e,s){var n=0,s=s===void 0?{}:s,o=s.loop===void 0?null:s.loop,l=s.palette===void 0?null:s.palette;if(i<=0||e<=0||i>65535||e>65535)throw Error("Width/Height invalid.");function c(m){var g=m.length;if(g<2||g>256||g&g-1)throw Error("Invalid code/color length, must be power of 2 and 2 .. 256.");return g}t[n++]=71,t[n++]=73,t[n++]=70,t[n++]=56,t[n++]=57,t[n++]=97;var a=0,h=0;if(l!==null){var d=c(l);while(d>>=1)++a;if(d=1<<a,--a,s.background!==void 0){if(h=s.background,h>=d)throw Error("Background index out of range.");if(h===0)throw Error("Background index explicitly passed as 0.")}}if(t[n++]=i&255,t[n++]=i>>8&255,t[n++]=e&255,t[n++]=e>>8&255,t[n++]=(l!==null?128:0)|a,t[n++]=h,t[n++]=0,l!==null)for(var u=0,f=l.length;u<f;++u){var _=l[u];t[n++]=_>>16&255,t[n++]=_>>8&255,t[n++]=_&255}if(o!==null){if(o<0||o>65535)throw Error("Loop count invalid.");t[n++]=33,t[n++]=255,t[n++]=11,t[n++]=78,t[n++]=69,t[n++]=84,t[n++]=83,t[n++]=67,t[n++]=65,t[n++]=80,t[n++]=69,t[n++]=50,t[n++]=46,t[n++]=48,t[n++]=3,t[n++]=1,t[n++]=o&255,t[n++]=o>>8&255,t[n++]=0}var y=!1;this.addFrame=function(m,g,k,w,p,x){if(y===!0)--n,y=!1;if(x=x===void 0?{}:x,m<0||g<0||m>65535||g>65535)throw Error("x/y invalid.");if(k<=0||w<=0||k>65535||w>65535)throw Error("Width/Height invalid.");if(p.length<k*w)throw Error("Not enough pixels for the frame size.");var O=!0,b=x.palette;if(b===void 0||b===null)O=!1,b=l;if(b===void 0||b===null)throw Error("Must supply either a local or global palette.");var T=c(b),E=0;while(T>>=1)++E;T=1<<E;var v=x.delay===void 0?0:x.delay,A=x.disposal===void 0?0:x.disposal;if(A<0||A>3)throw Error("Disposal out of range.");var P=!1,ot=0;if(x.transparent!==void 0&&x.transparent!==null){if(P=!0,ot=x.transparent,ot<0||ot>=T)throw Error("Transparent color index.")}if(A!==0||P||v!==0)t[n++]=33,t[n++]=249,t[n++]=4,t[n++]=A<<2|(P===!0?1:0),t[n++]=v&255,t[n++]=v>>8&255,t[n++]=ot,t[n++]=0;if(t[n++]=44,t[n++]=m&255,t[n++]=m>>8&255,t[n++]=g&255,t[n++]=g>>8&255,t[n++]=k&255,t[n++]=k>>8&255,t[n++]=w&255,t[n++]=w>>8&255,t[n++]=O===!0?128|E-1:0,O===!0)for(var rt=0,gt=b.length;rt<gt;++rt){var st=b[rt];t[n++]=st>>16&255,t[n++]=st>>8&255,t[n++]=st&255}return n=ch(t,n,E<2?2:E,p),n},this.end=function(){if(y===!1)t[n++]=59,y=!0;return n},this.getOutputBuffer=function(){return t},this.setOutputBuffer=function(m){t=m},this.getOutputBufferPosition=function(){return n},this.setOutputBufferPosition=function(m){n=m}}function ch(t,i,e,r){t[i++]=e;var n=i++,s=1<<e,o=s-1,l=s+1,c=l+1,a=e+1,h=0,d=0;function u(x){while(h>=x)if(t[i++]=d&255,d>>=8,h-=8,i===n+256)t[n]=255,n=i++}function f(x){d|=x<<h,h+=a,u(8)}var _=r[0]&o,y={};f(s);for(var m=1,g=r.length;m<g;++m){var k=r[m]&o,w=_<<8|k,p=y[w];if(p===void 0){d|=_<<h,h+=a;while(h>=8)if(t[i++]=d&255,d>>=8,h-=8,i===n+256)t[n]=255,n=i++;if(c===4096)f(s),c=l+1,a=e+1,y={};else{if(c>=1<<a)++a;y[w]=c++}_=k}else _=p}if(f(_),f(l),u(1),n+1===i)t[n]=0;else t[n]=i-n-1,t[i++]=0;return i}function fh(t){var i=0;if(t[i++]!==71||t[i++]!==73||t[i++]!==70||t[i++]!==56||(t[i++]+1&253)!==56||t[i++]!==97)throw Error("Invalid GIF 87a/89a header.");var e=t[i++]|t[i++]<<8,r=t[i++]|t[i++]<<8,n=t[i++],s=n>>7,o=n&7,l=1<<o+1,c=t[i++];t[i++];var a=null,h=null;if(s)a=i,h=l,i+=l*3;var d=!0,u=[],f=0,_=null,y=0,m=null;this.width=e,this.height=r;while(d&&i<t.length)switch(t[i++]){case 33:switch(t[i++]){case 255:if(t[i]!==11||t[i+1]==78&&t[i+2]==69&&t[i+3]==84&&t[i+4]==83&&t[i+5]==67&&t[i+6]==65&&t[i+7]==80&&t[i+8]==69&&t[i+9]==50&&t[i+10]==46&&t[i+11]==48&&t[i+12]==3&&t[i+13]==1&&t[i+16]==0)i+=14,m=t[i++]|t[i++]<<8,i++;else{i+=12;while(!0){var g=t[i++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;i+=g}}break;case 249:if(t[i++]!==4||t[i+4]!==0)throw Error("Invalid graphics extension block.");var k=t[i++];if(f=t[i++]|t[i++]<<8,_=t[i++],(k&1)===0)_=null;y=k>>2&7,i++;break;case 254:while(!0){var g=t[i++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;i+=g}break;default:throw Error("Unknown graphic control label: 0x"+t[i-1].toString(16))}break;case 44:var w=t[i++]|t[i++]<<8,p=t[i++]|t[i++]<<8,x=t[i++]|t[i++]<<8,O=t[i++]|t[i++]<<8,b=t[i++],T=b>>7,E=b>>6&1,v=b&7,A=1<<v+1,P=a,ot=h,rt=!1;if(T){var rt=!0;P=i,ot=A,i+=A*3}var gt=i;i++;while(!0){var g=t[i++];if(!(g>=0))throw Error("Invalid block size");if(g===0)break;i+=g}u.push({x:w,y:p,width:x,height:O,has_local_palette:rt,palette_offset:P,palette_size:ot,data_offset:gt,data_length:i-gt,transparent_index:_,interlaced:!!E,delay:f,disposal:y});break;case 59:d=!1;break;default:throw Error("Unknown gif block: 0x"+t[i-1].toString(16))}this.numFrames=function(){return u.length},this.loopCount=function(){return m},this.frameInfo=function(st){if(st<0||st>=u.length)throw Error("Frame index out of range.");return u[st]},this.decodeAndBlitFrameBGRA=function(st,mt){var U=this.frameInfo(st),pe=U.width*U.height,Ot=new Uint8Array(pe);Ns(t,U.data_offset,Ot,pe);var{palette_offset:Tt,transparent_index:Nt}=U;if(Nt===null)Nt=256;var wt=U.width,Rt=e-wt,Lt=wt,ge=(U.y*e+U.x)*4,mi=((U.y+U.height)*e+U.x)*4,D=ge,Ut=Rt*4;if(U.interlaced===!0)Ut+=e*4*7;var Ct=8;for(var It=0,wi=Ot.length;It<wi;++It){var bt=Ot[It];if(Lt===0){if(D+=Ut,Lt=wt,D>=mi)Ut=Rt*4+e*4*(Ct-1),D=ge+(wt+Rt)*(Ct<<1),Ct>>=1}if(bt===Nt)D+=4;else{var bi=t[Tt+bt*3],yi=t[Tt+bt*3+1],xi=t[Tt+bt*3+2];mt[D++]=xi,mt[D++]=yi,mt[D++]=bi,mt[D++]=255}--Lt}},this.decodeAndBlitFrameRGBA=function(st,mt){var U=this.frameInfo(st),pe=U.width*U.height,Ot=new Uint8Array(pe);Ns(t,U.data_offset,Ot,pe);var{palette_offset:Tt,transparent_index:Nt}=U;if(Nt===null)Nt=256;var wt=U.width,Rt=e-wt,Lt=wt,ge=(U.y*e+U.x)*4,mi=((U.y+U.height)*e+U.x)*4,D=ge,Ut=Rt*4;if(U.interlaced===!0)Ut+=e*4*7;var Ct=8;for(var It=0,wi=Ot.length;It<wi;++It){var bt=Ot[It];if(Lt===0){if(D+=Ut,Lt=wt,D>=mi)Ut=Rt*4+e*4*(Ct-1),D=ge+(wt+Rt)*(Ct<<1),Ct>>=1}if(bt===Nt)D+=4;else{var bi=t[Tt+bt*3],yi=t[Tt+bt*3+1],xi=t[Tt+bt*3+2];mt[D++]=bi,mt[D++]=yi,mt[D++]=xi,mt[D++]=255}--Lt}}}function Ns(t,i,e,r){var n=t[i++],s=1<<n,o=s+1,l=o+1,c=n+1,a=(1<<c)-1,h=0,d=0,u=0,f=t[i++],_=new Int32Array(4096),y=null;while(!0){while(h<16){if(f===0)break;if(d|=t[i++]<<h,h+=8,f===1)f=t[i++];else--f}if(h<c)break;var m=d&a;if(d>>=c,h-=c,m===s){l=o+1,c=n+1,a=(1<<c)-1,y=null;continue}else if(m===o)break;var g=m<l?m:y,k=0,w=g;while(w>s)w=_[w]>>8,++k;var p=w,x=u+k+(g!==m?1:0);if(x>r){console.log("Warning, gif stream longer than expected.");return}e[u++]=p,u+=k;var O=u;if(g!==m)e[u++]=p;w=g;while(k--)w=_[w],e[--O]=w&255,w>>=8;if(y!==null&&l<4096){if(_[l++]=y<<8|p,l>=a+1&&c<12)++c,a=a<<1|1}y=m}if(u!==r)console.log("Warning, gif stream shorter than expected.");return e}try{bn.GifWriter=hh,bn.GifReader=fh}catch(t){}});var Un=(t)=>yapfast.register(t),zt=(t,...i)=>yapfast.call(t,...i),J=(t,i)=>{let e=yapfast.post;e(t,i)};function Cn(t,i="info"){J("log",{level:i,message:t})}class at{constructor(t){this.values=t,this.index=0}[Symbol.iterator](){return this.values.slice(this.index)[Symbol.iterator]()}next(){return this.values[this.index++]}peek(){return this.values[this.index]}next_back(){return this.values.pop()}count(){return Math.max(this.values.length-this.index,0)}nth(t){return this.index+=t,this.next()}enumerate(){return S([...this].map((t,i)=>[i,t]))}position(t){return ki([...this].findIndex(t))}rposition(t){return ki([...this].findLastIndex(t))}any(t){return[...this].some(t)}all(t){return[...this].every(t)}map_while(t){let i=[];for(let e of this){let r=t(e);if(r==null)break;i.push(r)}return S(i)}filter_map(t){return S([...this].map((i)=>t(i)).filter((i)=>i!=null))}flat_map(t){return S([...this].flatMap((i)=>He(t(i))))}flatten(){return this.flat_map(In)}find_map(t){for(let i of this){let e=t(i);if(e!=null)return e}}rev(){return S([...this].reverse())}chain(t){return S([...this,...He(t)])}take(t){return S([...this].slice(0,t))}skip(t){return S([...this].slice(t))}take_while(t){return this.take(this.position((i)=>!t(i))??this.count())}skip_while(t){return this.skip(this.position((i)=>!t(i))??this.count())}step_by(t){return S([...this].filter((i,e)=>e%t===0))}zip(t){let i=He(t);return S([...this].slice(0,i.length).map((e,r)=>[e,i[r]]))}sum(){return this.fold(0,(t,i)=>t+i)}fold(t,i){return[...this].reduce(i,t)}reduce(t){return this.count()?[...this].reduce(t):void 0}for_each(t){for(let i of this)t(i)}min(){return this.reduce((t,i)=>t<i?t:i)}max(){return this.reduce((t,i)=>t>i?t:i)}min_by_key(t){return this.reduce((i,e)=>t(i)<=t(e)?i:e)}max_by_key(t){return this.reduce((i,e)=>t(i)>t(e)?i:e)}min_by(t){return this.reduce((i,e)=>t(i,e)<=0?i:e)}max_by(t){return this.reduce((i,e)=>t(i,e)>0?i:e)}partition(t){let i=[],e=[];for(let r of this)(t(r)?i:e).push(r);return[i,e]}}function He(t){return t==null?[]:t instanceof at?[...t]:Array.isArray(t)?t:ArrayBuffer.isView(t)?Array.from(t):[t]}function Q(t){return t==null?[]:t[Symbol.iterator]?t:Object.entries(t)}function S(t){return t instanceof at?t:new at(ia(t)?Object.entries(t):He(t))}var G=(t)=>[...t];var qt=(t)=>[...t].join("");function X(t){if(t instanceof RegExp)return new RegExp(t.source,t.flags);if(t==null||typeof t!=="object"||t instanceof at)return t;if(ArrayBuffer.isView(t))return t.slice();if(Array.isArray(t))return t.map(X);let i=Object.create(Object.getPrototypeOf(t));for(let e of Object.keys(t))Object.defineProperty(i,e,{value:X(t[e]),writable:!0,configurable:!0,enumerable:!0});return i}var C=(t,i)=>t===i||(ArrayBuffer.isView(t)||ArrayBuffer.isView(i))&&t?.length===i?.length&&t?.every((e,r)=>e===i[r])||t==null&&i==null||t!=null&&i!=null&&typeof t==="object"&&typeof i==="object"&&Array.isArray(t)===Array.isArray(i)&&Object.keys(t).length===Object.keys(i).length&&Object.keys(t).every((e)=>me(i,e)&&C(t[e],i[e])),me=(t,i)=>t!=null&&Object.hasOwn(t,i),ia=(t)=>t!=null&&typeof t==="object"&&!Array.isArray(t)&&!ArrayBuffer.isView(t),In=(t)=>t;var tt=(t)=>t==null?0:t instanceof at?t.count():t.length??Object.keys(t).length,Mt=(t)=>t?.$is_empty?t.$is_empty():!tt(t),vi=(t)=>({failure:t}),Dt=(t)=>me(t,"failure"),yt=(t)=>Dt(t)?void 0:t;class Ai{constructor(t){this.value=t}}function B(t){if(t==null||Dt(t))throw new Ai(t);return t}function lt(t){if(t instanceof Ai)return t.value;throw t}var Ei=(t,i)=>t==null||Dt(t)?i(t?.failure):t,V=(t,i)=>t instanceof at?S([...t].map((e)=>i(e))):t==null||Dt(t)?t:i(t),we=V,Jt=(t,i)=>t instanceof at?S([...t].filter(i)):t!=null&&i(t)?t:void 0;function L(t,i){if(typeof t==="string")return t+i;return t.push(i),t}var Z=(t)=>t instanceof at?qt(t):typeof t==="string"?t:t?.$start?t.text:void 0;var be=(t)=>Array.isArray(t)?t:void 0;var Qt=(t)=>Number.isInteger(t)&&t>=0?t:void 0;function Si(t){try{return JSON.parse(t)}catch(i){return vi(String(i))}}var $i=(t)=>typeof t==="object"?JSON.stringify(t):String(t);function te(t,i){if(i==="0<3")return String(t).padEnd(3,"0");if(i==="+")return(t>=0?"+":"")+t;if(i==="?")return JSON.stringify(t);let e=/^0?(\d*)(?:\.(\d+))?([xXb]?)$/.exec(i);if(!e)return String(t);let r=e[3]?Number(t).toString(e[3]==="b"?2:16):e[2]?Number(t).toFixed(Number(e[2])):String(t);return(e[3]==="X"?r.toUpperCase():r).padStart(Number(e[1]),i.startsWith("0")?"0":" ")}var j=(t)=>typeof t==="string"&&[...t].length===1?t.codePointAt(0):Math.trunc(t),{MAX_SAFE_INTEGER:jh,MIN_SAFE_INTEGER:Fh}=Number;var Oi=(t)=>/^[+-]?\d+$/.test(t)?Number(t):void 0,zn=(t)=>t!==""&&Number.isFinite(+t)?+t:void 0,ye=(t,i)=>Number.isNaN(parseInt(t,i))?void 0:parseInt(t,i),Mn=(t,i)=>Math.max(0,t-i);var Bt=(t,i,e)=>Math.min(e,Math.max(i,t));var jt=(t)=>S(Array.from(t));var na=(t)=>typeof t==="number"?String.fromCharCode(t):t;var Ti=(t)=>/^[a-fA-F0-9]$/.test(na(t));var Zh=String.fromCodePoint;function ki(t){return t<0?void 0:t}function Ni(t,i){return typeof t==="function"?t(i):Array.isArray(t)?t.includes(i):t===i}function ee(t,i){if(t instanceof at){while(t.count()){let e=t.next();if(i(e))return e}return}if(typeof t!=="string")return t.find(i);if(typeof i==="string")return ki(t.indexOf(i));for(let e=0;e<t.length;e++)if(Ni(i,t[e]))return e}function ie(t,i){if(t instanceof at)return t.values.includes(i);if(t?.start!=null&&t?.end!=null)return i>=t.start&&i<t.end;if(typeof t==="string"&&typeof i!=="string")return ee(t,i)!=null;return Array.isArray(t)&&typeof i==="object"?t.some((e)=>C(e,i)):t?.includes(i)??!1}var ne=(t,i)=>typeof t!=="string"&&typeof i!=="function"?i.every((e,r)=>t[r]===e):typeof i==="string"?t.startsWith(i):Ni(i,t[0]);var ht=(t,i)=>ne(t,i)?t.slice(typeof i==="string"?i.length:1):void 0;function Dn(t,i){if(typeof i==="string")return S(t.split(i));let e=[],r=0;for(let n=0;n<t.length;n++)if(Ni(i,t[n]))e.push(t.slice(r,n)),r=n+1;return e.push(t.slice(r)),S(e)}function Ft(t){if(typeof t!=="string")return[...t];let i=[];for(let e of t){let r=e.codePointAt(0);if(r<=127)i.push(r);else if(r<2048)i.push(192|r>>6,128|r&63);else if(r<65536)i.push(224|r>>12,128|r>>6&63,128|r&63);else i.push(240|r>>18,128|r>>12&63,128|r>>6&63,128|r&63)}return i}var Pe=(t)=>S(Ft(t));function ra(t,i){if(!t)return;let e="";for(let r=0;r<t.length;){let n=t[r++];if(n<=127){e+=String.fromCharCode(n);continue}let s=n<194||n>244?0:n<224?1:n<240?2:3,o=n&127>>s+1,l=0;while(l<s&&r<t.length){let c=t[r];if(c<128||c>191)break;if(!l&&(n===224&&c<160||n===237&&c>159||n===240&&c<144||n===244&&c>143))break;r++,l++,o=o*64+(c&63)}if(!s||l!==s){if(!i)return vi("invalid UTF-8");o=65533}e+=String.fromCodePoint(o)}return e}var Bn=(t)=>ra(t,!0);function jn(t){let i=typeof t==="string"?Ft(t):t;return(i instanceof Uint8Array?i:new Uint8Array(i)).toBase64()}function We(t){if(typeof t!=="string"||/\s/.test(t))return;try{return Uint8Array.fromBase64(t)}catch(i){if(!(i instanceof SyntaxError))throw i}}var Ke=(t)=>t.reduce((i,e)=>i*256+e,0),Ri=(t)=>Ke([...t].reverse());var Fn=(t)=>Cn(t,"warn");var Zn=(t)=>t-Math.trunc(t);function Hn(t,i){let e=[];for(let r=0;r<t.length;r+=i)e.push(t.slice(r,r+i));return S(e)}globalThis.TextEncoder??=class{encode(t){return Uint8Array.from(Ft(t))}};globalThis.TextDecoder??=class{constructor(t){this.latin=t==="latin1"}decode(t){return this.latin?Array.from(t,(i)=>String.fromCharCode(i)).join(""):Bn(t)}};function Li(t,i="utf8"){return new TextDecoder(i).decode(t)}var sa=new TextEncoder;function Pn(t){return sa.encode(t)}var aa=8192,oa=(()=>{let t=new Uint8Array(4),i=new Uint32Array(t.buffer);return!((i[0]=1)&t[0])})(),Ui={int8:globalThis.Int8Array,uint8:globalThis.Uint8Array,int16:globalThis.Int16Array,uint16:globalThis.Uint16Array,int32:globalThis.Int32Array,uint32:globalThis.Uint32Array,uint64:globalThis.BigUint64Array,int64:globalThis.BigInt64Array,float32:globalThis.Float32Array,float64:globalThis.Float64Array};class Zt{buffer;byteLength;byteOffset;length;offset;lastWrittenByte;littleEndian;_data;_mark;_marks;constructor(t=aa,i={}){let e=!1;if(typeof t==="number")t=new ArrayBuffer(t);else e=!0,this.lastWrittenByte=t.byteLength;let r=i.offset?i.offset>>>0:0,n=t.byteLength-r,s=r;if(ArrayBuffer.isView(t)||t instanceof Zt){if(t.byteLength!==t.buffer.byteLength)s=t.byteOffset+r;t=t.buffer}if(e)this.lastWrittenByte=n;else this.lastWrittenByte=0;this.buffer=t,this.length=n,this.byteLength=n,this.byteOffset=s,this.offset=0,this.littleEndian=!0,this._data=new DataView(this.buffer,s,n),this._mark=0,this._marks=[]}available(t=1){return this.offset+t<=this.length}isLittleEndian(){return this.littleEndian}setLittleEndian(){return this.littleEndian=!0,this}isBigEndian(){return!this.littleEndian}setBigEndian(){return this.littleEndian=!1,this}skip(t=1){return this.offset+=t,this}back(t=1){return this.offset-=t,this}seek(t){return this.offset=t,this}mark(){return this._mark=this.offset,this}reset(){return this.offset=this._mark,this}pushMark(){return this._marks.push(this.offset),this}popMark(){let t=this._marks.pop();if(t===void 0)throw Error("Mark stack empty");return this.seek(t),this}rewind(){return this.offset=0,this}ensureAvailable(t=1){if(!this.available(t)){let e=(this.offset+t)*2,r=new Uint8Array(e);r.set(new Uint8Array(this.buffer)),this.buffer=r.buffer,this.length=e,this.byteLength=e,this._data=new DataView(this.buffer)}return this}readBoolean(){return this.readUint8()!==0}readInt8(){return this._data.getInt8(this.offset++)}readUint8(){return this._data.getUint8(this.offset++)}readByte(){return this.readUint8()}readBytes(t=1){return this.readArray(t,"uint8")}readArray(t,i){let e=Ui[i].BYTES_PER_ELEMENT*t,r=this.byteOffset+this.offset,n=this.buffer.slice(r,r+e);if(this.littleEndian===oa&&i!=="uint8"&&i!=="int8"){let o=new Uint8Array(this.buffer.slice(r,r+e));o.reverse();let l=new Ui[i](o.buffer);return this.offset+=e,l.reverse(),l}let s=new Ui[i](n);return this.offset+=e,s}readInt16(){let t=this._data.getInt16(this.offset,this.littleEndian);return this.offset+=2,t}readUint16(){let t=this._data.getUint16(this.offset,this.littleEndian);return this.offset+=2,t}readInt32(){let t=this._data.getInt32(this.offset,this.littleEndian);return this.offset+=4,t}readUint32(){let t=this._data.getUint32(this.offset,this.littleEndian);return this.offset+=4,t}readFloat32(){let t=this._data.getFloat32(this.offset,this.littleEndian);return this.offset+=4,t}readFloat64(){let t=this._data.getFloat64(this.offset,this.littleEndian);return this.offset+=8,t}readBigInt64(){let t=this._data.getBigInt64(this.offset,this.littleEndian);return this.offset+=8,t}readBigUint64(){let t=this._data.getBigUint64(this.offset,this.littleEndian);return this.offset+=8,t}readChar(){return String.fromCharCode(this.readInt8())}readChars(t=1){let i="";for(let e=0;e<t;e++)i+=this.readChar();return i}readUtf8(t=1){return Li(this.readBytes(t))}decodeText(t=1,i="utf8"){return Li(this.readBytes(t),i)}writeBoolean(t){return this.writeUint8(t?255:0),this}writeInt8(t){return this.ensureAvailable(1),this._data.setInt8(this.offset++,t),this._updateLastWrittenByte(),this}writeUint8(t){return this.ensureAvailable(1),this._data.setUint8(this.offset++,t),this._updateLastWrittenByte(),this}writeByte(t){return this.writeUint8(t)}writeBytes(t){this.ensureAvailable(t.length);for(let i=0;i<t.length;i++)this._data.setUint8(this.offset++,t[i]);return this._updateLastWrittenByte(),this}writeInt16(t){return this.ensureAvailable(2),this._data.setInt16(this.offset,t,this.littleEndian),this.offset+=2,this._updateLastWrittenByte(),this}writeUint16(t){return this.ensureAvailable(2),this._data.setUint16(this.offset,t,this.littleEndian),this.offset+=2,this._updateLastWrittenByte(),this}writeInt32(t){return this.ensureAvailable(4),this._data.setInt32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeUint32(t){return this.ensureAvailable(4),this._data.setUint32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeFloat32(t){return this.ensureAvailable(4),this._data.setFloat32(this.offset,t,this.littleEndian),this.offset+=4,this._updateLastWrittenByte(),this}writeFloat64(t){return this.ensureAvailable(8),this._data.setFloat64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeBigInt64(t){return this.ensureAvailable(8),this._data.setBigInt64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeBigUint64(t){return this.ensureAvailable(8),this._data.setBigUint64(this.offset,t,this.littleEndian),this.offset+=8,this._updateLastWrittenByte(),this}writeChar(t){return this.writeUint8(t.charCodeAt(0))}writeChars(t){for(let i=0;i<t.length;i++)this.writeUint8(t.charCodeAt(i));return this}writeUtf8(t){return this.writeBytes(Pn(t))}toArray(){return new Uint8Array(this.buffer,this.byteOffset,this.lastWrittenByte)}getWrittenByteLength(){return this.lastWrittenByte-this.byteOffset}_updateLastWrittenByte(){if(this.offset>this.lastWrittenByte)this.lastWrittenByte=this.offset}}/*! pako 2.2.0 https://github.com/nodeca/pako @license (MIT AND Zlib) */function ce(t){let i=t.length;while(--i>=0)t[i]=0}var la=0,Rr=1,ha=2,ca=3,fa=258,rn=29,Ie=256,Oe=Ie+1+rn,ae=30,sn=19,Lr=2*Oe+1,Ht=15,Ci=16,ua=7,an=256,Ur=16,Cr=17,Ir=18,Gi=new Uint8Array([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0]),Je=new Uint8Array([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13]),da=new Uint8Array([0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7]),zr=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),_a=512,kt=Array((Oe+2)*2);ce(kt);var Ee=Array(ae*2);ce(Ee);var Te=Array(_a);ce(Te);var Ne=Array(fa-ca+1);ce(Ne);var on=Array(rn);ce(on);var Qe=Array(ae);ce(Qe);function Ii(t,i,e,r,n){this.static_tree=t,this.extra_bits=i,this.extra_base=e,this.elems=r,this.max_length=n,this.has_stree=t&&t.length}var Mr,Dr,Br;function zi(t,i){this.dyn_tree=t,this.max_code=0,this.stat_desc=i}var jr=(t)=>t<256?Te[t]:Te[256+(t>>>7)],Re=(t,i)=>{t.pending_buf[t.pending++]=i&255,t.pending_buf[t.pending++]=i>>>8&255},W=(t,i,e)=>{if(t.bi_valid>Ci-e)t.bi_buf|=i<<t.bi_valid&65535,Re(t,t.bi_buf),t.bi_buf=i>>Ci-t.bi_valid,t.bi_valid+=e-Ci;else t.bi_buf|=i<<t.bi_valid&65535,t.bi_valid+=e},ut=(t,i,e)=>{W(t,e[i*2],e[i*2+1])},Fr=(t,i)=>{let e=0;do e|=t&1,t>>>=1,e<<=1;while(--i>0);return e>>>1},pa=(t)=>{if(t.bi_valid===16)Re(t,t.bi_buf),t.bi_buf=0,t.bi_valid=0;else if(t.bi_valid>=8)t.pending_buf[t.pending++]=t.bi_buf&255,t.bi_buf>>=8,t.bi_valid-=8},ga=(t,i)=>{let{dyn_tree:e,max_code:r}=i,n=i.stat_desc.static_tree,s=i.stat_desc.has_stree,o=i.stat_desc.extra_bits,l=i.stat_desc.extra_base,c=i.stat_desc.max_length,a,h,d,u,f,_,y=0;for(u=0;u<=Ht;u++)t.bl_count[u]=0;e[t.heap[t.heap_max]*2+1]=0;for(a=t.heap_max+1;a<Lr;a++){if(h=t.heap[a],u=e[e[h*2+1]*2+1]+1,u>c)u=c,y++;if(e[h*2+1]=u,h>r)continue;if(t.bl_count[u]++,f=0,h>=l)f=o[h-l];if(_=e[h*2],t.opt_len+=_*(u+f),s)t.static_len+=_*(n[h*2+1]+f)}if(y===0)return;do{u=c-1;while(t.bl_count[u]===0)u--;t.bl_count[u]--,t.bl_count[u+1]+=2,t.bl_count[c]--,y-=2}while(y>0);for(u=c;u!==0;u--){h=t.bl_count[u];while(h!==0){if(d=t.heap[--a],d>r)continue;if(e[d*2+1]!==u)t.opt_len+=(u-e[d*2+1])*e[d*2],e[d*2+1]=u;h--}}},Zr=(t,i,e)=>{let r=Array(Ht+1),n=0,s,o;for(s=1;s<=Ht;s++)n=n+e[s-1]<<1,r[s]=n;for(o=0;o<=i;o++){let l=t[o*2+1];if(l===0)continue;t[o*2]=Fr(r[l]++,l)}},ma=()=>{let t,i,e,r,n,s=Array(Ht+1);e=0;for(r=0;r<rn-1;r++){on[r]=e;for(t=0;t<1<<Gi[r];t++)Ne[e++]=r}Ne[e-1]=r,n=0;for(r=0;r<16;r++){Qe[r]=n;for(t=0;t<1<<Je[r];t++)Te[n++]=r}n>>=7;for(;r<ae;r++){Qe[r]=n<<7;for(t=0;t<1<<Je[r]-7;t++)Te[256+n++]=r}for(i=0;i<=Ht;i++)s[i]=0;t=0;while(t<=143)kt[t*2+1]=8,t++,s[8]++;while(t<=255)kt[t*2+1]=9,t++,s[9]++;while(t<=279)kt[t*2+1]=7,t++,s[7]++;while(t<=287)kt[t*2+1]=8,t++,s[8]++;Zr(kt,Oe+1,s);for(t=0;t<ae;t++)Ee[t*2+1]=5,Ee[t*2]=Fr(t,5);Mr=new Ii(kt,Gi,Ie+1,Oe,Ht),Dr=new Ii(Ee,Je,0,ae,Ht),Br=new Ii([],da,0,sn,ua)},Hr=(t)=>{let i;for(i=0;i<Oe;i++)t.dyn_ltree[i*2]=0;for(i=0;i<ae;i++)t.dyn_dtree[i*2]=0;for(i=0;i<sn;i++)t.bl_tree[i*2]=0;t.dyn_ltree[an*2]=1,t.opt_len=t.static_len=0,t.sym_next=t.matches=0},Pr=(t)=>{if(t.bi_valid>8)Re(t,t.bi_buf);else if(t.bi_valid>0)t.pending_buf[t.pending++]=t.bi_buf;t.bi_buf=0,t.bi_valid=0},Wn=(t,i,e,r)=>{let n=i*2,s=e*2;return t[n]<t[s]||t[n]===t[s]&&r[i]<=r[e]},Mi=(t,i,e)=>{let r=t.heap[e],n=e<<1;while(n<=t.heap_len){if(n<t.heap_len&&Wn(i,t.heap[n+1],t.heap[n],t.depth))n++;if(Wn(i,r,t.heap[n],t.depth))break;t.heap[e]=t.heap[n],e=n,n<<=1}t.heap[e]=r},Kn=(t,i,e)=>{let r,n,s=0,o,l;if(t.sym_next!==0)do if(r=t.pending_buf[t.sym_buf+s++]&255,r+=(t.pending_buf[t.sym_buf+s++]&255)<<8,n=t.pending_buf[t.sym_buf+s++],r===0)ut(t,n,i);else{if(o=Ne[n],ut(t,o+Ie+1,i),l=Gi[o],l!==0)n-=on[o],W(t,n,l);if(r--,o=jr(r),ut(t,o,e),l=Je[o],l!==0)r-=Qe[o],W(t,r,l)}while(s<t.sym_next);ut(t,an,i)},Vi=(t,i)=>{let e=i.dyn_tree,r=i.stat_desc.static_tree,n=i.stat_desc.has_stree,s=i.stat_desc.elems,o,l,c=-1,a;t.heap_len=0,t.heap_max=Lr;for(o=0;o<s;o++)if(e[o*2]!==0)t.heap[++t.heap_len]=c=o,t.depth[o]=0;else e[o*2+1]=0;while(t.heap_len<2)if(a=t.heap[++t.heap_len]=c<2?++c:0,e[a*2]=1,t.depth[a]=0,t.opt_len--,n)t.static_len-=r[a*2+1];i.max_code=c;for(o=t.heap_len>>1;o>=1;o--)Mi(t,e,o);a=s;do o=t.heap[1],t.heap[1]=t.heap[t.heap_len--],Mi(t,e,1),l=t.heap[1],t.heap[--t.heap_max]=o,t.heap[--t.heap_max]=l,e[a*2]=e[o*2]+e[l*2],t.depth[a]=(t.depth[o]>=t.depth[l]?t.depth[o]:t.depth[l])+1,e[o*2+1]=e[l*2+1]=a,t.heap[1]=a++,Mi(t,e,1);while(t.heap_len>=2);t.heap[--t.heap_max]=t.heap[1],ga(t,i),Zr(e,c,t.bl_count)},Xn=(t,i,e)=>{let r,n=-1,s,o=i[1],l=0,c=7,a=4;if(o===0)c=138,a=3;i[(e+1)*2+1]=65535;for(r=0;r<=e;r++){if(s=o,o=i[(r+1)*2+1],++l<c&&s===o)continue;else if(l<a)t.bl_tree[s*2]+=l;else if(s!==0){if(s!==n)t.bl_tree[s*2]++;t.bl_tree[Ur*2]++}else if(l<=10)t.bl_tree[Cr*2]++;else t.bl_tree[Ir*2]++;if(l=0,n=s,o===0)c=138,a=3;else if(s===o)c=6,a=3;else c=7,a=4}},Gn=(t,i,e)=>{let r,n=-1,s,o=i[1],l=0,c=7,a=4;if(o===0)c=138,a=3;for(r=0;r<=e;r++){if(s=o,o=i[(r+1)*2+1],++l<c&&s===o)continue;else if(l<a)do ut(t,s,t.bl_tree);while(--l!==0);else if(s!==0){if(s!==n)ut(t,s,t.bl_tree),l--;ut(t,Ur,t.bl_tree),W(t,l-3,2)}else if(l<=10)ut(t,Cr,t.bl_tree),W(t,l-3,3);else ut(t,Ir,t.bl_tree),W(t,l-11,7);if(l=0,n=s,o===0)c=138,a=3;else if(s===o)c=6,a=3;else c=7,a=4}},wa=(t)=>{let i;Xn(t,t.dyn_ltree,t.l_desc.max_code),Xn(t,t.dyn_dtree,t.d_desc.max_code),Vi(t,t.bl_desc);for(i=sn-1;i>=3;i--)if(t.bl_tree[zr[i]*2+1]!==0)break;return t.opt_len+=3*(i+1)+5+5+4,i},ba=(t,i,e,r)=>{let n;W(t,i-257,5),W(t,e-1,5),W(t,r-4,4);for(n=0;n<r;n++)W(t,t.bl_tree[zr[n]*2+1],3);Gn(t,t.dyn_ltree,i-1),Gn(t,t.dyn_dtree,e-1)},ya=(t)=>{let i=4093624447,e;for(e=0;e<=31;e++,i>>>=1)if(i&1&&t.dyn_ltree[e*2]!==0)return 0;if(t.dyn_ltree[18]!==0||t.dyn_ltree[20]!==0||t.dyn_ltree[26]!==0)return 1;for(e=32;e<Ie;e++)if(t.dyn_ltree[e*2]!==0)return 1;return 0},Vn=!1,xa=(t)=>{if(!Vn)ma(),Vn=!0;t.l_desc=new zi(t.dyn_ltree,Mr),t.d_desc=new zi(t.dyn_dtree,Dr),t.bl_desc=new zi(t.bl_tree,Br),t.bi_buf=0,t.bi_valid=0,Hr(t)},Wr=(t,i,e,r)=>{if(W(t,(la<<1)+(r?1:0),3),Pr(t),Re(t,e),Re(t,~e),e)t.pending_buf.set(t.window.subarray(i,i+e),t.pending);t.pending+=e},ka=(t)=>{W(t,Rr<<1,3),ut(t,an,kt),pa(t)},va=(t,i,e,r)=>{let n,s,o=0;if(t.level>0){if(t.strm.data_type===2)t.strm.data_type=ya(t);if(Vi(t,t.l_desc),Vi(t,t.d_desc),o=wa(t),n=t.opt_len+3+7>>>3,s=t.static_len+3+7>>>3,s<=n)n=s}else n=s=e+5;if(e+4<=n&&i!==-1)Wr(t,i,e,r);else if(t.strategy===4||s===n)W(t,(Rr<<1)+(r?1:0),3),Kn(t,kt,Ee);else W(t,(ha<<1)+(r?1:0),3),ba(t,t.l_desc.max_code+1,t.d_desc.max_code+1,o+1),Kn(t,t.dyn_ltree,t.dyn_dtree);if(Hr(t),r)Pr(t)},Aa=(t,i,e)=>{if(t.pending_buf[t.sym_buf+t.sym_next++]=i,t.pending_buf[t.sym_buf+t.sym_next++]=i>>8,t.pending_buf[t.sym_buf+t.sym_next++]=e,i===0)t.dyn_ltree[e*2]++;else t.matches++,i--,t.dyn_ltree[(Ne[e]+Ie+1)*2]++,t.dyn_dtree[jr(i)*2]++;return t.sym_next===t.sym_end},Ea=xa,Sa=Wr,$a=va,Oa=Aa,Ta=ka,Na={_tr_init:Ea,_tr_stored_block:Sa,_tr_flush_block:$a,_tr_tally:Oa,_tr_align:Ta},Ra=(t,i,e,r)=>{let n=t&65535|0,s=t>>>16&65535|0,o=0;while(e!==0){o=e>2000?2000:e,e-=o;do n=n+i[r++]|0,s=s+n|0;while(--o);n%=65521,s%=65521}return n|s<<16|0},Le=Ra,La=()=>{let t,i=[];for(var e=0;e<256;e++){t=e;for(var r=0;r<8;r++)t=t&1?3988292384^t>>>1:t>>>1;i[e]=t}return i},Ua=new Uint32Array(La()),Ca=(t,i,e,r)=>{let n=Ua,s=r+e;t^=-1;for(let o=r;o<s;o++)t=t>>>8^n[(t^i[o])&255];return t^-1},M=Ca,Kt={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"},fe={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_MEM_ERROR:-4,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8},{_tr_init:Ia,_tr_stored_block:Yi,_tr_flush_block:za,_tr_tally:Et,_tr_align:Ma}=Na,{Z_NO_FLUSH:St,Z_PARTIAL_FLUSH:Da,Z_FULL_FLUSH:Ba,Z_FINISH:et,Z_BLOCK:Yn,Z_OK:F,Z_STREAM_END:qn,Z_STREAM_ERROR:dt,Z_DATA_ERROR:ja,Z_BUF_ERROR:Di,Z_DEFAULT_COMPRESSION:Fa,Z_FILTERED:Za,Z_HUFFMAN_ONLY:Xe,Z_RLE:Ha,Z_FIXED:Pa,Z_DEFAULT_STRATEGY:Wa,Z_UNKNOWN:Ka,Z_DEFLATED:ii}=fe,Xa=9,Ga=15,Va=8,Ya=29,qa=256,qi=qa+1+Ya,Ja=30,Qa=19,to=2*qi+1,eo=15,N=3,At=258,_t=At+N+1,io=32,le=42,ln=57,Ji=69,Qi=73,tn=91,en=103,Pt=113,ve=666,H=1,ue=2,Xt=3,de=4,no=3,Wt=(t,i)=>(t.msg=Kt[i],i),Jn=(t)=>t*2-(t>4?9:0),vt=(t)=>{let i=t.length;while(--i>=0)t[i]=0},ro=(t)=>{let i,e,r,n=t.w_size;i=t.hash_size,r=i;do e=t.head[--r],t.head[r]=e>=n?e-n:0;while(--i);i=n,r=i;do e=t.prev[--r],t.prev[r]=e>=n?e-n:0;while(--i)},hn=(t,i,e)=>(i<<t.hash_shift^e)&t.hash_mask,Gt=(t,i)=>{let e;if(t.legacy_hash)e=t.ins_h=hn(t,t.ins_h,t.window[i+N-1]);else{let n=t.window,s=n[i]|n[i+1]<<8|n[i+2]<<16|n[i+3]<<24;e=t.ins_h=Math.imul(s,66521)+66521>>>16&t.hash_mask}let r=t.prev[i&t.w_mask]=t.head[e];return t.head[e]=i,r},Y=(t)=>{let i=t.state,e=i.pending;if(e>t.avail_out)e=t.avail_out;if(e===0)return;if(t.output.set(i.pending_buf.subarray(i.pending_out,i.pending_out+e),t.next_out),t.next_out+=e,i.pending_out+=e,t.total_out+=e,t.avail_out-=e,i.pending-=e,i.pending===0)i.pending_out=0},q=(t,i)=>{za(t,t.block_start>=0?t.block_start:-1,t.strstart-t.block_start,i),t.block_start=t.strstart,Y(t.strm)},R=(t,i)=>{t.pending_buf[t.pending++]=i},ke=(t,i)=>{t.pending_buf[t.pending++]=i>>>8&255,t.pending_buf[t.pending++]=i&255},nn=(t,i,e,r)=>{let n=t.avail_in;if(n>r)n=r;if(n===0)return 0;if(t.avail_in-=n,i.set(t.input.subarray(t.next_in,t.next_in+n),e),t.state.wrap===1)t.adler=Le(t.adler,i,n,e);else if(t.state.wrap===2)t.adler=M(t.adler,i,n,e);return t.next_in+=n,t.total_in+=n,n},Kr=(t,i)=>{let{max_chain_length:e,strstart:r}=t,n,s,{prev_length:o,nice_match:l}=t,c=t.strstart>t.w_size-_t?t.strstart-(t.w_size-_t):0,{window:a,w_mask:h,prev:d}=t,u=t.strstart+At,f=a[r+o-1],_=a[r+o];if(t.prev_length>=t.good_match)e>>=2;if(l>t.lookahead)l=t.lookahead;do{if(n=i,a[n+o]!==_||a[n+o-1]!==f||a[n]!==a[r]||a[++n]!==a[r+1])continue;r+=2,n++;do;while(a[++r]===a[++n]&&a[++r]===a[++n]&&a[++r]===a[++n]&&a[++r]===a[++n]&&a[++r]===a[++n]&&a[++r]===a[++n]&&a[++r]===a[++n]&&a[++r]===a[++n]&&r<u);if(s=At-(u-r),r=u-At,s>o){if(t.match_start=i,o=s,s>=l)break;f=a[r+o-1],_=a[r+o]}}while((i=d[i&h])>c&&--e!==0);if(o<=t.lookahead)return o;return t.lookahead},he=(t)=>{let i=t.w_size,e,r,n;do{if(r=t.window_size-t.lookahead-t.strstart,t.strstart>=i+(i-_t)){if(t.window.set(t.window.subarray(i,i+i-r),0),t.match_start-=i,t.strstart-=i,t.block_start-=i,t.insert>t.strstart)t.insert=t.strstart;ro(t),r+=i}if(t.strm.avail_in===0)break;if(e=nn(t.strm,t.window,t.strstart+t.lookahead,r),t.lookahead+=e,!t.legacy_hash){if(t.lookahead+t.insert>N){n=t.strstart-t.insert;while(t.insert)if(Gt(t,n),n++,t.insert--,t.lookahead+t.insert<=N)break}}else if(t.lookahead+t.insert>=N){n=t.strstart-t.insert,t.ins_h=t.window[n],t.ins_h=hn(t,t.ins_h,t.window[n+1]);while(t.insert)if(Gt(t,n),n++,t.insert--,t.lookahead+t.insert<N)break}}while(t.lookahead<_t&&t.strm.avail_in!==0)},Xr=(t,i)=>{let e=t.pending_buf_size-5>t.w_size?t.w_size:t.pending_buf_size-5,r,n,s,o=0,l=t.strm.avail_in;do{if(r=65535,s=t.bi_valid+42>>3,t.strm.avail_out<s)break;if(s=t.strm.avail_out-s,n=t.strstart-t.block_start,r>n+t.strm.avail_in)r=n+t.strm.avail_in;if(r>s)r=s;if(r<e&&(r===0&&i!==et||i===St||r!==n+t.strm.avail_in))break;if(o=i===et&&r===n+t.strm.avail_in?1:0,Yi(t,0,0,o),t.pending_buf[t.pending-4]=r,t.pending_buf[t.pending-3]=r>>8,t.pending_buf[t.pending-2]=~r,t.pending_buf[t.pending-1]=~r>>8,Y(t.strm),n){if(n>r)n=r;t.strm.output.set(t.window.subarray(t.block_start,t.block_start+n),t.strm.next_out),t.strm.next_out+=n,t.strm.avail_out-=n,t.strm.total_out+=n,t.block_start+=n,r-=n}if(r)nn(t.strm,t.strm.output,t.strm.next_out,r),t.strm.next_out+=r,t.strm.avail_out-=r,t.strm.total_out+=r}while(o===0);if(l-=t.strm.avail_in,l){if(l>=t.w_size)t.matches=2,t.window.set(t.strm.input.subarray(t.strm.next_in-t.w_size,t.strm.next_in),0),t.strstart=t.w_size,t.insert=t.strstart;else{if(t.window_size-t.strstart<=l){if(t.strstart-=t.w_size,t.window.set(t.window.subarray(t.w_size,t.w_size+t.strstart),0),t.matches<2)t.matches++;if(t.insert>t.strstart)t.insert=t.strstart}t.window.set(t.strm.input.subarray(t.strm.next_in-l,t.strm.next_in),t.strstart),t.strstart+=l,t.insert+=l>t.w_size-t.insert?t.w_size-t.insert:l}t.block_start=t.strstart}if(t.high_water<t.strstart)t.high_water=t.strstart;if(o)return de;if(i!==St&&i!==et&&t.strm.avail_in===0&&t.strstart===t.block_start)return ue;if(s=t.window_size-t.strstart,t.strm.avail_in>s&&t.block_start>=t.w_size){if(t.block_start-=t.w_size,t.strstart-=t.w_size,t.window.set(t.window.subarray(t.w_size,t.w_size+t.strstart),0),t.matches<2)t.matches++;if(s+=t.w_size,t.insert>t.strstart)t.insert=t.strstart}if(s>t.strm.avail_in)s=t.strm.avail_in;if(s)nn(t.strm,t.window,t.strstart,s),t.strstart+=s,t.insert+=s>t.w_size-t.insert?t.w_size-t.insert:s;if(t.high_water<t.strstart)t.high_water=t.strstart;if(s=t.bi_valid+42>>3,s=t.pending_buf_size-s>65535?65535:t.pending_buf_size-s,e=s>t.w_size?t.w_size:s,n=t.strstart-t.block_start,n>=e||(n||i===et)&&i!==St&&t.strm.avail_in===0&&n<=s)r=n>s?s:n,o=i===et&&t.strm.avail_in===0&&r===n?1:0,Yi(t,t.block_start,r,o),t.block_start+=r,Y(t.strm);return o?Xt:H},Bi=(t,i)=>{let e,r;for(;;){if(t.lookahead<_t){if(he(t),t.lookahead<_t&&i===St)return H;if(t.lookahead===0)break}if(e=0,t.lookahead>=N)e=Gt(t,t.strstart);if(e!==0&&t.strstart-e<=t.w_size-_t)t.match_length=Kr(t,e);if(t.match_length>=N){if(r=Et(t,t.strstart-t.match_start,t.match_length-N),t.lookahead-=t.match_length,t.match_length<=t.max_lazy_match&&t.lookahead>=N){t.match_length--;do t.strstart++,e=Gt(t,t.strstart);while(--t.match_length!==0);t.strstart++}else if(t.strstart+=t.match_length,t.match_length=0,t.legacy_hash)t.ins_h=t.window[t.strstart],t.ins_h=hn(t,t.ins_h,t.window[t.strstart+1])}else r=Et(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++;if(r){if(q(t,!1),t.strm.avail_out===0)return H}}if(t.insert=t.strstart<N-1?t.strstart:N-1,i===et){if(q(t,!0),t.strm.avail_out===0)return Xt;return de}if(t.sym_next){if(q(t,!1),t.strm.avail_out===0)return H}return ue},re=(t,i)=>{let e,r,n;for(;;){if(t.lookahead<_t){if(he(t),t.lookahead<_t&&i===St)return H;if(t.lookahead===0)break}if(e=0,t.lookahead>=N)e=Gt(t,t.strstart);if(t.prev_length=t.match_length,t.prev_match=t.match_start,t.match_length=N-1,e!==0&&t.prev_length<t.max_lazy_match&&t.strstart-e<=t.w_size-_t){if(t.match_length=Kr(t,e),t.match_length<=5&&(t.strategy===Za||t.match_length===N&&t.strstart-t.match_start>4096))t.match_length=N-1}if(t.prev_length>=N&&t.match_length<=t.prev_length){n=t.strstart+t.lookahead-N,r=Et(t,t.strstart-1-t.prev_match,t.prev_length-N),t.lookahead-=t.prev_length-1,t.prev_length-=2;do if(++t.strstart<=n)e=Gt(t,t.strstart);while(--t.prev_length!==0);if(t.match_available=0,t.match_length=N-1,t.strstart++,r){if(q(t,!1),t.strm.avail_out===0)return H}}else if(t.match_available){if(r=Et(t,0,t.window[t.strstart-1]),r)q(t,!1);if(t.strstart++,t.lookahead--,t.strm.avail_out===0)return H}else t.match_available=1,t.strstart++,t.lookahead--}if(t.match_available)r=Et(t,0,t.window[t.strstart-1]),t.match_available=0;if(t.insert=t.strstart<N-1?t.strstart:N-1,i===et){if(q(t,!0),t.strm.avail_out===0)return Xt;return de}if(t.sym_next){if(q(t,!1),t.strm.avail_out===0)return H}return ue},so=(t,i)=>{let e,r,n,s,o=t.window;for(;;){if(t.lookahead<=At){if(he(t),t.lookahead<=At&&i===St)return H;if(t.lookahead===0)break}if(t.match_length=0,t.lookahead>=N&&t.strstart>0){if(n=t.strstart-1,r=o[n],r===o[++n]&&r===o[++n]&&r===o[++n]){s=t.strstart+At;do;while(r===o[++n]&&r===o[++n]&&r===o[++n]&&r===o[++n]&&r===o[++n]&&r===o[++n]&&r===o[++n]&&r===o[++n]&&n<s);if(t.match_length=At-(s-n),t.match_length>t.lookahead)t.match_length=t.lookahead}}if(t.match_length>=N)e=Et(t,1,t.match_length-N),t.lookahead-=t.match_length,t.strstart+=t.match_length,t.match_length=0;else e=Et(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++;if(e){if(q(t,!1),t.strm.avail_out===0)return H}}if(t.insert=0,i===et){if(q(t,!0),t.strm.avail_out===0)return Xt;return de}if(t.sym_next){if(q(t,!1),t.strm.avail_out===0)return H}return ue},ao=(t,i)=>{let e;for(;;){if(t.lookahead===0){if(he(t),t.lookahead===0){if(i===St)return H;break}}if(t.match_length=0,e=Et(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++,e){if(q(t,!1),t.strm.avail_out===0)return H}}if(t.insert=0,i===et){if(q(t,!0),t.strm.avail_out===0)return Xt;return de}if(t.sym_next){if(q(t,!1),t.strm.avail_out===0)return H}return ue};function ct(t,i,e,r,n){this.good_length=t,this.max_lazy=i,this.nice_length=e,this.max_chain=r,this.func=n}var Ae=[new ct(0,0,0,0,Xr),new ct(4,4,8,4,Bi),new ct(4,5,16,8,Bi),new ct(4,6,32,32,Bi),new ct(4,4,16,16,re),new ct(8,16,32,32,re),new ct(8,16,128,128,re),new ct(8,32,128,256,re),new ct(32,128,258,1024,re),new ct(32,258,258,4096,re)],oo=(t)=>{t.window_size=2*t.w_size,vt(t.head),t.max_lazy_match=Ae[t.level].max_lazy,t.good_match=Ae[t.level].good_length,t.nice_match=Ae[t.level].nice_length,t.max_chain_length=Ae[t.level].max_chain,t.strstart=0,t.block_start=0,t.lookahead=0,t.insert=0,t.match_length=t.prev_length=N-1,t.match_available=0,t.ins_h=0};function lo(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=ii,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.legacy_hash=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new Uint16Array(to*2),this.dyn_dtree=new Uint16Array((2*Ja+1)*2),this.bl_tree=new Uint16Array((2*Qa+1)*2),vt(this.dyn_ltree),vt(this.dyn_dtree),vt(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new Uint16Array(eo+1),this.heap=new Uint16Array(2*qi+1),vt(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new Uint16Array(2*qi+1),vt(this.depth),this.sym_buf=0,this.lit_bufsize=0,this.sym_next=0,this.sym_end=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}var ze=(t)=>{if(!t)return 1;let i=t.state;if(!i||i.strm!==t||i.status!==le&&i.status!==ln&&i.status!==Ji&&i.status!==Qi&&i.status!==tn&&i.status!==en&&i.status!==Pt&&i.status!==ve)return 1;return 0},Gr=(t)=>{if(ze(t))return Wt(t,dt);t.total_in=t.total_out=0,t.data_type=Ka;let i=t.state;if(i.pending=0,i.pending_out=0,i.wrap<0)i.wrap=-i.wrap;return i.status=i.wrap===2?ln:i.wrap?le:Pt,t.adler=i.wrap===2?0:1,i.last_flush=-2,Ia(i),F},Vr=(t)=>{let i=Gr(t);if(i===F)oo(t.state);return i},ho=(t,i)=>{if(ze(t)||t.state.wrap!==2)return dt;return t.state.gzhead=i,F},Yr=(t,i,e,r,n,s,o)=>{if(!t)return dt;let l=1;if(i===Fa)i=6;if(r<0)l=0,r=-r;else if(r>15)l=2,r-=16;if(n<1||n>Xa||e!==ii||r<8||r>15||i<0||i>9||s<0||s>Pa||r===8&&l!==1)return Wt(t,dt);if(r===8)r=9;let c=new lo;if(t.state=c,c.strm=t,c.status=le,c.wrap=l,c.gzhead=null,c.w_bits=r,c.w_size=1<<c.w_bits,c.w_mask=c.w_size-1,c.legacy_hash=o?1:0,c.hash_bits=n+7,!c.legacy_hash&&c.hash_bits<15)c.hash_bits=15;return c.hash_size=1<<c.hash_bits,c.hash_mask=c.hash_size-1,c.hash_shift=~~((c.hash_bits+N-1)/N),c.window=new Uint8Array(c.w_size*2),c.head=new Uint16Array(c.hash_size),c.prev=new Uint16Array(c.w_size),c.lit_bufsize=1<<n+6,c.pending_buf_size=c.lit_bufsize*4,c.pending_buf=new Uint8Array(c.pending_buf_size),c.sym_buf=c.lit_bufsize,c.sym_end=(c.lit_bufsize-1)*3,c.level=i,c.strategy=s,c.method=e,Vr(t)},co=(t,i)=>Yr(t,i,ii,Ga,Va,Wa),fo=(t,i)=>{if(ze(t)||i>Yn||i<0)return t?Wt(t,dt):dt;let e=t.state;if(!t.output||t.avail_in!==0&&!t.input||e.status===ve&&i!==et)return Wt(t,t.avail_out===0?Di:dt);let r=e.last_flush;if(e.last_flush=i,e.pending!==0){if(Y(t),t.avail_out===0)return e.last_flush=-1,F}else if(t.avail_in===0&&Jn(i)<=Jn(r)&&i!==et)return Wt(t,Di);if(e.status===ve&&t.avail_in!==0)return Wt(t,Di);if(e.status===le&&e.wrap===0)e.status=Pt;if(e.status===le){let n=ii+(e.w_bits-8<<4)<<8,s=-1;if(e.strategy>=Xe||e.level<2)s=0;else if(e.level<6)s=1;else if(e.level===6)s=2;else s=3;if(n|=s<<6,e.strstart!==0)n|=io;if(n+=31-n%31,ke(e,n),e.strstart!==0)ke(e,t.adler>>>16),ke(e,t.adler&65535);if(t.adler=1,e.status=Pt,Y(t),e.pending!==0)return e.last_flush=-1,F}if(e.status===ln)if(t.adler=0,R(e,31),R(e,139),R(e,8),!e.gzhead){if(R(e,0),R(e,0),R(e,0),R(e,0),R(e,0),R(e,e.level===9?2:e.strategy>=Xe||e.level<2?4:0),R(e,no),e.status=Pt,Y(t),e.pending!==0)return e.last_flush=-1,F}else{if(R(e,(e.gzhead.text?1:0)+(e.gzhead.hcrc?2:0)+(!e.gzhead.extra?0:4)+(!e.gzhead.name?0:8)+(!e.gzhead.comment?0:16)),R(e,e.gzhead.time&255),R(e,e.gzhead.time>>8&255),R(e,e.gzhead.time>>16&255),R(e,e.gzhead.time>>24&255),R(e,e.level===9?2:e.strategy>=Xe||e.level<2?4:0),R(e,e.gzhead.os&255),e.gzhead.extra&&e.gzhead.extra.length)R(e,e.gzhead.extra.length&255),R(e,e.gzhead.extra.length>>8&255);if(e.gzhead.hcrc)t.adler=M(t.adler,e.pending_buf,e.pending,0);e.gzindex=0,e.status=Ji}if(e.status===Ji){if(e.gzhead.extra){let n=e.pending,s=(e.gzhead.extra.length&65535)-e.gzindex;while(e.pending+s>e.pending_buf_size){let l=e.pending_buf_size-e.pending;if(e.pending_buf.set(e.gzhead.extra.subarray(e.gzindex,e.gzindex+l),e.pending),e.pending=e.pending_buf_size,e.gzhead.hcrc&&e.pending>n)t.adler=M(t.adler,e.pending_buf,e.pending-n,n);if(e.gzindex+=l,Y(t),e.pending!==0)return e.last_flush=-1,F;n=0,s-=l}let o=new Uint8Array(e.gzhead.extra);if(e.pending_buf.set(o.subarray(e.gzindex,e.gzindex+s),e.pending),e.pending+=s,e.gzhead.hcrc&&e.pending>n)t.adler=M(t.adler,e.pending_buf,e.pending-n,n);e.gzindex=0}e.status=Qi}if(e.status===Qi){if(e.gzhead.name){let n=e.pending,s;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>n)t.adler=M(t.adler,e.pending_buf,e.pending-n,n);if(Y(t),e.pending!==0)return e.last_flush=-1,F;n=0}if(e.gzindex<e.gzhead.name.length)s=e.gzhead.name.charCodeAt(e.gzindex++)&255;else s=0;R(e,s)}while(s!==0);if(e.gzhead.hcrc&&e.pending>n)t.adler=M(t.adler,e.pending_buf,e.pending-n,n);e.gzindex=0}e.status=tn}if(e.status===tn){if(e.gzhead.comment){let n=e.pending,s;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>n)t.adler=M(t.adler,e.pending_buf,e.pending-n,n);if(Y(t),e.pending!==0)return e.last_flush=-1,F;n=0}if(e.gzindex<e.gzhead.comment.length)s=e.gzhead.comment.charCodeAt(e.gzindex++)&255;else s=0;R(e,s)}while(s!==0);if(e.gzhead.hcrc&&e.pending>n)t.adler=M(t.adler,e.pending_buf,e.pending-n,n)}e.status=en}if(e.status===en){if(e.gzhead.hcrc){if(e.pending+2>e.pending_buf_size){if(Y(t),e.pending!==0)return e.last_flush=-1,F}R(e,t.adler&255),R(e,t.adler>>8&255),t.adler=0}if(e.status=Pt,Y(t),e.pending!==0)return e.last_flush=-1,F}if(t.avail_in!==0||e.lookahead!==0||i!==St&&e.status!==ve){let n=e.level===0?Xr(e,i):e.strategy===Xe?ao(e,i):e.strategy===Ha?so(e,i):Ae[e.level].func(e,i);if(n===Xt||n===de)e.status=ve;if(n===H||n===Xt){if(t.avail_out===0)e.last_flush=-1;return F}if(n===ue){if(i===Da)Ma(e);else if(i!==Yn){if(Yi(e,0,0,!1),i===Ba){if(vt(e.head),e.lookahead===0)e.strstart=0,e.block_start=0,e.insert=0}}if(Y(t),t.avail_out===0)return e.last_flush=-1,F}}if(i!==et)return F;if(e.wrap<=0)return qn;if(e.wrap===2)R(e,t.adler&255),R(e,t.adler>>8&255),R(e,t.adler>>16&255),R(e,t.adler>>24&255),R(e,t.total_in&255),R(e,t.total_in>>8&255),R(e,t.total_in>>16&255),R(e,t.total_in>>24&255);else ke(e,t.adler>>>16),ke(e,t.adler&65535);if(Y(t),e.wrap>0)e.wrap=-e.wrap;return e.pending!==0?F:qn},uo=(t)=>{if(ze(t))return dt;let i=t.state.status;return t.state=null,i===Pt?Wt(t,ja):F},_o=(t,i)=>{let e=i.length;if(ze(t))return dt;let r=t.state,n=r.wrap;if(n===2||n===1&&r.status!==le||r.lookahead)return dt;if(n===1)t.adler=Le(t.adler,i,e,0);if(r.wrap=0,e>=r.w_size){if(n===0)vt(r.head),r.strstart=0,r.block_start=0,r.insert=0;let c=new Uint8Array(r.w_size);c.set(i.subarray(e-r.w_size,e),0),i=c,e=r.w_size}let{avail_in:s,next_in:o,input:l}=t;t.avail_in=e,t.next_in=0,t.input=i,he(r);while(r.lookahead>=N){let c=r.strstart,a=r.lookahead-(N-1);do Gt(r,c),c++;while(--a);r.strstart=c,r.lookahead=N-1,he(r)}return r.strstart+=r.lookahead,r.block_start=r.strstart,r.insert=r.lookahead,r.lookahead=0,r.match_length=r.prev_length=N-1,r.match_available=0,t.next_in=o,t.input=l,t.avail_in=s,r.wrap=n,F},po=co,go=Yr,mo=Vr,wo=Gr,bo=ho,yo=fo,xo=uo,ko=_o,vo="pako deflate (from Nodeca project)",Se={deflateInit:po,deflateInit2:go,deflateReset:mo,deflateResetKeep:wo,deflateSetHeader:bo,deflate:yo,deflateEnd:xo,deflateSetDictionary:ko,deflateInfo:vo},Ao=(t,i)=>Object.prototype.hasOwnProperty.call(t,i),Eo=function(t){let i=Array.prototype.slice.call(arguments,1);while(i.length){let e=i.shift();if(!e)continue;if(typeof e!=="object")throw TypeError(e+"must be non-object");for(let r in e)if(Ao(e,r))t[r]=e[r]}return t},So=(t)=>{let i=0;for(let r=0,n=t.length;r<n;r++)i+=t[r].length;let e=new Uint8Array(i);for(let r=0,n=0,s=t.length;r<s;r++){let o=t[r];e.set(o,n),n+=o.length}return e},ni={assign:Eo,flattenChunks:So},qr=!0;try{String.fromCharCode.apply(null,new Uint8Array(1))}catch(t){qr=!1}var Ue=new Uint8Array(256);for(let t=0;t<256;t++)Ue[t]=t>=252?6:t>=248?5:t>=240?4:t>=224?3:t>=192?2:1;Ue[254]=Ue[255]=1;var $o=(t)=>{if(typeof TextEncoder==="function"&&TextEncoder.prototype.encode)return new TextEncoder().encode(t);let i,e,r,n,s,o=t.length,l=0;for(n=0;n<o;n++){if(e=t.charCodeAt(n),(e&64512)===55296&&n+1<o){if(r=t.charCodeAt(n+1),(r&64512)===56320)e=65536+(e-55296<<10)+(r-56320),n++}l+=e<128?1:e<2048?2:e<65536?3:4}i=new Uint8Array(l);for(s=0,n=0;s<l;n++){if(e=t.charCodeAt(n),(e&64512)===55296&&n+1<o){if(r=t.charCodeAt(n+1),(r&64512)===56320)e=65536+(e-55296<<10)+(r-56320),n++}if(e<128)i[s++]=e;else if(e<2048)i[s++]=192|e>>>6,i[s++]=128|e&63;else if(e<65536)i[s++]=224|e>>>12,i[s++]=128|e>>>6&63,i[s++]=128|e&63;else i[s++]=240|e>>>18,i[s++]=128|e>>>12&63,i[s++]=128|e>>>6&63,i[s++]=128|e&63}return i},Oo=(t,i)=>{if(i<65534){if(t.subarray&&qr)return String.fromCharCode.apply(null,t.length===i?t:t.subarray(0,i))}let e="";for(let r=0;r<i;r++)e+=String.fromCharCode(t[r]);return e},To=(t,i)=>{let e=i||t.length;if(typeof TextDecoder==="function"&&TextDecoder.prototype.decode)return new TextDecoder().decode(t.subarray(0,i));let r,n,s=Array(e*2);for(n=0,r=0;r<e;){let o=t[r++];if(o<128){s[n++]=o;continue}let l=Ue[o];if(l>4){s[n++]=65533,r+=l-1;continue}o&=l===2?31:l===3?15:7;while(l>1&&r<e)o=o<<6|t[r++]&63,l--;if(l>1){s[n++]=65533;continue}if(o<65536)s[n++]=o;else o-=65536,s[n++]=55296|o>>10&1023,s[n++]=56320|o&1023}return Oo(s,n)},No=(t,i)=>{if(i=i||t.length,i>t.length)i=t.length;let e=i-1;while(e>=0&&(t[e]&192)===128)e--;if(e<0)return i;if(e===0)return i;return e+Ue[t[e]]>i?e:i},Ce={string2buf:$o,buf2string:To,utf8border:No};function Ro(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}var Jr=Ro,Qr=Object.prototype.toString,{Z_NO_FLUSH:Lo,Z_SYNC_FLUSH:Uo,Z_FULL_FLUSH:Co,Z_FINISH:Io,Z_OK:ti,Z_STREAM_END:zo,Z_DEFAULT_COMPRESSION:Mo,Z_DEFAULT_STRATEGY:Do,Z_DEFLATED:Bo}=fe,jo={level:Mo,method:Bo,chunkSize:16384,windowBits:15,memLevel:8,strategy:Do,legacyHash:!0};function Me(t){this.options=ni.assign({},jo,t||{});let i=this.options;if(i.raw&&i.windowBits>0)i.windowBits=-i.windowBits;else if(i.gzip&&i.windowBits>0&&i.windowBits<16)i.windowBits+=16;this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new Jr,this.strm.avail_out=0;let e=Se.deflateInit2(this.strm,i.level,i.method,i.windowBits,i.memLevel,i.strategy,i.legacyHash);if(e!==ti)throw Error(Kt[e]);if(i.header)Se.deflateSetHeader(this.strm,i.header);if(i.dictionary){let r;if(typeof i.dictionary==="string")r=Ce.string2buf(i.dictionary);else if(Qr.call(i.dictionary)==="[object ArrayBuffer]")r=new Uint8Array(i.dictionary);else r=i.dictionary;if(e=Se.deflateSetDictionary(this.strm,r),e!==ti)throw Error(Kt[e]);this._dict_set=!0}}Me.prototype.push=function(t,i){let e=this.strm,r=this.options.chunkSize,n,s;if(this.ended)return!1;if(i===~~i)s=i;else s=i===!0?Io:Lo;if(typeof t==="string")e.input=Ce.string2buf(t);else if(Qr.call(t)==="[object ArrayBuffer]")e.input=new Uint8Array(t);else e.input=t;e.next_in=0,e.avail_in=e.input.length;for(;;){if(e.avail_out===0)e.output=new Uint8Array(r),e.next_out=0,e.avail_out=r;if((s===Uo||s===Co)&&e.avail_out<=6){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(n=Se.deflate(e,s),n===zo){if(e.next_out>0)this.onData(e.output.subarray(0,e.next_out));return n=Se.deflateEnd(this.strm),this.onEnd(n),this.ended=!0,n===ti}if(e.avail_out===0){this.onData(e.output);continue}if(s>0&&e.next_out>0){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(e.avail_in===0)break}return!0};Me.prototype.onData=function(t){this.chunks.push(t)};Me.prototype.onEnd=function(t){if(t===ti)this.result=ni.flattenChunks(this.chunks);this.chunks=[],this.err=t,this.msg=this.strm.msg};function cn(t,i){let e=new Me(i);if(e.push(t,!0),e.err)throw e.msg||Kt[e.err];return e.result}function Fo(t,i){return i=i||{},i.raw=!0,cn(t,i)}function Zo(t,i){return i=i||{},i.gzip=!0,cn(t,i)}var Ho=Me,Po=cn,Wo=Fo,Ko=Zo,Xo=fe,Go={Deflate:Ho,deflate:Po,deflateRaw:Wo,gzip:Ko,constants:Xo},Ge=16209,Vo=16191,Yo=function(i,e){let r,n,s,o,l,c,a,h,d,u,f,_,y,m,g,k,w,p,x,O,b,T,E,v,A=i.state;r=i.next_in,E=i.input,n=r+(i.avail_in-5),s=i.next_out,v=i.output,o=s-(e-i.avail_out),l=s+(i.avail_out-257),c=A.dmax,a=A.wsize,h=A.whave,d=A.wnext,u=A.window,f=A.hold,_=A.bits,y=A.lencode,m=A.distcode,g=(1<<A.lenbits)-1,k=(1<<A.distbits)-1;t:do{if(_<15)f+=E[r++]<<_,_+=8,f+=E[r++]<<_,_+=8;w=y[f&g];e:for(;;){if(p=w>>>24,f>>>=p,_-=p,p=w>>>16&255,p===0)v[s++]=w&65535;else if(p&16){if(x=w&65535,p&=15,p){if(_<p)f+=E[r++]<<_,_+=8;x+=f&(1<<p)-1,f>>>=p,_-=p}if(_<15)f+=E[r++]<<_,_+=8,f+=E[r++]<<_,_+=8;w=m[f&k];i:for(;;){if(p=w>>>24,f>>>=p,_-=p,p=w>>>16&255,p&16){if(O=w&65535,p&=15,_<p){if(f+=E[r++]<<_,_+=8,_<p)f+=E[r++]<<_,_+=8}if(O+=f&(1<<p)-1,O>c){i.msg="invalid distance too far back",A.mode=Ge;break t}if(f>>>=p,_-=p,p=s-o,O>p){if(p=O-p,p>h){if(A.sane){i.msg="invalid distance too far back",A.mode=Ge;break t}}if(b=0,T=u,d===0){if(b+=a-p,p<x){x-=p;do v[s++]=u[b++];while(--p);b=s-O,T=v}}else if(d<p){if(b+=a+d-p,p-=d,p<x){x-=p;do v[s++]=u[b++];while(--p);if(b=0,d<x){p=d,x-=p;do v[s++]=u[b++];while(--p);b=s-O,T=v}}}else if(b+=d-p,p<x){x-=p;do v[s++]=u[b++];while(--p);b=s-O,T=v}while(x>2)v[s++]=T[b++],v[s++]=T[b++],v[s++]=T[b++],x-=3;if(x){if(v[s++]=T[b++],x>1)v[s++]=T[b++]}}else{b=s-O;do v[s++]=v[b++],v[s++]=v[b++],v[s++]=v[b++],x-=3;while(x>2);if(x){if(v[s++]=v[b++],x>1)v[s++]=v[b++]}}}else if((p&64)===0){w=m[(w&65535)+(f&(1<<p)-1)];continue i}else{i.msg="invalid distance code",A.mode=Ge;break t}break}}else if((p&64)===0){w=y[(w&65535)+(f&(1<<p)-1)];continue e}else if(p&32){A.mode=Vo;break t}else{i.msg="invalid literal/length code",A.mode=Ge;break t}break}}while(r<n&&s<l);x=_>>3,r-=x,_-=x<<3,f&=(1<<_)-1,i.next_in=r,i.next_out=s,i.avail_in=r<n?5+(n-r):5-(r-n),i.avail_out=s<l?257+(l-s):257-(s-l),A.hold=f,A.bits=_;return},se=15,Qn=852,tr=592,er=0,ji=1,ir=2,qo=new Uint16Array([3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0]),Jo=new Uint8Array([16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,199,75]),Qo=new Uint16Array([1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0]),tl=new Uint8Array([16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64]),el=(t,i,e,r,n,s,o,l)=>{let c=l.bits,a=0,h=0,d=0,u=0,f=0,_=0,y=0,m=0,g=0,k=0,w,p,x,O,b,T=null,E,v=new Uint16Array(se+1),A=new Uint16Array(se+1),P=null,ot,rt,gt;for(a=0;a<=se;a++)v[a]=0;for(h=0;h<r;h++)v[i[e+h]]++;f=c;for(u=se;u>=1;u--)if(v[u]!==0)break;if(f>u)f=u;if(u===0)return n[s++]=20971520,n[s++]=20971520,l.bits=1,0;for(d=1;d<u;d++)if(v[d]!==0)break;if(f<d)f=d;m=1;for(a=1;a<=se;a++)if(m<<=1,m-=v[a],m<0)return-1;if(m>0&&(t===er||u!==1))return-1;A[1]=0;for(a=1;a<se;a++)A[a+1]=A[a]+v[a];for(h=0;h<r;h++)if(i[e+h]!==0)o[A[i[e+h]]++]=h;if(t===er)T=P=o,E=20;else if(t===ji)T=qo,P=Jo,E=257;else T=Qo,P=tl,E=0;if(k=0,h=0,a=d,b=s,_=f,y=0,x=-1,g=1<<f,O=g-1,t===ji&&g>Qn||t===ir&&g>tr)return 1;for(;;){if(ot=a-y,o[h]+1<E)rt=0,gt=o[h];else if(o[h]>=E)rt=P[o[h]-E],gt=T[o[h]-E];else rt=96,gt=0;w=1<<a-y,p=1<<_,d=p;do p-=w,n[b+(k>>y)+p]=ot<<24|rt<<16|gt|0;while(p!==0);w=1<<a-1;while(k&w)w>>=1;if(w!==0)k&=w-1,k+=w;else k=0;if(h++,--v[a]===0){if(a===u)break;a=i[e+o[h]]}if(a>f&&(k&O)!==x){if(y===0)y=f;b+=d,_=a-y,m=1<<_;while(_+y<u){if(m-=v[_+y],m<=0)break;_++,m<<=1}if(g+=1<<_,t===ji&&g>Qn||t===ir&&g>tr)return 1;x=k&O,n[x]=f<<24|_<<16|b-s|0}}if(k!==0)n[b+k]=a-y<<24|4194304|0;return l.bits=f,0},$e=el,il=0,ts=1,es=2,{Z_FINISH:nr,Z_BLOCK:nl,Z_TREES:Ve,Z_OK:Vt,Z_STREAM_END:rl,Z_NEED_DICT:sl,Z_STREAM_ERROR:it,Z_DATA_ERROR:is,Z_MEM_ERROR:ns,Z_BUF_ERROR:al,Z_DEFLATED:rr}=fe,ri=16180,sr=16181,ar=16182,or=16183,lr=16184,hr=16185,cr=16186,fr=16187,ur=16188,dr=16189,ei=16190,xt=16191,Fi=16192,_r=16193,Zi=16194,pr=16195,gr=16196,mr=16197,wr=16198,Ye=16199,qe=16200,br=16201,yr=16202,xr=16203,kr=16204,vr=16205,Hi=16206,Ar=16207,Er=16208,I=16209,rs=16210,ss=16211,ol=852,ll=592,hl=15,cl=hl,Sr=(t)=>(t>>>24&255)+(t>>>8&65280)+((t&65280)<<8)+((t&255)<<24);function fl(){this.strm=null,this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new Uint16Array(320),this.work=new Uint16Array(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}var Yt=(t)=>{if(!t)return 1;let i=t.state;if(!i||i.strm!==t||i.mode<ri||i.mode>ss)return 1;return 0},as=(t)=>{if(Yt(t))return it;let i=t.state;if(t.total_in=t.total_out=i.total=0,t.msg="",i.wrap)t.adler=i.wrap&1;return i.mode=ri,i.last=0,i.havedict=0,i.flags=-1,i.dmax=32768,i.head=null,i.hold=0,i.bits=0,i.lencode=i.lendyn=new Int32Array(ol),i.distcode=i.distdyn=new Int32Array(ll),i.sane=1,i.back=-1,Vt},os=(t)=>{if(Yt(t))return it;let i=t.state;return i.wsize=0,i.whave=0,i.wnext=0,as(t)},ls=(t,i)=>{let e;if(Yt(t))return it;let r=t.state;if(i<0)e=0,i=-i;else if(e=(i>>4)+5,i<48)i&=15;if(i&&(i<8||i>15))return it;if(r.window!==null&&r.wbits!==i)r.window=null;return r.wrap=e,r.wbits=i,os(t)},hs=(t,i)=>{if(!t)return it;let e=new fl;t.state=e,e.strm=t,e.window=null,e.mode=ri;let r=ls(t,i);if(r!==Vt)t.state=null;return r},ul=(t)=>hs(t,cl),$r=!0,Pi,Wi,dl=(t)=>{if($r){Pi=new Int32Array(512),Wi=new Int32Array(32);let i=0;while(i<144)t.lens[i++]=8;while(i<256)t.lens[i++]=9;while(i<280)t.lens[i++]=7;while(i<288)t.lens[i++]=8;$e(ts,t.lens,0,288,Pi,0,t.work,{bits:9}),i=0;while(i<32)t.lens[i++]=5;$e(es,t.lens,0,32,Wi,0,t.work,{bits:5}),$r=!1}t.lencode=Pi,t.lenbits=9,t.distcode=Wi,t.distbits=5},cs=(t,i,e,r)=>{let n,s=t.state;if(s.window===null)s.window=new Uint8Array(1<<s.wbits);if(s.wsize===0)s.wsize=1<<s.wbits,s.wnext=0,s.whave=0;if(r>=s.wsize)s.window.set(i.subarray(e-s.wsize,e),0),s.wnext=0,s.whave=s.wsize;else{if(n=s.wsize-s.wnext,n>r)n=r;if(s.window.set(i.subarray(e-r,e-r+n),s.wnext),r-=n,r)s.window.set(i.subarray(e-r,e),0),s.wnext=r,s.whave=s.wsize;else{if(s.wnext+=n,s.wnext===s.wsize)s.wnext=0;if(s.whave<s.wsize)s.whave+=n}}return 0},_l=(t,i)=>{let e,r,n,s,o,l,c,a,h,d,u,f,_,y,m=0,g,k,w,p,x,O,b,T,E=new Uint8Array(4),v,A,P=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]);if(Yt(t)||!t.output||!t.input&&t.avail_in!==0)return it;if(e=t.state,e.mode===xt)e.mode=Fi;o=t.next_out,n=t.output,c=t.avail_out,s=t.next_in,r=t.input,l=t.avail_in,a=e.hold,h=e.bits,d=l,u=c,T=Vt;t:for(;;)switch(e.mode){case ri:if(e.wrap===0){e.mode=Fi;break}while(h<16){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}if(e.wrap&2&&a===35615){if(e.wbits===0)e.wbits=15;e.check=0,E[0]=a&255,E[1]=a>>>8&255,e.check=M(e.check,E,2,0),a=0,h=0,e.mode=sr;break}if(e.head)e.head.done=!1;if(!(e.wrap&1)||(((a&255)<<8)+(a>>8))%31){t.msg="incorrect header check",e.mode=I;break}if((a&15)!==rr){t.msg="unknown compression method",e.mode=I;break}if(a>>>=4,h-=4,b=(a&15)+8,e.wbits===0)e.wbits=b;if(b>15||b>e.wbits){t.msg="invalid window size",e.mode=I;break}e.dmax=1<<e.wbits,e.flags=0,t.adler=e.check=1,e.mode=a&512?dr:xt,a=0,h=0;break;case sr:while(h<16){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}if(e.flags=a,(e.flags&255)!==rr){t.msg="unknown compression method",e.mode=I;break}if(e.flags&57344){t.msg="unknown header flags set",e.mode=I;break}if(e.head)e.head.text=a>>8&1;if(e.flags&512&&e.wrap&4)E[0]=a&255,E[1]=a>>>8&255,e.check=M(e.check,E,2,0);a=0,h=0,e.mode=ar;case ar:while(h<32){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}if(e.head)e.head.time=a;if(e.flags&512&&e.wrap&4)E[0]=a&255,E[1]=a>>>8&255,E[2]=a>>>16&255,E[3]=a>>>24&255,e.check=M(e.check,E,4,0);a=0,h=0,e.mode=or;case or:while(h<16){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}if(e.head)e.head.xflags=a&255,e.head.os=a>>8;if(e.flags&512&&e.wrap&4)E[0]=a&255,E[1]=a>>>8&255,e.check=M(e.check,E,2,0);a=0,h=0,e.mode=lr;case lr:if(e.flags&1024){while(h<16){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}if(e.length=a,e.head)e.head.extra_len=a;if(e.flags&512&&e.wrap&4)E[0]=a&255,E[1]=a>>>8&255,e.check=M(e.check,E,2,0);a=0,h=0}else if(e.head)e.head.extra=null;e.mode=hr;case hr:if(e.flags&1024){if(f=e.length,f>l)f=l;if(f){if(e.head){if(b=e.head.extra_len-e.length,!e.head.extra)e.head.extra=new Uint8Array(e.head.extra_len);e.head.extra.set(r.subarray(s,s+f),b)}if(e.flags&512&&e.wrap&4)e.check=M(e.check,r,f,s);l-=f,s+=f,e.length-=f}if(e.length)break t}e.length=0,e.mode=cr;case cr:if(e.flags&2048){if(l===0)break t;f=0;do if(b=r[s+f++],e.head&&b&&e.length<65536)e.head.name+=String.fromCharCode(b);while(b&&f<l);if(e.flags&512&&e.wrap&4)e.check=M(e.check,r,f,s);if(l-=f,s+=f,b)break t}else if(e.head)e.head.name=null;e.length=0,e.mode=fr;case fr:if(e.flags&4096){if(l===0)break t;f=0;do if(b=r[s+f++],e.head&&b&&e.length<65536)e.head.comment+=String.fromCharCode(b);while(b&&f<l);if(e.flags&512&&e.wrap&4)e.check=M(e.check,r,f,s);if(l-=f,s+=f,b)break t}else if(e.head)e.head.comment=null;e.mode=ur;case ur:if(e.flags&512){while(h<16){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}if(e.wrap&4&&a!==(e.check&65535)){t.msg="header crc mismatch",e.mode=I;break}a=0,h=0}if(e.head)e.head.hcrc=e.flags>>9&1,e.head.done=!0;t.adler=e.check=0,e.mode=xt;break;case dr:while(h<32){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}t.adler=e.check=Sr(a),a=0,h=0,e.mode=ei;case ei:if(e.havedict===0)return t.next_out=o,t.avail_out=c,t.next_in=s,t.avail_in=l,e.hold=a,e.bits=h,sl;t.adler=e.check=1,e.mode=xt;case xt:if(i===nl||i===Ve)break t;case Fi:if(e.last){a>>>=h&7,h-=h&7,e.mode=Hi;break}while(h<3){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}switch(e.last=a&1,a>>>=1,h-=1,a&3){case 0:e.mode=_r;break;case 1:if(dl(e),e.mode=Ye,i===Ve){a>>>=2,h-=2;break t}break;case 2:e.mode=gr;break;case 3:t.msg="invalid block type",e.mode=I}a>>>=2,h-=2;break;case _r:a>>>=h&7,h-=h&7;while(h<32){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}if((a&65535)!==(a>>>16^65535)){t.msg="invalid stored block lengths",e.mode=I;break}if(e.length=a&65535,a=0,h=0,e.mode=Zi,i===Ve)break t;case Zi:e.mode=pr;case pr:if(f=e.length,f){if(f>l)f=l;if(f>c)f=c;if(f===0)break t;n.set(r.subarray(s,s+f),o),l-=f,s+=f,c-=f,o+=f,e.length-=f;break}e.mode=xt;break;case gr:while(h<14){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}if(e.nlen=(a&31)+257,a>>>=5,h-=5,e.ndist=(a&31)+1,a>>>=5,h-=5,e.ncode=(a&15)+4,a>>>=4,h-=4,e.nlen>286||e.ndist>30){t.msg="too many length or distance symbols",e.mode=I;break}e.have=0,e.mode=mr;case mr:while(e.have<e.ncode){while(h<3){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}e.lens[P[e.have++]]=a&7,a>>>=3,h-=3}while(e.have<19)e.lens[P[e.have++]]=0;if(e.lencode=e.lendyn,e.lenbits=7,v={bits:e.lenbits},T=$e(il,e.lens,0,19,e.lencode,0,e.work,v),e.lenbits=v.bits,T){t.msg="invalid code lengths set",e.mode=I;break}e.have=0,e.mode=wr;case wr:while(e.have<e.nlen+e.ndist){for(;;){if(m=e.lencode[a&(1<<e.lenbits)-1],g=m>>>24,k=m>>>16&255,w=m&65535,g<=h)break;if(l===0)break t;l--,a+=r[s++]<<h,h+=8}if(w<16)a>>>=g,h-=g,e.lens[e.have++]=w;else{if(w===16){A=g+2;while(h<A){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}if(a>>>=g,h-=g,e.have===0){t.msg="invalid bit length repeat",e.mode=I;break}b=e.lens[e.have-1],f=3+(a&3),a>>>=2,h-=2}else if(w===17){A=g+3;while(h<A){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}a>>>=g,h-=g,b=0,f=3+(a&7),a>>>=3,h-=3}else{A=g+7;while(h<A){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}a>>>=g,h-=g,b=0,f=11+(a&127),a>>>=7,h-=7}if(e.have+f>e.nlen+e.ndist){t.msg="invalid bit length repeat",e.mode=I;break}while(f--)e.lens[e.have++]=b}}if(e.mode===I)break;if(e.lens[256]===0){t.msg="invalid code -- missing end-of-block",e.mode=I;break}if(e.lenbits=9,v={bits:e.lenbits},T=$e(ts,e.lens,0,e.nlen,e.lencode,0,e.work,v),e.lenbits=v.bits,T){t.msg="invalid literal/lengths set",e.mode=I;break}if(e.distbits=6,e.distcode=e.distdyn,v={bits:e.distbits},T=$e(es,e.lens,e.nlen,e.ndist,e.distcode,0,e.work,v),e.distbits=v.bits,T){t.msg="invalid distances set",e.mode=I;break}if(e.mode=Ye,i===Ve)break t;case Ye:e.mode=qe;case qe:if(l>=6&&c>=258){if(t.next_out=o,t.avail_out=c,t.next_in=s,t.avail_in=l,e.hold=a,e.bits=h,Yo(t,u),o=t.next_out,n=t.output,c=t.avail_out,s=t.next_in,r=t.input,l=t.avail_in,a=e.hold,h=e.bits,e.mode===xt)e.back=-1;break}e.back=0;for(;;){if(m=e.lencode[a&(1<<e.lenbits)-1],g=m>>>24,k=m>>>16&255,w=m&65535,g<=h)break;if(l===0)break t;l--,a+=r[s++]<<h,h+=8}if(k&&(k&240)===0){p=g,x=k,O=w;for(;;){if(m=e.lencode[O+((a&(1<<p+x)-1)>>p)],g=m>>>24,k=m>>>16&255,w=m&65535,p+g<=h)break;if(l===0)break t;l--,a+=r[s++]<<h,h+=8}a>>>=p,h-=p,e.back+=p}if(a>>>=g,h-=g,e.back+=g,e.length=w,k===0){e.mode=vr;break}if(k&32){e.back=-1,e.mode=xt;break}if(k&64){t.msg="invalid literal/length code",e.mode=I;break}e.extra=k&15,e.mode=br;case br:if(e.extra){A=e.extra;while(h<A){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}e.length+=a&(1<<e.extra)-1,a>>>=e.extra,h-=e.extra,e.back+=e.extra}e.was=e.length,e.mode=yr;case yr:for(;;){if(m=e.distcode[a&(1<<e.distbits)-1],g=m>>>24,k=m>>>16&255,w=m&65535,g<=h)break;if(l===0)break t;l--,a+=r[s++]<<h,h+=8}if((k&240)===0){p=g,x=k,O=w;for(;;){if(m=e.distcode[O+((a&(1<<p+x)-1)>>p)],g=m>>>24,k=m>>>16&255,w=m&65535,p+g<=h)break;if(l===0)break t;l--,a+=r[s++]<<h,h+=8}a>>>=p,h-=p,e.back+=p}if(a>>>=g,h-=g,e.back+=g,k&64){t.msg="invalid distance code",e.mode=I;break}e.offset=w,e.extra=k&15,e.mode=xr;case xr:if(e.extra){A=e.extra;while(h<A){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}e.offset+=a&(1<<e.extra)-1,a>>>=e.extra,h-=e.extra,e.back+=e.extra}if(e.offset>e.dmax){t.msg="invalid distance too far back",e.mode=I;break}e.mode=kr;case kr:if(c===0)break t;if(f=u-c,e.offset>f){if(f=e.offset-f,f>e.whave){if(e.sane){t.msg="invalid distance too far back",e.mode=I;break}}if(f>e.wnext)f-=e.wnext,_=e.wsize-f;else _=e.wnext-f;if(f>e.length)f=e.length;y=e.window}else y=n,_=o-e.offset,f=e.length;if(f>c)f=c;c-=f,e.length-=f;do n[o++]=y[_++];while(--f);if(e.length===0)e.mode=qe;break;case vr:if(c===0)break t;n[o++]=e.length,c--,e.mode=qe;break;case Hi:if(e.wrap){while(h<32){if(l===0)break t;l--,a|=r[s++]<<h,h+=8}if(u-=c,t.total_out+=u,e.total+=u,e.wrap&4&&u)t.adler=e.check=e.flags?M(e.check,n,u,o-u):Le(e.check,n,u,o-u);if(u=c,e.wrap&4&&(e.flags?a:Sr(a))!==e.check){t.msg="incorrect data check",e.mode=I;break}a=0,h=0}e.mode=Ar;case Ar:if(e.wrap&&e.flags){while(h<32){if(l===0)break t;l--,a+=r[s++]<<h,h+=8}if(e.wrap&4&&a!==(e.total&4294967295)){t.msg="incorrect length check",e.mode=I;break}a=0,h=0}e.mode=Er;case Er:T=rl;break t;case I:T=is;break t;case rs:return ns;case ss:default:return it}if(t.next_out=o,t.avail_out=c,t.next_in=s,t.avail_in=l,e.hold=a,e.bits=h,e.wsize||u!==t.avail_out&&e.mode<I&&(e.mode<Hi||i!==nr)){if(cs(t,t.output,t.next_out,u-t.avail_out));}if(d-=t.avail_in,u-=t.avail_out,t.total_in+=d,t.total_out+=u,e.total+=u,e.wrap&4&&u)t.adler=e.check=e.flags?M(e.check,n,u,t.next_out-u):Le(e.check,n,u,t.next_out-u);if(t.data_type=e.bits+(e.last?64:0)+(e.mode===xt?128:0)+(e.mode===Ye||e.mode===Zi?256:0),(d===0&&u===0||i===nr)&&T===Vt)T=al;return T},pl=(t)=>{if(Yt(t))return it;let i=t.state;if(i.window)i.window=null;return t.state=null,Vt},gl=(t,i)=>{if(Yt(t))return it;let e=t.state;if((e.wrap&2)===0)return it;return e.head=i,i.done=!1,Vt},ml=(t,i)=>{let e=i.length,r,n,s;if(Yt(t))return it;if(r=t.state,r.wrap!==0&&r.mode!==ei)return it;if(r.mode===ei){if(n=1,n=Le(n,i,e,0),n!==r.check)return is}if(s=cs(t,i,e,e),s)return r.mode=rs,ns;return r.havedict=1,Vt},wl=os,bl=ls,yl=as,xl=ul,kl=hs,vl=_l,Al=pl,El=gl,Sl=ml,$l="pako inflate (from Nodeca project)",ft={inflateReset:wl,inflateReset2:bl,inflateResetKeep:yl,inflateInit:xl,inflateInit2:kl,inflate:vl,inflateEnd:Al,inflateGetHeader:El,inflateSetDictionary:Sl,inflateInfo:$l};function Ol(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}var Tl=Ol,fs=Object.prototype.toString,{Z_NO_FLUSH:Nl,Z_FINISH:Or,Z_OK:oe,Z_STREAM_END:Ki,Z_NEED_DICT:Xi,Z_STREAM_ERROR:Rl,Z_DATA_ERROR:Tr,Z_MEM_ERROR:Ll,Z_BUF_ERROR:Nr}=fe,Ul={chunkSize:65536,windowBits:15,to:""};function De(t){this.options=ni.assign({},Ul,t||{});let i=this.options;if(i.raw&&i.windowBits>=0&&i.windowBits<16){if(i.windowBits=-i.windowBits,i.windowBits===0)i.windowBits=-15}if(i.windowBits>=0&&i.windowBits<16&&!(t&&t.windowBits))i.windowBits+=32;if(i.windowBits>15&&i.windowBits<48){if((i.windowBits&15)===0)i.windowBits|=15}this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new Jr,this.strm.avail_out=0;let e=ft.inflateInit2(this.strm,i.windowBits);if(e!==oe)throw Error(Kt[e]);if(this.header=new Tl,ft.inflateGetHeader(this.strm,this.header),i.dictionary){if(typeof i.dictionary==="string")i.dictionary=Ce.string2buf(i.dictionary);else if(fs.call(i.dictionary)==="[object ArrayBuffer]")i.dictionary=new Uint8Array(i.dictionary);if(i.raw){if(e=ft.inflateSetDictionary(this.strm,i.dictionary),e!==oe)throw Error(Kt[e])}}}De.prototype.push=function(t,i){let e=this.strm,r=this.options.chunkSize,n=this.options.dictionary,s,o,l;if(this.ended)return!1;if(i===~~i)o=i;else o=i===!0?Or:Nl;if(fs.call(t)==="[object ArrayBuffer]")e.input=new Uint8Array(t);else e.input=t;e.next_in=0,e.avail_in=e.input.length;for(;;){if(e.avail_out===0)e.output=new Uint8Array(r),e.next_out=0,e.avail_out=r;if(s=ft.inflate(e,o),s===Xi&&n){if(s=ft.inflateSetDictionary(e,n),s===oe)s=ft.inflate(e,o);else if(s===Tr)s=Xi}while(e.avail_in>0&&s===Ki&&e.state.wrap&2&&e.state.flags!==0&&e.input[e.next_in]!==0)ft.inflateReset(e),s=ft.inflate(e,o);switch(s){case Rl:case Tr:case Xi:case Ll:return this.onEnd(s),this.ended=!0,!1}if(l=e.avail_out,e.next_out){if(e.avail_out===0||s===Ki||o>0)if(this.options.to==="string"){let c=Ce.utf8border(e.output,e.next_out),a=e.next_out-c,h=Ce.buf2string(e.output,c);if(e.next_out=a,e.avail_out=r-a,a)e.output.set(e.output.subarray(c,c+a),0);this.onData(h)}else this.onData(e.output.length===e.next_out?e.output:e.output.subarray(0,e.next_out)),e.avail_out=0,e.next_out=0}if((s===oe||s===Nr)&&l===0)continue;if(s===Ki)return s=ft.inflateEnd(this.strm),this.onEnd(s),this.ended=!0,!0;if(e.avail_in===0){if(o===Or)return s=ft.inflateEnd(this.strm),this.onEnd(s===oe?Nr:s),this.ended=!0,!1;break}}return!0};De.prototype.onData=function(t){this.chunks.push(t)};De.prototype.onEnd=function(t){if(t===oe)if(this.options.to==="string")this.result=this.chunks.join("");else this.result=ni.flattenChunks(this.chunks);this.chunks=[],this.err=t,this.msg=this.strm.msg};function fn(t,i){let e=new De(i);if(e.push(t,!0),e.err)throw e.msg||Kt[e.err];return e.result}function Cl(t,i){return i=i||{},i.raw=!0,fn(t,i)}var Il=De,zl=fn,Ml=Cl,Dl=fn,Bl=fe,jl={Inflate:Il,inflate:zl,inflateRaw:Ml,ungzip:Dl,constants:Bl},{Deflate:Vh,deflate:Fl,deflateRaw:Yh,gzip:qh}=Go,{Inflate:Zl,inflate:Hl,inflateRaw:Jh,ungzip:Qh}=jl;var us=Fl;var un=Zl,ds=Hl;var ps=[];for(let t=0;t<256;t++){let i=t;for(let e=0;e<8;e++)if(i&1)i=3988292384^i>>>1;else i=i>>>1;ps[t]=i}var _s=4294967295;function Pl(t,i,e){let r=t;for(let n=0;n<e;n++)r=ps[(r^i[n])&255]^r>>>8;return r}function gs(t,i){return(Pl(_s,t,i)^_s)>>>0}function dn(t,i,e){let r=t.readUint32(),n=gs(new Uint8Array(t.buffer,t.byteOffset+t.offset-i-4,i),i);if(n!==r)throw Error(`CRC mismatch for chunk ${e}. Expected ${r}, found ${n}`)}function $t(t,i){t.writeUint32(gs(new Uint8Array(t.buffer,t.byteOffset+t.offset-i,i),i))}function si(t,i,e){for(let r=0;r<e;r++)i[r]=t[r]}function ai(t,i,e,r){let n=0;for(;n<r;n++)i[n]=t[n];for(;n<e;n++)i[n]=t[n]+i[n-r]&255}function oi(t,i,e,r){let n=0;if(e.length===0)for(;n<r;n++)i[n]=t[n];else for(;n<r;n++)i[n]=t[n]+e[n]&255}function li(t,i,e,r,n){let s=0;if(e.length===0){for(;s<n;s++)i[s]=t[s];for(;s<r;s++)i[s]=t[s]+(i[s-n]>>1)&255}else{for(;s<n;s++)i[s]=t[s]+(e[s]>>1)&255;for(;s<r;s++)i[s]=t[s]+(i[s-n]+e[s]>>1)&255}}function hi(t,i,e,r,n){let s=0;if(e.length===0){for(;s<n;s++)i[s]=t[s];for(;s<r;s++)i[s]=t[s]+i[s-n]&255}else{for(;s<n;s++)i[s]=t[s]+e[s]&255;for(;s<r;s++)i[s]=t[s]+Wl(i[s-n],e[s],e[s-n])&255}}function Wl(t,i,e){let r=t+i-e,n=Math.abs(r-t),s=Math.abs(r-i),o=Math.abs(r-e);if(n<=s&&n<=o)return t;else if(s<=o)return i;else return e}function ms(t,i,e,r,n,s){switch(t){case 0:si(i,e,n);break;case 1:ai(i,e,n,s);break;case 2:oi(i,e,r,n);break;case 3:li(i,e,r,n,s);break;case 4:hi(i,e,r,n,s);break;default:throw Error(`Unsupported filter: ${t}`)}}var Kl=new Uint16Array([255]),Xl=new Uint8Array(Kl.buffer),Gl=Xl[0]===255;function ws(t){let{data:i,width:e,height:r,channels:n,depth:s}=t,o=[{x:0,y:0,xStep:8,yStep:8},{x:4,y:0,xStep:8,yStep:8},{x:0,y:4,xStep:4,yStep:8},{x:2,y:0,xStep:4,yStep:4},{x:0,y:2,xStep:2,yStep:4},{x:1,y:0,xStep:2,yStep:2},{x:0,y:1,xStep:1,yStep:2}],l=Math.ceil(s/8)*n,c=new Uint8Array(r*e*l),a=0;for(let h=0;h<7;h++){let d=o[h],u=Math.ceil((e-d.x)/d.xStep),f=Math.ceil((r-d.y)/d.yStep);if(u<=0||f<=0)continue;let _=u*l,y=new Uint8Array(_);for(let m=0;m<f;m++){let g=i[a++],k=i.subarray(a,a+_);a+=_;let w=new Uint8Array(_);ms(g,k,w,y,_,l),y.set(w);for(let p=0;p<u;p++){let x=d.x+p*d.xStep,O=d.y+m*d.yStep;if(x>=e||O>=r)continue;for(let b=0;b<l;b++)c[(O*e+x)*l+b]=w[p*l+b]}}}if(s===16){let h=new Uint16Array(c.buffer);if(Gl)for(let d=0;d<h.length;d++)h[d]=Vl(h[d]);return h}else return c}function Vl(t){return(t&255)<<8|t>>8&255}var Yl=new Uint16Array([255]),ql=new Uint8Array(Yl.buffer),Jl=ql[0]===255,Ql=new Uint8Array(0);function _n(t){let{data:i,width:e,height:r,channels:n,depth:s}=t,o=Math.ceil(s/8)*n,l=Math.ceil(s/8*n*e),c=new Uint8Array(r*l),a=Ql,h=0,d,u;for(let f=0;f<r;f++){switch(d=i.subarray(h+1,h+1+l),u=c.subarray(f*l,(f+1)*l),i[h]){case 0:si(d,u,l);break;case 1:ai(d,u,l,o);break;case 2:oi(d,u,a,l);break;case 3:li(d,u,a,l,o);break;case 4:hi(d,u,a,l,o);break;default:throw Error(`Unsupported filter: ${i[h]}`)}a=u,h+=l+1}if(s===16){let f=new Uint16Array(c.buffer);if(Jl)for(let _=0;_<f.length;_++)f[_]=th(f[_]);return f}else return c}function th(t){return(t&255)<<8|t>>8&255}var Be=Uint8Array.of(137,80,78,71,13,10,26,10);function bs(t){t.writeBytes(Be)}function pn(t){if(!ys(t.readBytes(Be.length)))throw Error("wrong PNG signature")}function ys(t){if(t.length<Be.length)return!1;for(let i=0;i<Be.length;i++)if(t[i]!==Be[i])return!1;return!0}var gn="tEXt",xs=0,ks=new TextDecoder("latin1");function vs(t){if(As(t),t.length===0||t.length>79)throw Error("keyword length must be between 1 and 79")}var eh=/^[\u0000-\u00FF]*$/;function As(t){if(!eh.test(t))throw Error("invalid latin1 text")}function Es(t,i,e){let r=mn(i);t[r]=ih(i,e-r.length-1)}function Ss(t,i,e){vs(i),As(e);let r=i.length+1+e.length;t.writeUint32(r),t.writeChars(gn),t.writeChars(i),t.writeByte(xs),t.writeChars(e),$t(t,r+4)}function mn(t){t.mark();while(t.readByte()!==xs);let i=t.offset;t.reset();let e=ks.decode(t.readBytes(i-t.offset-1));return t.skip(1),vs(e),e}function ih(t,i){return ks.decode(t.readBytes(i))}var z={UNKNOWN:-1,GREYSCALE:0,TRUECOLOUR:2,INDEXED_COLOUR:3,GREYSCALE_ALPHA:4,TRUECOLOUR_ALPHA:6},_e={UNKNOWN:-1,DEFLATE:0},je={UNKNOWN:-1,ADAPTIVE:0},pt={UNKNOWN:-1,NO_INTERLACE:0,ADAM7:1},Fe={NONE:0,BACKGROUND:1,PREVIOUS:2},ci={SOURCE:0,OVER:1};class fi extends Zt{_checkCrc;_inflator;_png;_apng;_end;_hasPalette;_palette;_hasTransparency;_transparency;_compressionMethod;_filterMethod;_interlaceMethod;_colorType;_isAnimated;_numberOfFrames;_numberOfPlays;_frames;_writingDataChunks;constructor(t,i={}){super(t);let{checkCrc:e=!1}=i;this._checkCrc=e,this._inflator=new un,this._png={width:-1,height:-1,channels:-1,data:new Uint8Array(0),depth:1,text:{}},this._apng={width:-1,height:-1,channels:-1,depth:1,numberOfFrames:1,numberOfPlays:0,text:{},frames:[]},this._end=!1,this._hasPalette=!1,this._palette=[],this._hasTransparency=!1,this._transparency=new Uint16Array(0),this._compressionMethod=_e.UNKNOWN,this._filterMethod=je.UNKNOWN,this._interlaceMethod=pt.UNKNOWN,this._colorType=z.UNKNOWN,this._isAnimated=!1,this._numberOfFrames=1,this._numberOfPlays=0,this._frames=[],this._writingDataChunks=!1,this.setBigEndian()}decode(){pn(this);while(!this._end){let t=this.readUint32(),i=this.readChars(4);this.decodeChunk(t,i)}return this.decodeImage(),this._png}decodeApng(){pn(this);while(!this._end){let t=this.readUint32(),i=this.readChars(4);this.decodeApngChunk(t,i)}return this.decodeApngImage(),this._apng}decodeChunk(t,i){let e=this.offset;switch(i){case"IHDR":this.decodeIHDR();break;case"PLTE":this.decodePLTE(t);break;case"IDAT":this.decodeIDAT(t);break;case"IEND":this._end=!0;break;case"tRNS":this.decodetRNS(t);break;case"iCCP":this.decodeiCCP(t);break;case gn:Es(this._png.text,this,t);break;case"pHYs":this.decodepHYs();break;default:this.skip(t);break}if(this.offset-e!==t)throw Error(`Length mismatch while decoding chunk ${i}`);if(this._checkCrc)dn(this,t+4,i);else this.skip(4)}decodeApngChunk(t,i){let e=this.offset;if(i!=="fdAT"&&i!=="IDAT"&&this._writingDataChunks)this.pushDataToFrame();switch(i){case"acTL":this.decodeACTL();break;case"fcTL":this.decodeFCTL();break;case"fdAT":this.decodeFDAT(t);break;default:this.decodeChunk(t,i),this.offset=e+t;break}if(this.offset-e!==t)throw Error(`Length mismatch while decoding chunk ${i}`);if(this._checkCrc)dn(this,t+4,i);else this.skip(4)}decodeIHDR(){let t=this._png;t.width=this.readUint32(),t.height=this.readUint32(),t.depth=nh(this.readUint8());let i=this.readUint8();this._colorType=i;let e;switch(i){case z.GREYSCALE:e=1;break;case z.TRUECOLOUR:e=3;break;case z.INDEXED_COLOUR:e=1;break;case z.GREYSCALE_ALPHA:e=2;break;case z.TRUECOLOUR_ALPHA:e=4;break;case z.UNKNOWN:default:throw Error(`Unknown color type: ${i}`)}if(this._png.channels=e,this._compressionMethod=this.readUint8(),this._compressionMethod!==_e.DEFLATE)throw Error(`Unsupported compression method: ${this._compressionMethod}`);this._filterMethod=this.readUint8(),this._interlaceMethod=this.readUint8()}decodeACTL(){this._numberOfFrames=this.readUint32(),this._numberOfPlays=this.readUint32(),this._isAnimated=!0}decodeFCTL(){let t={sequenceNumber:this.readUint32(),width:this.readUint32(),height:this.readUint32(),xOffset:this.readUint32(),yOffset:this.readUint32(),delayNumber:this.readUint16(),delayDenominator:this.readUint16(),disposeOp:this.readUint8(),blendOp:this.readUint8(),data:new Uint8Array(0)};this._frames.push(t)}decodePLTE(t){if(t%3!==0)throw RangeError(`PLTE field length must be a multiple of 3. Got ${t}`);let i=t/3;this._hasPalette=!0;let e=[];this._palette=e;for(let r=0;r<i;r++)e.push([this.readUint8(),this.readUint8(),this.readUint8()])}decodeIDAT(t){this._writingDataChunks=!0;let i=t,e=this.offset+this.byteOffset;if(this._inflator.push(new Uint8Array(this.buffer,e,i)),this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);this.skip(t)}decodeFDAT(t){this._writingDataChunks=!0;let i=t,e=this.offset+this.byteOffset;if(e+=4,i-=4,this._inflator.push(new Uint8Array(this.buffer,e,i)),this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);this.skip(t)}decodetRNS(t){switch(this._colorType){case z.GREYSCALE:case z.TRUECOLOUR:{if(t%2!==0)throw RangeError(`tRNS chunk length must be a multiple of 2. Got ${t}`);if(t/2>this._png.width*this._png.height)throw Error(`tRNS chunk contains more alpha values than there are pixels (${t/2} vs ${this._png.width*this._png.height})`);this._hasTransparency=!0,this._transparency=new Uint16Array(t/2);for(let i=0;i<t/2;i++)this._transparency[i]=this.readUint16();break}case z.INDEXED_COLOUR:{if(t>this._palette.length)throw Error(`tRNS chunk contains more alpha values than there are palette colors (${t} vs ${this._palette.length})`);let i=0;for(;i<t;i++){let e=this.readByte();this._palette[i].push(e)}for(;i<this._palette.length;i++)this._palette[i].push(255);break}case z.UNKNOWN:case z.GREYSCALE_ALPHA:case z.TRUECOLOUR_ALPHA:default:throw Error(`tRNS chunk is not supported for color type ${this._colorType}`)}}decodeiCCP(t){let i=mn(this),e=this.readUint8();if(e!==_e.DEFLATE)throw Error(`Unsupported iCCP compression method: ${e}`);let r=this.readBytes(t-i.length-2);this._png.iccEmbeddedProfile={name:i,profile:ds(r)}}decodepHYs(){let t=this.readUint32(),i=this.readUint32(),e=this.readByte();this._png.resolution={x:t,y:i,unit:e}}decodeApngImage(){this._apng.width=this._png.width,this._apng.height=this._png.height,this._apng.channels=this._png.channels,this._apng.depth=this._png.depth,this._apng.numberOfFrames=this._numberOfFrames,this._apng.numberOfPlays=this._numberOfPlays,this._apng.text=this._png.text,this._apng.resolution=this._png.resolution;for(let t=0;t<this._numberOfFrames;t++){let i={sequenceNumber:this._frames[t].sequenceNumber,delayNumber:this._frames[t].delayNumber,delayDenominator:this._frames[t].delayDenominator,data:this._apng.depth===8?new Uint8Array(this._apng.width*this._apng.height*this._apng.channels):new Uint16Array(this._apng.width*this._apng.height*this._apng.channels)},e=this._frames.at(t);if(e){if(e.data=_n({data:e.data,width:e.width,height:e.height,channels:this._apng.channels,depth:this._apng.depth}),this._hasPalette)this._apng.palette=this._palette;if(this._hasTransparency)this._apng.transparency=this._transparency;if(t===0||e.xOffset===0&&e.yOffset===0&&e.width===this._png.width&&e.height===this._png.height)i.data=e.data;else{let r=this._apng.frames.at(t-1);this.disposeFrame(e,r,i),this.addFrameDataToCanvas(i,e)}this._apng.frames.push(i)}}return this._apng}disposeFrame(t,i,e){switch(t.disposeOp){case Fe.NONE:break;case Fe.BACKGROUND:for(let r=0;r<this._png.height;r++)for(let n=0;n<this._png.width;n++){let s=(r*t.width+n)*this._png.channels;for(let o=0;o<this._png.channels;o++)e.data[s+o]=0}break;case Fe.PREVIOUS:e.data.set(i.data);break;default:throw Error("Unknown disposeOp")}}addFrameDataToCanvas(t,i){let e=1<<this._png.depth,r=(n,s)=>{let o=((n+i.yOffset)*this._png.width+i.xOffset+s)*this._png.channels,l=(n*i.width+s)*this._png.channels;return{index:o,frameIndex:l}};switch(i.blendOp){case ci.SOURCE:for(let n=0;n<i.height;n++)for(let s=0;s<i.width;s++){let{index:o,frameIndex:l}=r(n,s);for(let c=0;c<this._png.channels;c++)t.data[o+c]=i.data[l+c]}break;case ci.OVER:for(let n=0;n<i.height;n++)for(let s=0;s<i.width;s++){let{index:o,frameIndex:l}=r(n,s);for(let c=0;c<this._png.channels;c++){let a=i.data[l+this._png.channels-1]/e,h=c%(this._png.channels-1)===0?1:i.data[l+c],d=Math.floor(a*h+(1-a)*t.data[o+c]);t.data[o+c]+=d}}break;default:throw Error("Unknown blendOp")}}decodeImage(){if(this._inflator.err)throw Error(`Error while decompressing the data: ${this._inflator.err}`);let t=this._isAnimated?(this._frames?.at(0)).data:this._inflator.result;if(this._filterMethod!==je.ADAPTIVE)throw Error(`Filter method ${this._filterMethod} not supported`);if(this._interlaceMethod===pt.NO_INTERLACE)this._png.data=_n({data:t,width:this._png.width,height:this._png.height,channels:this._png.channels,depth:this._png.depth});else if(this._interlaceMethod===pt.ADAM7)this._png.data=ws({data:t,width:this._png.width,height:this._png.height,channels:this._png.channels,depth:this._png.depth});else throw Error(`Interlace method ${this._interlaceMethod} not supported`);if(this._hasPalette)this._png.palette=this._palette;if(this._hasTransparency)this._png.transparency=this._transparency}pushDataToFrame(){let t=this._inflator.result,i=this._frames.at(-1);if(i)i.data=t;else this._frames.push({sequenceNumber:0,width:this._png.width,height:this._png.height,xOffset:0,yOffset:0,delayNumber:0,delayDenominator:0,disposeOp:Fe.NONE,blendOp:ci.SOURCE,data:t});this._inflator=new un,this._writingDataChunks=!1}}function nh(t){if(t!==1&&t!==2&&t!==4&&t!==8&&t!==16)throw Error(`invalid bit depth: ${t}`);return t}var rh={level:3};class ui extends Zt{_png;_zlibOptions;_colorType;_interlaceMethod;constructor(t,i={}){super();this._colorType=z.UNKNOWN,this._zlibOptions={...rh,...i.zlib},this._png=this._checkData(t),this._interlaceMethod=(i.interlace==="Adam7"?pt.ADAM7:pt.NO_INTERLACE)??pt.NO_INTERLACE,this.setBigEndian()}encode(){if(bs(this),this.encodeIHDR(),this._png.palette){if(this.encodePLTE(),this._png.palette[0].length===4)this.encodeTRNS()}if(this.encodeData(),this._png.text)for(let[t,i]of Object.entries(this._png.text))Ss(this,t,i);return this.encodeIEND(),this.toArray()}encodeIHDR(){this.writeUint32(13),this.writeChars("IHDR"),this.writeUint32(this._png.width),this.writeUint32(this._png.height),this.writeByte(this._png.depth),this.writeByte(this._colorType),this.writeByte(_e.DEFLATE),this.writeByte(je.ADAPTIVE),this.writeByte(this._interlaceMethod),$t(this,17)}encodeIEND(){this.writeUint32(0),this.writeChars("IEND"),$t(this,4)}encodePLTE(){let t=this._png.palette?.length*3;this.writeUint32(t),this.writeChars("PLTE");for(let i of this._png.palette)this.writeByte(i[0]),this.writeByte(i[1]),this.writeByte(i[2]);$t(this,4+t)}encodeTRNS(){let t=this._png.palette.filter((i)=>i.at(-1)!==255);this.writeUint32(t.length),this.writeChars("tRNS");for(let i of t)this.writeByte(i.at(-1));$t(this,4+t.length)}encodeIDAT(t){this.writeUint32(t.length),this.writeChars("IDAT"),this.writeBytes(t),$t(this,t.length+4)}encodeData(){let{width:t,height:i,channels:e,depth:r,data:n}=this._png,s=r<=8?Math.ceil(t*r/8)*e:Math.ceil(t*r/8*e/2),o=new Zt().setBigEndian(),l=0;if(this._interlaceMethod===pt.NO_INTERLACE)for(let h=0;h<i;h++)if(o.writeByte(0),r===16)l=lh(n,o,s,l);else l=ah(n,o,s,l);else if(this._interlaceMethod===pt.ADAM7)l=oh(this._png,n,o,l);let c=o.toArray(),a=us(c,this._zlibOptions);this.encodeIDAT(a)}_checkData(t){let{colorType:i,channels:e,depth:r}=sh(t,t.palette),n={width:$s(t.width,"width"),height:$s(t.height,"height"),channels:e,data:t.data,depth:r,text:t.text,palette:t.palette};this._colorType=i;let s=r<8?Math.ceil(n.width*r/8)*n.height*e:n.width*n.height*e;if(n.data.length!==s)throw RangeError(`wrong data size. Found ${n.data.length}, expected ${s}`);return n}}function $s(t,i){if(Number.isInteger(t)&&t>0)return t;throw TypeError(`${i} must be a positive integer`)}function sh(t,i){let{channels:e=4,depth:r=8}=t;if(e!==4&&e!==3&&e!==2&&e!==1)throw RangeError(`unsupported number of channels: ${e}`);let n={channels:e,depth:r,colorType:z.UNKNOWN};switch(e){case 4:n.colorType=z.TRUECOLOUR_ALPHA;break;case 3:n.colorType=z.TRUECOLOUR;break;case 1:if(i)n.colorType=z.INDEXED_COLOUR;else n.colorType=z.GREYSCALE;break;case 2:n.colorType=z.GREYSCALE_ALPHA;break;default:throw Error("unsupported number of channels")}return n}function ah(t,i,e,r){for(let n=0;n<e;n++)i.writeByte(t[r++]);return r}function oh(t,i,e,r){let n=[{x:0,y:0,xStep:8,yStep:8},{x:4,y:0,xStep:8,yStep:8},{x:0,y:4,xStep:4,yStep:8},{x:2,y:0,xStep:4,yStep:4},{x:0,y:2,xStep:2,yStep:4},{x:1,y:0,xStep:2,yStep:2},{x:0,y:1,xStep:1,yStep:2}],{width:s,height:o,channels:l,depth:c}=t,a=0;if(c===16)a=l*c/8/2;else a=l*c/8;for(let h=0;h<7;h++){let d=n[h],u=Math.floor((s-d.x+d.xStep-1)/d.xStep),f=Math.floor((o-d.y+d.yStep-1)/d.yStep);if(u<=0||f<=0)continue;let _=u*a;for(let y=0;y<f;y++){let m=d.y+y*d.yStep,g=c<=8?new Uint8Array(_):new Uint16Array(_),k=0;for(let w=0;w<u;w++){let p=d.x+w*d.xStep;if(p<s&&m<o){let x=(m*s+p)*a;for(let O=0;O<a;O++)g[k++]=i[x+O]}}if(e.writeByte(0),c===8)e.writeBytes(g);else if(c===16)for(let w of g)e.writeByte(w>>8&255),e.writeByte(w&255)}}return r}function lh(t,i,e,r){for(let n=0;n<e;n++)i.writeUint16(t[r++]);return r}var Os;(function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.METRE=1]="METRE"})(Os||(Os={}));function Ts(t,i){return new fi(t,i).decode()}function wn(t,i){return new ui(t,i).encode()}var Us=ta(Rs(),1);function Ls(t,i){if(!t||!i)throw Error("that picture is empty");if(t*i>2000000)throw Error("that picture is "+t+" x "+i+", more than the 2 million pixels this plugin can hold at once; use a smaller one")}function Cs(t){if(t[0]===71){let a=new Us.GifReader(t),{width:h,height:d}=a;Ls(h,d);let u=new Uint8Array(h*d*4);return a.decodeAndBlitFrameRGBA(0,u),{width:h,height:d,data:u}}let i=new DataView(t.buffer,t.byteOffset,t.byteLength);Ls(i.getUint32(16),i.getUint32(20));let{width:e,height:r,channels:n,depth:s,data:o,palette:l}=Ts(t);if(n===4&&s===8)return{width:e,height:r,data:o};let c=new Uint8Array(e*r*4);for(let a=0;a<e*r;a++){let h=a*n;if(l){let u=s===8?o[a]:o[a*s>>3]>>8-s-a*s%8&(1<<s)-1,[f,_,y,m=255]=l[u];c.set([f,_,y,m],a*4);continue}let d=s===16?256:1;c[a*4]=o[h]/d,c[a*4+1]=o[h+(n>=3?1:0)]/d,c[a*4+2]=o[h+(n>=3?2:0)]/d,c[a*4+3]=n%2?255:o[h+n-1]/d}return{width:e,height:r,data:c}}var Is={settings:[{key:"size",type:"integer",default:32},{key:"speed",type:"integer",default:10},{key:"fps",type:"integer",default:10},{key:"fur_color",type:"string",default:"#ffffff"},{key:"outline_color",type:"string",default:"#000000"},{key:"pet",type:"bool",default:!1}]};class yn{defaults=new Map;kinds=new Map;values=new Map;storage=new Map;pending=new Map;watch;load(t){for(let e of t.settings??[]){let r=e.options?.[0],n=e.type==="select"?r&&typeof r==="object"&&"value"in r?r.value:r:e.type==="bool"?!1:e.type==="list"?[]:["integer","number"].includes(e.type)?e.min??0:"";this.defaults.set(e.key,e.default??n??null),this.kinds.set(e.key,e.type)}let i=zt("settings.on_change");if(i!=="unsupported"&&"pending"in i)this.watch=i.pending.tag}absorb({results:t}){let i=[],e=[];for(let{call:r,answer:n}of t){let s=String(r);if(s===this.watch){if(n!=="unsupported"&&"ok"in n){let o=n.ok;for(let[l,c]of Object.entries(o?.changed??{}))this.values.set(l,c),i.push(l)}}else if(this.pending.has(s))e.push([this.pending.get(s),n]),this.pending.delete(s)}return{settings:i,replies:e,touched:()=>i.length>0}}ask(t,i,e){let r=zt(t,i);if(r!=="unsupported"&&"pending"in r){this.pending.set(r.pending.tag,e);return}return r}asking(){return this.pending.size>0}read_all(){for(let t of this.defaults.keys())this.setting(t)}setting(t){if(!this.values.has(t)){let i=zt("settings.get",{key:t});if(i!=="unsupported"&&"ok"in i&&i.ok!=null)this.values.set(t,i.ok)}return this.values.get(t)??this.defaults.get(t)}declares(t){return this.defaults.has(t)}default_of(t){return this.defaults.get(t)}kind_of(t){return this.kinds.get(t)}string(t){let i=this.setting(t);return typeof i==="string"||typeof i==="number"?String(i):""}boolean(t){return this.setting(t)===!0}number(t){return Number(this.setting(t))||0}integer(t){return Math.round(this.number(t))}rows(t){let i=this.setting(t);return Array.isArray(i)?i.filter((e)=>e&&typeof e==="object"&&!Array.isArray(e)):[]}set(t,i){this.values.set(t,i),J("settings.set",{key:t,value:i})}get(t){if(!this.storage.has(t)){let i=zt("storage.get",{key:t});if(i!=="unsupported"&&"ok"in i)this.storage.set(t,i.ok)}return X(this.storage.get(t))??void 0}put(t,i){this.storage.set(t,X(i)),J("storage.set",{key:t,value:i})}remove(t){this.storage.set(t,null),J("storage.delete",{key:t})}}function zs(){let t=zt("app.now");return t!=="unsupported"&&"ok"in t?t.ok:0}function Ds(t){try{let i=B(ht(t.trim(),"#")),e;{let r=tt(i);if(r===3)e=qt(jt(i).flat_map((n)=>[n,n]));else if(r===6)e=i;else return}return yt(ye(e,16))}catch(i){return lt(i)}}function Bs(t){return{rows:G(S(t))}}function K(t){return{cells:G(S(t))}}function vn(t,i){return{kind:t,text:nt(i,4000)}}function An(t){return vn("muted",t)}function js(t){return vn("heading",t)}function Fs(t,i,e){return{kind:"input",id:t,text:nt(i,64),value:e}}function di(t,i,e,r,n,s){return{kind:"number",id:t,text:nt(i,64),value:yh(e),min:r,max:n,step:s}}function bh(t,i){return{kind:"color",id:t,value:_i(i)??""}}function En(t,i,e,r){return Ze(t,i,bh(e,r))}function _i(t){if(typeof t!=="string")return;try{let i=B(ht(t.trim(),"#"));if(!Pe(i).all((e)=>Ti(e)))return;return V(Ds(t),(e)=>`#${te(e,"06x")}`)}catch(i){return lt(i)}}function yh(t){if(C(Zn(t),0)&&Math.abs(t)<9000000000000000)return`${j(t)}`;else return $i(t)}function Zs(t,i){return{kind:"grid",columns:Bt(t,1,8),cells:G(S(i))}}function Hs(t){return vn("caption",t)}function Ze(t,i,e){return xh(t,i,[e])}function xh(t,i,e){return{kind:"setting",text:nt(t,200),description:nt(i,600),cells:G(S(e))}}function Ps(t,i,e,r){return{kind:"toggle",id:t,text:nt(i,200),description:nt(e,600),checked:r}}function Ws(t,i,e){return{kind:"empty",icon:t,text:nt(i,200),description:nt(e,600)}}function nt(t,i){if(jt(t).count()<=i)return t;let e=qt(jt(t).take(Mn(i,1)));return e=L(e,"…"),e}function Ks(t,i){J("ui.set_slot",{slot:t,tree:i})}function Sn(t){J("ui.toast",{text:nt(t,400)})}var $n=`{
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
`;function vh(){let i=[["Classic",G(V(S([["classic.neko","Neko","asset:oneko.gif"],["classic.tora","Tora","asset:sheets/tora.png"],["classic.dog","Dog","asset:sheets/dog.png"],["classic.kuroneko","Kuroneko","asset:sheets/kuroneko.png"],["custom","Your own","asset:sheets/custom.png"]]),(r)=>{let n=r[0],s=r[1],o=r[2];return Object.assign(new Tn,{key:n,name:s,src:o,origin:[0,0],source:"Classic"})}))]],e=Si($n)??void 0;for(let r of Q(S(be(e?.groups)))){let n=r,s=Z(n?.title)??"",o=`asset:sheets/${Z(n?.asset)??""}.png`,l=G(V(S(be(n?.variants)),(c)=>Object.assign(new Tn,{key:Z(c?.key)??"",name:Z(c?.name)??"",src:X(o),origin:[j(Qt(c?.at[0])??0),j(Qt(c?.at[1])??0)],source:X(s)})));i=L(i,[s,l])}return i}function Ah(t){try{let i=B(yt(Si($n)));for(let e of Q(B(be(i?.groups)))){let r=e;for(let n of Q(B(be(r?.variants)))){let s=n;if(C(s?.key,t)){let o=s?.at;return[B(Z(r?.asset)),j(B(Qt(o[0]))),j(B(Qt(o[1])))]}}}return}catch(i){return lt(i)}}function Eh(t){return 1000/j(Bt(t,1,60))}function Sh(t){let i=t;if(i==="idle")return[[-3,-3]];else if(i==="alert")return[[-7,-3]];else if(i==="scratchSelf")return[[-5,0],[-6,0],[-7,0]];else if(i==="scratchWallN")return[[0,0],[0,-1]];else if(i==="scratchWallS")return[[-7,-1],[-6,-2]];else if(i==="scratchWallE")return[[-2,-2],[-2,-3]];else if(i==="scratchWallW")return[[-4,0],[-4,-1]];else if(i==="tired")return[[-3,-2]];else if(i==="sleeping")return[[-2,0],[-2,-1]];else if(i==="N")return[[-1,-2],[-1,-3]];else if(i==="NE")return[[0,-2],[0,-3]];else if(i==="E")return[[-3,0],[-3,-1]];else if(i==="SE")return[[-5,-1],[-5,-2]];else if(i==="S")return[[-6,-3],[-7,-2]];else if(i==="SW")return[[-5,-3],[-6,-1]];else if(i==="W")return[[-4,-2],[-4,-3]];else if(i==="NW")return[[-1,0],[-1,-1]];else return[[-3,-3]]}function $h(t){try{if(ne(t,[137,80,78,71,13,10,26,10])&&tt(t)>=24){let i=Ke(B(yt(t.slice(16,20)))),e=Ke(B(yt(t.slice(20,24))));return[i,e]}if((ne(t,Ft("GIF87a"))||ne(t,Ft("GIF89a")))&&tt(t)>=10){let i=j(Ri([t[6],t[7]])),e=j(Ri([t[8],t[9]]));return[i,e]}return}catch(i){return lt(i)}}function pi(t){try{let i=B(_i(t)),e=B(yt(ye(i.slice(1,void 0),16)));return[j(e>>16),e>>8&255,e&255]}catch(i){return lt(i)}}function Oh(t,[i,e],r,n){try{let s=Cs(new Uint8Array(t)),o=new Uint8Array(131072);for(let l=0;l<128&&l+e<s.height;l++)for(let c=0;c<256&&c+i<s.width;c++){let a=4*((l+e)*s.width+i+c),h=4*(l*256+c),d=s.data[a],u=s.data[a+1],f=s.data[a+2];o.set(d===u&&u===f&&d===255?r:d===u&&u===f&&!d?n:[d,u,f],h),o[h+3]=s.data[a+3]}return wn({data:o,width:256,height:128,channels:4})}catch(s){Fn("Sheet conversion failed: "+s.message);return}}class Tn{key="";name="";src="";origin=[];source=""}class gi{constructor(t){this[0]=t}static new_(t){return new gi(BigInt(t)|1n)}$next(){let t=this[0];return t=BigInt.asUintN(64,t^t<<13n),t^=t>>7n,this[0]=BigInt.asUintN(64,t^t<<17n),Number(this[0]>>11n)/9007199254740992}}class Nn{x=0;y=0;mouse_x=0;mouse_y=0;frame_count=0;idle_time=0;idle_animation=void 0;idle_animation_frame=0;sprite=[];speed=0;random=new gi;static new_(t,i){return Object.assign(new Nn,{x:32,y:32,mouse_x:0,mouse_y:0,frame_count:0,idle_time:0,idle_animation:void 0,idle_animation_frame:0,sprite:[0,0],speed:i,random:gi.new_(t)})}$set_sprite(t,i){let e=Sh(t);this.sprite=e[j(i%j(tt(e)))]}$reset_idle_animation(){this.idle_animation=void 0,this.idle_animation_frame=0}$idle(t,i){if(this.idle_time+=1,this.idle_time>10&&C(Math.floor(this.random.$next()*200),0)&&this.idle_animation==null){let e=["sleeping","scratchSelf"];if(this.x<32)e=L(e,"scratchWallW");if(this.y<32)e=L(e,"scratchWallN");if(this.x>t-32)e=L(e,"scratchWallE");if(this.y>i-32)e=L(e,"scratchWallS");let r=j(Math.floor(this.random.$next()*tt(e)));this.idle_animation=e[Math.min(r,tt(e)-1)]}{let e=this.idle_animation;if(e!=null&&e==="sleeping"){if(this.idle_animation_frame<8)this.$set_sprite("tired",0);else if(this.$set_sprite("sleeping",Math.trunc(this.idle_animation_frame/4)),this.idle_animation_frame>192)this.$reset_idle_animation()}else if(e!=null){let r=e;if(this.$set_sprite(r,this.idle_animation_frame),this.idle_animation_frame>9)this.$reset_idle_animation()}else if(e==null){this.$set_sprite("idle",0);return}}this.idle_animation_frame+=1}$frame(t,i){this.frame_count+=1;let e=this.x-this.mouse_x,r=this.y-this.mouse_y,n=Math.sqrt(e*e+r*r);if(n<this.speed||n<48){this.$idle(t,i);return}if(this.idle_animation=void 0,this.idle_animation_frame=0,this.idle_time>1){this.$set_sprite("alert",0),this.idle_time=Math.min(this.idle_time,7),this.idle_time-=1;return}let s="";if(r/n>0.5)s=L(s,"N");if(r/n<-0.5)s=L(s,"S");if(e/n>0.5)s=L(s,"W");if(e/n<-0.5)s=L(s,"E");let o=this.frame_count;this.$set_sprite(s,o),this.x-=e/n*this.speed,this.y-=r/n*this.speed,this.x=Math.min(Math.max(this.x,16),t-16),this.y=Math.min(Math.max(this.y,16),i-16)}$asleep(){return C(this.idle_animation,"sleeping")&&this.idle_animation_frame>=8}}class Xs{host=new yn;sheet="";origin=[];group=void 0;search="";neko=void 0;due_ms=void 0;held=void 0;wanted=void 0;$size(){return Bt(this.host.integer("size"),16,128)}$speed(){return Bt(this.host.integer("speed"),1,100)}$fps(){return Bt(this.host.integer("fps"),1,60)}$pet(){return this.host.boolean("pet")}$chosen(){return Ei(this.host.get("picked"),()=>"classic.neko")}$choose_sheet(){this.$base_sheet(),this.$recolour()}$recolour(){let t=pi(this.host.string("fur_color"))??[255,255,255],i=pi(this.host.string("outline_color"))??[0,0,0];if(C(t,[255,255,255])&&C(i,[0,0,0])){this.wanted=void 0;return}let e=`${this.sheet}|${this.origin[0]}|${this.origin[1]}|${te(t,"?")}|${te(i,"?")}`;{let n,s,o;if((n=this.held,n!=null)&&(s=n[0],!0)&&(o=n[1],!0)&&C(s,e)){this.sheet=X(o),this.origin=[0,0];return}}this.wanted=X(e);let r=X(this.sheet);{let n=this.host.ask("assets.get",{name:r},`sheet:${e}`);if(n!=null)this.$reply(`sheet:${e}`,n)}}$reply(t,i){let e=i;if(!me(e,"ok"))return;let r=e.ok;{let n=ht(t,"sheet:");if(n!=null){if(!C(this.wanted,n))return;let s=pi(this.host.string("fur_color"))??[255,255,255],o=pi(this.host.string("outline_color"))??[0,0,0],l=we(Z(r?.bytes_base64),We);if(l==null)return;let c=l,a=V(Dn(n,"|").skip(1),(y)=>Oi(y)??0),h=[a.next()??0,a.next()??0],d=Oh(c,h,s,o);if(d==null){Sn("Couldn't recolour this sheet; showing its own colours");return}let f={bytes_base64:jn(d)},_=`held:${n}`;{let y=this.host.ask("overlay.picture",f,_);if(y!=null)this.$reply(_,y)}}else{let s=ht(t,"held:");if(s!=null){let o=Z(r?.image);if(o==null)return;let l=o;if(this.held=[s,l],C(this.wanted,s))this.wanted=void 0,this.sheet=l,this.origin=[0,0],this.$draw()}}}}$base_sheet(){this.origin=[0,0];let t=this.$chosen();{let e,r,n,s;if((e=Ah(t),e!=null)&&(r=e[0],!0)&&(n=e[1],!0)&&(s=e[2],!0)){this.sheet=r,this.origin=[n,s];return}}let i=ht(t,"classic.")??t;this.sheet=(()=>{let e=Z(i);if(e==="tora"||e==="dog"||e==="kuroneko")return i;else if(e==="custom"){let r;{let n=this.host.ask("assets.get",{name:"custom"},"custom");if(n!=null&&me(n,"ok")){let s=n.ok;r=we(we(Z(s?.bytes_base64),We),(o)=>$h(o))}else r=void 0}if(C(r,[256,128]))return"custom";else return Sn(`Couldn't use sheets/custom.png: it has to be a 256 x 128 PNG or GIF in oneko.gif's layout${V(r,(n)=>{let s=n[0],o=n[1];return`, and it is ${s} x ${o}`})??""}; showing the classic cat`),"neko"}else return"neko"})()}$draw_page(){let t=vh(),i=this.$chosen(),e=ee(S(t).flat_map((u)=>{let f=u[1];return S(f)}),(u)=>C(u.key,i)),r=Ei(V(ee(S(t),(u)=>{let f=u[1];return S(f).any((_)=>C(_.key,i))}),(u)=>{let f=u[0];return X(f)}),()=>"Classic"),n=X(this.group)??r,s=(u,f)=>[u*32,f*32,32,32],o=(u,f)=>{let _=f[0],y=f[1],m=s(_,y),g=m[0],k=m[1],w=m[2],p=m[3];return[u.origin[0]+g,u.origin[1]+k,w,p]},l=(u)=>({kind:"tile",id:`pick.${u.key}`,src:u.src,text:u.name,crop:o(u,[3,3]),hover_crop:o(u,[3,0]),pixelated:!0,width:80,selected:C(u.key,i)}),c=[];{let u=e;if(u!=null)c=L(c,K([{kind:"image",src:u.src,crop:o(u,[7,3]),pixelated:!0,width:96,height:96,text:u.name},js(`Chosen: ${u.name}`),An(u.source)]))}c=L(c,K([Ze("Size","Size in pixels. 32 is the original; other sizes scale its pixels without smoothing.",di("size","",this.$size(),16,128,8))])),c=L(c,K([Ze("Speed","Pixels a tick. 10 is the original (nekoSpeed).",di("speed","",this.$speed(),1,100,1))])),c=L(c,K([Ze("Fps","Framerate of your buddy: ticks a second. 10 is oneko.js's pace; Equicord's CursorBuddy starts at 24.",di("fps","",this.$fps(),1,60,1))])),c=L(c,K([En("Fur Color","Fur hex color for Oneko","colour.fur",this.host.string("fur_color"))])),c=L(c,K([En("Outline Color","Outline hex color for Oneko","colour.outline",this.host.string("outline_color"))])),c=L(c,K([Ps("pet","Petting","It can be petted: it takes clicks on itself.",this.$pet())]));let a=V(S(t),(u)=>{let f=u[1];return tt(f)}).sum();c=L(c,K([Fs("search",`Search ${a} sheets`,this.search)]));let h=this.search.trim().toLowerCase(),d=(u,f)=>{for(let _ of Q(Hn(f,28)))u=L(u,K([Zs(7,V(S(_),(m)=>l(m)))]))};if(Mt(h)){let u=G(V(S(t),(_)=>{let y=_[0];return Z(y)}));c=L(c,K([{kind:"select",id:"group",options:u,value:n}]));let f=G(Jt(S(t),(_)=>{let y=_[0];return C(y,n)}).flat_map((_)=>{let y=_[1];return S(y)}));d(c,f)}else{let u=!1;for(let f of Q(t)){let _=f[0],y=f[1],m=G(Jt(S(y),(g)=>ie(g.name.toLowerCase(),h)));if(!Mt(m))u=!0,c=L(c,K([Hs(_)])),d(c,m)}if(!u)c=L(c,K([Ws("search","No sheet is called that","Try another name.")]))}c=L(c,K([An("Each sheet's source and licence: sheets/LICENSE-sheets.txt in the plugin. Your own sheet: replace sheets/custom.png with a 256 x 128 PNG in the same layout.")])),Ks("settings.page",Bs(c))}$draw(){let t=this.neko;if(t==null)return;let i=t,e=this.$size(),r;if(i.$asleep())r=Math.max(Math.trunc(this.$fps()/2),1);else r=this.$fps();let n={id:"neko",image:this.sheet,x:i.x-e/2,y:i.y-e/2,width:e,height:e,crop:[j(this.origin[0])-i.sprite[0]*32,j(this.origin[1])-i.sprite[1]*32,32,32],clickable:this.$pet()};J("overlay.set",{sprites:[n],fps:r})}$activate(t,i){this.host.load(Is);for(let r of Q(["size","speed","pet"])){let n=r;{let s,o;if((s=Jt(this.host.get(n),(l)=>l!=null),s!=null)&&(o=s,!0)){if(C(this.host.setting(n),this.host.default_of(n)))this.host.set(n,o);this.host.remove(n)}}}this.$choose_sheet(),this.$draw_page();let e=zs();this.neko=Nn.new_(e,this.$speed()),this.$draw();return}$answered(t){let i=this.host.absorb(t),e=i.touched();for(let r of Q(i.replies)){let n=r[0],s=r[1];this.$reply(n,s)}if(e){this.$choose_sheet(),this.$draw_page();let r=this.$speed();{let n,s;if((n=this.neko,n!=null)&&(s=n,!0))s.speed=r}this.$draw()}}$input(t,i){let e=i;if(e?.kind==="overlay_frame"){let{at_ms:r,pointer:n,width:s,height:o}=e;{let l=Eh(this.$fps()),c=this.neko;if(c==null)return;let a=c;{let u,f,_;if((u=n,u!=null)&&(f=u[0],!0)&&(_=u[1],!0))a.mouse_x=f,a.mouse_y=_}let h=this.due_ms??r+l,d=0;while(r>=h&&d<10)a.$frame(s,o),h+=l,d+=1;if(r>=h)h=r+l;this.due_ms=h,this.$draw()}}else if(e?.kind==="widget"&&(()=>{let{slot:r,id:n,value:s}=e;return C(r,"settings.page")})()){let{slot:r,id:n,value:s}=e;{let o=Z(n);if(o==="group")this.group=s;else if(o==="size"||o==="speed"||o==="fps"){let l,c;if((l=zn(s.trim()),!Dt(l))&&(c=l,!0)){this.host.set(n,j(Math.round(c)));let a=this.$speed();{let h,d;if((h=this.neko,h!=null)&&(d=h,!0))d.speed=a}this.$draw()}}else if(o==="pet")this.host.set("pet",C(s,"true")),this.$draw();else if(o==="colour.fur"||o==="colour.outline"){let l=_i(s);if(l!=null){let c;if(C(n,"colour.fur"))c="fur_color";else c="outline_color";this.host.set(c,l),this.$choose_sheet(),this.$draw()}}else if(o==="search")this.search=s;else{let l=ht(n,"pick.");if(l!=null)this.host.put("picked",l),this.$choose_sheet(),this.$draw()}}this.$draw_page()}else if(e?.kind==="overlay_click"){{let r,n;if((r=this.neko,r!=null)&&(n=r,!0))n.$reset_idle_animation(),n.idle_time=0,n.$set_sprite("alert",0)}this.$draw()}}}var On=new Xs;Un({activate(t){On.$activate({},t)},input(t){On.$input(t,t)},event(t){if(t.results.length)On.$answered(t)}});})();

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
