(()=>{var p=(t)=>yapfast.register(t),m=(t,...o)=>yapfast.call(t,...o);function a(t,o){let e=m("settings.get",{key:t});return e!=="unsupported"&&"ok"in e&&typeof e.ok===typeof o?e.ok:o}function u(t,o){let e=(o?t.replaceAll("\t","    "):t).split(`
`),n=1/0;for(let r of e){if(!r.trim())continue;if(n=Math.min(n,r.search(/[^ ]/)),n===0)break}if(!Number.isFinite(n)||!n)return e.join(`
`);let s=" ".repeat(n);return e.map((r)=>r.startsWith(s)?r.slice(n):r.replace(/^ +/,"")).join(`
`)}function g(t,o,e){return t.replace(/```([\s\S]*?)```/g,(n,s)=>{let r=s.indexOf(`
`);if(r<0)return n;let f=s.slice(0,r+1),i=s.slice(r+1),c=i.lastIndexOf(`
`),l=c>=0&&!i.slice(c+1).trim(),d=u(l?i.slice(0,c):i,o);if(e)d=d.replace(/^[\r\n]+|[\r\n]+$/g,"");return"```"+f+d+(l?`
`:"")+"```"})}p({hook({hook:t,subject:o}){if(t!=="message_pre_send"&&!(t==="message_pre_edit"&&a("edits",!0)))return"unchanged";let{draft:e}=o,n=g(e.body,a("tabs",!0),a("trim_blank",!1));return n===e.body?"unchanged":{changed:{draft:{...e,body:n}}}}});})();
