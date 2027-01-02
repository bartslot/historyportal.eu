(function(){"use strict";function Re(p){for(let t=p.length-1;t>=0;--t)if(p[t]>=65535)return!0;return!1}function ue(p){return document.createElementNS("http://www.w3.org/1999/xhtml",p)}function xe(p){const t=p[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=p[1];e&&e.isStackTrace?p[0]+=" "+e.getLocation():p[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return p}function Z(...p){p=xe(p);const t="THREE."+p.shift();{const e=p[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...p)}}function ct(...p){p=xe(p);const t="THREE."+p.shift();{const e=p[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...p)}}class te{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const s=this._listeners;s[t]===void 0&&(s[t]=[]),s[t].indexOf(e)===-1&&s[t].push(e)}hasEventListener(t,e){const s=this._listeners;return s===void 0?!1:s[t]!==void 0&&s[t].indexOf(e)!==-1}removeEventListener(t,e){const s=this._listeners;if(s===void 0)return;const o=s[t];if(o!==void 0){const a=o.indexOf(e);a!==-1&&o.splice(a,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const s=e[t.type];if(s!==void 0){t.target=this;const o=s.slice(0);for(let a=0,h=o.length;a<h;a++)o[a].call(this,t);t.target=null}}}const I=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];function Ht(){const p=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,s=Math.random()*4294967295|0;return(I[p&255]+I[p>>8&255]+I[p>>16&255]+I[p>>24&255]+"-"+I[t&255]+I[t>>8&255]+"-"+I[t>>16&15|64]+I[t>>24&255]+"-"+I[e&63|128]+I[e>>8&255]+"-"+I[e>>16&255]+I[e>>24&255]+I[s&255]+I[s>>8&255]+I[s>>16&255]+I[s>>24&255]).toLowerCase()}function E(p,t,e){return Math.max(t,Math.min(e,p))}function Ft(p,t){switch(t.constructor){case Float32Array:return p;case Uint32Array:return p/4294967295;case Uint16Array:return p/65535;case Uint8Array:return p/255;case Int32Array:return Math.max(p/2147483647,-1);case Int16Array:return Math.max(p/32767,-1);case Int8Array:return Math.max(p/127,-1);default:throw new Error("Invalid component type.")}}function U(p,t){switch(t.constructor){case Float32Array:return p;case Uint32Array:return Math.round(p*4294967295);case Uint16Array:return Math.round(p*65535);case Uint8Array:return Math.round(p*255);case Int32Array:return Math.round(p*2147483647);case Int16Array:return Math.round(p*32767);case Int8Array:return Math.round(p*127);default:throw new Error("Invalid component type.")}}class Q{constructor(t=0,e=0){Q.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,s=this.y,o=t.elements;return this.x=o[0]*e+o[3]*s+o[6],this.y=o[1]*e+o[4]*s+o[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=E(this.x,t.x,e.x),this.y=E(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=E(this.x,t,e),this.y=E(this.y,t,e),this}clampLength(t,e){const s=this.length();return this.divideScalar(s||1).multiplyScalar(E(s,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const s=this.dot(t)/e;return Math.acos(E(s,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,s=this.y-t.y;return e*e+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,s){return this.x=t.x+(e.x-t.x)*s,this.y=t.y+(e.y-t.y)*s,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const s=Math.cos(e),o=Math.sin(e),a=this.x-t.x,h=this.y-t.y;return this.x=a*s-h*o+t.x,this.y=a*o+h*s+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ct{constructor(t=0,e=0,s=0,o=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=s,this._w=o}static slerpFlat(t,e,s,o,a,h,i){let l=s[o+0],n=s[o+1],r=s[o+2],c=s[o+3],d=a[h+0],f=a[h+1],m=a[h+2],u=a[h+3];if(c!==u||l!==d||n!==f||r!==m){let x=l*d+n*f+r*m+c*u;x<0&&(d=-d,f=-f,m=-m,u=-u,x=-x);let y=1-i;if(x<.9995){const b=Math.acos(x),v=Math.sin(b);y=Math.sin(y*b)/v,i=Math.sin(i*b)/v,l=l*y+d*i,n=n*y+f*i,r=r*y+m*i,c=c*y+u*i}else{l=l*y+d*i,n=n*y+f*i,r=r*y+m*i,c=c*y+u*i;const b=1/Math.sqrt(l*l+n*n+r*r+c*c);l*=b,n*=b,r*=b,c*=b}}t[e]=l,t[e+1]=n,t[e+2]=r,t[e+3]=c}static multiplyQuaternionsFlat(t,e,s,o,a,h){const i=s[o],l=s[o+1],n=s[o+2],r=s[o+3],c=a[h],d=a[h+1],f=a[h+2],m=a[h+3];return t[e]=i*m+r*c+l*f-n*d,t[e+1]=l*m+r*d+n*c-i*f,t[e+2]=n*m+r*f+i*d-l*c,t[e+3]=r*m-i*c-l*d-n*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,s,o){return this._x=t,this._y=e,this._z=s,this._w=o,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const s=t._x,o=t._y,a=t._z,h=t._order,i=Math.cos,l=Math.sin,n=i(s/2),r=i(o/2),c=i(a/2),d=l(s/2),f=l(o/2),m=l(a/2);switch(h){case"XYZ":this._x=d*r*c+n*f*m,this._y=n*f*c-d*r*m,this._z=n*r*m+d*f*c,this._w=n*r*c-d*f*m;break;case"YXZ":this._x=d*r*c+n*f*m,this._y=n*f*c-d*r*m,this._z=n*r*m-d*f*c,this._w=n*r*c+d*f*m;break;case"ZXY":this._x=d*r*c-n*f*m,this._y=n*f*c+d*r*m,this._z=n*r*m+d*f*c,this._w=n*r*c-d*f*m;break;case"ZYX":this._x=d*r*c-n*f*m,this._y=n*f*c+d*r*m,this._z=n*r*m-d*f*c,this._w=n*r*c+d*f*m;break;case"YZX":this._x=d*r*c+n*f*m,this._y=n*f*c+d*r*m,this._z=n*r*m-d*f*c,this._w=n*r*c-d*f*m;break;case"XZY":this._x=d*r*c-n*f*m,this._y=n*f*c-d*r*m,this._z=n*r*m+d*f*c,this._w=n*r*c+d*f*m;break;default:Z("Quaternion: .setFromEuler() encountered an unknown order: "+h)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const s=e/2,o=Math.sin(s);return this._x=t.x*o,this._y=t.y*o,this._z=t.z*o,this._w=Math.cos(s),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,s=e[0],o=e[4],a=e[8],h=e[1],i=e[5],l=e[9],n=e[2],r=e[6],c=e[10],d=s+i+c;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(r-l)*f,this._y=(a-n)*f,this._z=(h-o)*f}else if(s>i&&s>c){const f=2*Math.sqrt(1+s-i-c);this._w=(r-l)/f,this._x=.25*f,this._y=(o+h)/f,this._z=(a+n)/f}else if(i>c){const f=2*Math.sqrt(1+i-s-c);this._w=(a-n)/f,this._x=(o+h)/f,this._y=.25*f,this._z=(l+r)/f}else{const f=2*Math.sqrt(1+c-s-i);this._w=(h-o)/f,this._x=(a+n)/f,this._y=(l+r)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let s=t.dot(e)+1;return s<1e-8?(s=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=s):(this._x=0,this._y=-t.z,this._z=t.y,this._w=s)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=s),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(E(this.dot(t),-1,1)))}rotateTowards(t,e){const s=this.angleTo(t);if(s===0)return this;const o=Math.min(1,e/s);return this.slerp(t,o),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const s=t._x,o=t._y,a=t._z,h=t._w,i=e._x,l=e._y,n=e._z,r=e._w;return this._x=s*r+h*i+o*n-a*l,this._y=o*r+h*l+a*i-s*n,this._z=a*r+h*n+s*l-o*i,this._w=h*r-s*i-o*l-a*n,this._onChangeCallback(),this}slerp(t,e){let s=t._x,o=t._y,a=t._z,h=t._w,i=this.dot(t);i<0&&(s=-s,o=-o,a=-a,h=-h,i=-i);let l=1-e;if(i<.9995){const n=Math.acos(i),r=Math.sin(n);l=Math.sin(l*n)/r,e=Math.sin(e*n)/r,this._x=this._x*l+s*e,this._y=this._y*l+o*e,this._z=this._z*l+a*e,this._w=this._w*l+h*e,this._onChangeCallback()}else this._x=this._x*l+s*e,this._y=this._y*l+o*e,this._z=this._z*l+a*e,this._w=this._w*l+h*e,this.normalize();return this}slerpQuaternions(t,e,s){return this.copy(t).slerp(e,s)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),s=Math.random(),o=Math.sqrt(1-s),a=Math.sqrt(s);return this.set(o*Math.sin(t),o*Math.cos(t),a*Math.sin(e),a*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class M{constructor(t=0,e=0,s=0){M.prototype.isVector3=!0,this.x=t,this.y=e,this.z=s}set(t,e,s){return s===void 0&&(s=this.z),this.x=t,this.y=e,this.z=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ye.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ye.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,s=this.y,o=this.z,a=t.elements;return this.x=a[0]*e+a[3]*s+a[6]*o,this.y=a[1]*e+a[4]*s+a[7]*o,this.z=a[2]*e+a[5]*s+a[8]*o,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,s=this.y,o=this.z,a=t.elements,h=1/(a[3]*e+a[7]*s+a[11]*o+a[15]);return this.x=(a[0]*e+a[4]*s+a[8]*o+a[12])*h,this.y=(a[1]*e+a[5]*s+a[9]*o+a[13])*h,this.z=(a[2]*e+a[6]*s+a[10]*o+a[14])*h,this}applyQuaternion(t){const e=this.x,s=this.y,o=this.z,a=t.x,h=t.y,i=t.z,l=t.w,n=2*(h*o-i*s),r=2*(i*e-a*o),c=2*(a*s-h*e);return this.x=e+l*n+h*c-i*r,this.y=s+l*r+i*n-a*c,this.z=o+l*c+a*r-h*n,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,s=this.y,o=this.z,a=t.elements;return this.x=a[0]*e+a[4]*s+a[8]*o,this.y=a[1]*e+a[5]*s+a[9]*o,this.z=a[2]*e+a[6]*s+a[10]*o,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=E(this.x,t.x,e.x),this.y=E(this.y,t.y,e.y),this.z=E(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=E(this.x,t,e),this.y=E(this.y,t,e),this.z=E(this.z,t,e),this}clampLength(t,e){const s=this.length();return this.divideScalar(s||1).multiplyScalar(E(s,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,s){return this.x=t.x+(e.x-t.x)*s,this.y=t.y+(e.y-t.y)*s,this.z=t.z+(e.z-t.z)*s,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const s=t.x,o=t.y,a=t.z,h=e.x,i=e.y,l=e.z;return this.x=o*l-a*i,this.y=a*h-s*l,this.z=s*i-o*h,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const s=t.dot(this)/e;return this.copy(t).multiplyScalar(s)}projectOnPlane(t){return ee.copy(this).projectOnVector(t),this.sub(ee)}reflect(t){return this.sub(ee.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const s=this.dot(t)/e;return Math.acos(E(s,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,s=this.y-t.y,o=this.z-t.z;return e*e+s*s+o*o}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,s){const o=Math.sin(e)*t;return this.x=o*Math.sin(s),this.y=Math.cos(e)*t,this.z=o*Math.cos(s),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,s){return this.x=t*Math.sin(e),this.y=s,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),s=this.setFromMatrixColumn(t,1).length(),o=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=s,this.z=o,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,s=Math.sqrt(1-e*e);return this.x=s*Math.cos(t),this.y=e,this.z=s*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ee=new M,ye=new Ct;class Mt{constructor(t,e,s,o,a,h,i,l,n){Mt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,s,o,a,h,i,l,n)}set(t,e,s,o,a,h,i,l,n){const r=this.elements;return r[0]=t,r[1]=o,r[2]=i,r[3]=e,r[4]=a,r[5]=l,r[6]=s,r[7]=h,r[8]=n,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,s=t.elements;return e[0]=s[0],e[1]=s[1],e[2]=s[2],e[3]=s[3],e[4]=s[4],e[5]=s[5],e[6]=s[6],e[7]=s[7],e[8]=s[8],this}extractBasis(t,e,s){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),s.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const s=t.elements,o=e.elements,a=this.elements,h=s[0],i=s[3],l=s[6],n=s[1],r=s[4],c=s[7],d=s[2],f=s[5],m=s[8],u=o[0],x=o[3],y=o[6],b=o[1],v=o[4],_=o[7],A=o[2],P=o[5],W=o[8];return a[0]=h*u+i*b+l*A,a[3]=h*x+i*v+l*P,a[6]=h*y+i*_+l*W,a[1]=n*u+r*b+c*A,a[4]=n*x+r*v+c*P,a[7]=n*y+r*_+c*W,a[2]=d*u+f*b+m*A,a[5]=d*x+f*v+m*P,a[8]=d*y+f*_+m*W,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],s=t[1],o=t[2],a=t[3],h=t[4],i=t[5],l=t[6],n=t[7],r=t[8];return e*h*r-e*i*n-s*a*r+s*i*l+o*a*n-o*h*l}invert(){const t=this.elements,e=t[0],s=t[1],o=t[2],a=t[3],h=t[4],i=t[5],l=t[6],n=t[7],r=t[8],c=r*h-i*n,d=i*l-r*a,f=n*a-h*l,m=e*c+s*d+o*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const u=1/m;return t[0]=c*u,t[1]=(o*n-r*s)*u,t[2]=(i*s-o*h)*u,t[3]=d*u,t[4]=(r*e-o*l)*u,t[5]=(o*a-i*e)*u,t[6]=f*u,t[7]=(s*l-n*e)*u,t[8]=(h*e-s*a)*u,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,s,o,a,h,i){const l=Math.cos(a),n=Math.sin(a);return this.set(s*l,s*n,-s*(l*h+n*i)+h+t,-o*n,o*l,-o*(-n*h+l*i)+i+e,0,0,1),this}scale(t,e){return this.premultiply(se.makeScale(t,e)),this}rotate(t){return this.premultiply(se.makeRotation(-t)),this}translate(t,e){return this.premultiply(se.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),s=Math.sin(t);return this.set(e,-s,0,s,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,s=t.elements;for(let o=0;o<9;o++)if(e[o]!==s[o])return!1;return!0}fromArray(t,e=0){for(let s=0;s<9;s++)this.elements[s]=t[s+e];return this}toArray(t=[],e=0){const s=this.elements;return t[e]=s[0],t[e+1]=s[1],t[e+2]=s[2],t[e+3]=s[3],t[e+4]=s[4],t[e+5]=s[5],t[e+6]=s[6],t[e+7]=s[7],t[e+8]=s[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const se=new Mt;function oe(p){return p<.04045?p*.0773993808:Math.pow(p*.9478672986+.0521327014,2.4)}let _t;class Te{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let s;if(t instanceof HTMLCanvasElement)s=t;else{_t===void 0&&(_t=ue("canvas")),_t.width=t.width,_t.height=t.height;const o=_t.getContext("2d");t instanceof ImageData?o.putImageData(t,0,0):o.drawImage(t,0,0,t.width,t.height),s=_t}return s.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=ue("canvas");e.width=t.width,e.height=t.height;const s=e.getContext("2d");s.drawImage(t,0,0,t.width,t.height);const o=s.getImageData(0,0,t.width,t.height),a=o.data;for(let h=0;h<a.length;h++)a[h]=oe(a[h]/255)*255;return s.putImageData(o,0,0),e}else if(t.data){const e=t.data.slice(0);for(let s=0;s<e.length;s++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[s]=Math.floor(oe(e[s]/255)*255):e[s]=oe(e[s]);return{data:e,width:t.width,height:t.height}}else return Z("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Fe=0;class Ce{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Fe++}),this.uuid=Ht(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const s={uuid:this.uuid,url:""},o=this.data;if(o!==null){let a;if(Array.isArray(o)){a=[];for(let h=0,i=o.length;h<i;h++)o[h].isDataTexture?a.push(ae(o[h].image)):a.push(ae(o[h]))}else a=ae(o);s.url=a}return e||(t.images[this.uuid]=s),s}}function ae(p){return typeof HTMLImageElement<"u"&&p instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&p instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&p instanceof ImageBitmap?Te.getDataURL(p):p.data?{data:Array.from(p.data),width:p.width,height:p.height,type:p.data.constructor.name}:(Z("Texture: Unable to serialize Texture."),{})}let Ee=0;const ie=new M;class ft extends te{constructor(t=ft.DEFAULT_IMAGE,e=ft.DEFAULT_MAPPING,s=1001,o=1001,a=1006,h=1008,i=1023,l=1009,n=ft.DEFAULT_ANISOTROPY,r=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ee++}),this.uuid=Ht(),this.name="",this.source=new Ce(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=s,this.wrapT=o,this.magFilter=a,this.minFilter=h,this.anisotropy=n,this.format=i,this.internalFormat=null,this.type=l,this.offset=new Q(0,0),this.repeat=new Q(1,1),this.center=new Q(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Mt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=r,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(ie).x}get height(){return this.source.getSize(ie).y}get depth(){return this.source.getSize(ie).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const s=t[e];if(s===void 0){Z(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const o=this[e];if(o===void 0){Z(`Texture.setValues(): property '${e}' does not exist.`);continue}o&&s&&o.isVector2&&s.isVector2||o&&s&&o.isVector3&&s.isVector3||o&&s&&o.isMatrix3&&s.isMatrix3?o.copy(s):this[e]=s}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const s={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(s.userData=this.userData),e||(t.textures[this.uuid]=s),s}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==300)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case 1e3:t.x=t.x-Math.floor(t.x);break;case 1001:t.x=t.x<0?0:1;break;case 1002:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case 1e3:t.y=t.y-Math.floor(t.y);break;case 1001:t.y=t.y<0?0:1;break;case 1002:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}ft.DEFAULT_IMAGE=null,ft.DEFAULT_MAPPING=300,ft.DEFAULT_ANISOTROPY=1;class Y{constructor(t,e,s,o,a,h,i,l,n,r,c,d,f,m,u,x){Y.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,s,o,a,h,i,l,n,r,c,d,f,m,u,x)}set(t,e,s,o,a,h,i,l,n,r,c,d,f,m,u,x){const y=this.elements;return y[0]=t,y[4]=e,y[8]=s,y[12]=o,y[1]=a,y[5]=h,y[9]=i,y[13]=l,y[2]=n,y[6]=r,y[10]=c,y[14]=d,y[3]=f,y[7]=m,y[11]=u,y[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Y().fromArray(this.elements)}copy(t){const e=this.elements,s=t.elements;return e[0]=s[0],e[1]=s[1],e[2]=s[2],e[3]=s[3],e[4]=s[4],e[5]=s[5],e[6]=s[6],e[7]=s[7],e[8]=s[8],e[9]=s[9],e[10]=s[10],e[11]=s[11],e[12]=s[12],e[13]=s[13],e[14]=s[14],e[15]=s[15],this}copyPosition(t){const e=this.elements,s=t.elements;return e[12]=s[12],e[13]=s[13],e[14]=s[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,s){return this.determinant()===0?(t.set(1,0,0),e.set(0,1,0),s.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),s.setFromMatrixColumn(this,2),this)}makeBasis(t,e,s){return this.set(t.x,e.x,s.x,0,t.y,e.y,s.y,0,t.z,e.z,s.z,0,0,0,0,1),this}extractRotation(t){if(t.determinant()===0)return this.identity();const e=this.elements,s=t.elements,o=1/zt.setFromMatrixColumn(t,0).length(),a=1/zt.setFromMatrixColumn(t,1).length(),h=1/zt.setFromMatrixColumn(t,2).length();return e[0]=s[0]*o,e[1]=s[1]*o,e[2]=s[2]*o,e[3]=0,e[4]=s[4]*a,e[5]=s[5]*a,e[6]=s[6]*a,e[7]=0,e[8]=s[8]*h,e[9]=s[9]*h,e[10]=s[10]*h,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,s=t.x,o=t.y,a=t.z,h=Math.cos(s),i=Math.sin(s),l=Math.cos(o),n=Math.sin(o),r=Math.cos(a),c=Math.sin(a);if(t.order==="XYZ"){const d=h*r,f=h*c,m=i*r,u=i*c;e[0]=l*r,e[4]=-l*c,e[8]=n,e[1]=f+m*n,e[5]=d-u*n,e[9]=-i*l,e[2]=u-d*n,e[6]=m+f*n,e[10]=h*l}else if(t.order==="YXZ"){const d=l*r,f=l*c,m=n*r,u=n*c;e[0]=d+u*i,e[4]=m*i-f,e[8]=h*n,e[1]=h*c,e[5]=h*r,e[9]=-i,e[2]=f*i-m,e[6]=u+d*i,e[10]=h*l}else if(t.order==="ZXY"){const d=l*r,f=l*c,m=n*r,u=n*c;e[0]=d-u*i,e[4]=-h*c,e[8]=m+f*i,e[1]=f+m*i,e[5]=h*r,e[9]=u-d*i,e[2]=-h*n,e[6]=i,e[10]=h*l}else if(t.order==="ZYX"){const d=h*r,f=h*c,m=i*r,u=i*c;e[0]=l*r,e[4]=m*n-f,e[8]=d*n+u,e[1]=l*c,e[5]=u*n+d,e[9]=f*n-m,e[2]=-n,e[6]=i*l,e[10]=h*l}else if(t.order==="YZX"){const d=h*l,f=h*n,m=i*l,u=i*n;e[0]=l*r,e[4]=u-d*c,e[8]=m*c+f,e[1]=c,e[5]=h*r,e[9]=-i*r,e[2]=-n*r,e[6]=f*c+m,e[10]=d-u*c}else if(t.order==="XZY"){const d=h*l,f=h*n,m=i*l,u=i*n;e[0]=l*r,e[4]=-c,e[8]=n*r,e[1]=d*c+u,e[5]=h*r,e[9]=f*c-m,e[2]=m*c-f,e[6]=i*r,e[10]=u*c+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Oe,t,Be)}lookAt(t,e,s){const o=this.elements;return D.subVectors(t,e),D.lengthSq()===0&&(D.z=1),D.normalize(),it.crossVectors(s,D),it.lengthSq()===0&&(Math.abs(s.z)===1?D.x+=1e-4:D.z+=1e-4,D.normalize(),it.crossVectors(s,D)),it.normalize(),Dt.crossVectors(D,it),o[0]=it.x,o[4]=Dt.x,o[8]=D.x,o[1]=it.y,o[5]=Dt.y,o[9]=D.y,o[2]=it.z,o[6]=Dt.z,o[10]=D.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const s=t.elements,o=e.elements,a=this.elements,h=s[0],i=s[4],l=s[8],n=s[12],r=s[1],c=s[5],d=s[9],f=s[13],m=s[2],u=s[6],x=s[10],y=s[14],b=s[3],v=s[7],_=s[11],A=s[15],P=o[0],W=o[4],S=o[8],w=o[12],z=o[1],g=o[5],k=o[9],q=o[13],F=o[2],R=o[6],H=o[10],J=o[14],gt=o[3],bt=o[7],kt=o[11],Qt=o[15];return a[0]=h*P+i*z+l*F+n*gt,a[4]=h*W+i*g+l*R+n*bt,a[8]=h*S+i*k+l*H+n*kt,a[12]=h*w+i*q+l*J+n*Qt,a[1]=r*P+c*z+d*F+f*gt,a[5]=r*W+c*g+d*R+f*bt,a[9]=r*S+c*k+d*H+f*kt,a[13]=r*w+c*q+d*J+f*Qt,a[2]=m*P+u*z+x*F+y*gt,a[6]=m*W+u*g+x*R+y*bt,a[10]=m*S+u*k+x*H+y*kt,a[14]=m*w+u*q+x*J+y*Qt,a[3]=b*P+v*z+_*F+A*gt,a[7]=b*W+v*g+_*R+A*bt,a[11]=b*S+v*k+_*H+A*kt,a[15]=b*w+v*q+_*J+A*Qt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],s=t[4],o=t[8],a=t[12],h=t[1],i=t[5],l=t[9],n=t[13],r=t[2],c=t[6],d=t[10],f=t[14],m=t[3],u=t[7],x=t[11],y=t[15],b=l*f-n*d,v=i*f-n*c,_=i*d-l*c,A=h*f-n*r,P=h*d-l*r,W=h*c-i*r;return e*(u*b-x*v+y*_)-s*(m*b-x*A+y*P)+o*(m*v-u*A+y*W)-a*(m*_-u*P+x*W)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,s){const o=this.elements;return t.isVector3?(o[12]=t.x,o[13]=t.y,o[14]=t.z):(o[12]=t,o[13]=e,o[14]=s),this}invert(){const t=this.elements,e=t[0],s=t[1],o=t[2],a=t[3],h=t[4],i=t[5],l=t[6],n=t[7],r=t[8],c=t[9],d=t[10],f=t[11],m=t[12],u=t[13],x=t[14],y=t[15],b=e*i-s*h,v=e*l-o*h,_=e*n-a*h,A=s*l-o*i,P=s*n-a*i,W=o*n-a*l,S=r*u-c*m,w=r*x-d*m,z=r*y-f*m,g=c*x-d*u,k=c*y-f*u,q=d*y-f*x,F=b*q-v*k+_*g+A*z-P*w+W*S;if(F===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const R=1/F;return t[0]=(i*q-l*k+n*g)*R,t[1]=(o*k-s*q-a*g)*R,t[2]=(u*W-x*P+y*A)*R,t[3]=(d*P-c*W-f*A)*R,t[4]=(l*z-h*q-n*w)*R,t[5]=(e*q-o*z+a*w)*R,t[6]=(x*_-m*W-y*v)*R,t[7]=(r*W-d*_+f*v)*R,t[8]=(h*k-i*z+n*S)*R,t[9]=(s*z-e*k-a*S)*R,t[10]=(m*P-u*_+y*b)*R,t[11]=(c*_-r*P-f*b)*R,t[12]=(i*w-h*g-l*S)*R,t[13]=(e*g-s*w+o*S)*R,t[14]=(u*v-m*A-x*b)*R,t[15]=(r*A-c*v+d*b)*R,this}scale(t){const e=this.elements,s=t.x,o=t.y,a=t.z;return e[0]*=s,e[4]*=o,e[8]*=a,e[1]*=s,e[5]*=o,e[9]*=a,e[2]*=s,e[6]*=o,e[10]*=a,e[3]*=s,e[7]*=o,e[11]*=a,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],s=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],o=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,s,o))}makeTranslation(t,e,s){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,s,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),s=Math.sin(t);return this.set(1,0,0,0,0,e,-s,0,0,s,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),s=Math.sin(t);return this.set(e,0,s,0,0,1,0,0,-s,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),s=Math.sin(t);return this.set(e,-s,0,0,s,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const s=Math.cos(e),o=Math.sin(e),a=1-s,h=t.x,i=t.y,l=t.z,n=a*h,r=a*i;return this.set(n*h+s,n*i-o*l,n*l+o*i,0,n*i+o*l,r*i+s,r*l-o*h,0,n*l-o*i,r*l+o*h,a*l*l+s,0,0,0,0,1),this}makeScale(t,e,s){return this.set(t,0,0,0,0,e,0,0,0,0,s,0,0,0,0,1),this}makeShear(t,e,s,o,a,h){return this.set(1,s,a,0,t,1,h,0,e,o,1,0,0,0,0,1),this}compose(t,e,s){const o=this.elements,a=e._x,h=e._y,i=e._z,l=e._w,n=a+a,r=h+h,c=i+i,d=a*n,f=a*r,m=a*c,u=h*r,x=h*c,y=i*c,b=l*n,v=l*r,_=l*c,A=s.x,P=s.y,W=s.z;return o[0]=(1-(u+y))*A,o[1]=(f+_)*A,o[2]=(m-v)*A,o[3]=0,o[4]=(f-_)*P,o[5]=(1-(d+y))*P,o[6]=(x+b)*P,o[7]=0,o[8]=(m+v)*W,o[9]=(x-b)*W,o[10]=(1-(d+u))*W,o[11]=0,o[12]=t.x,o[13]=t.y,o[14]=t.z,o[15]=1,this}decompose(t,e,s){const o=this.elements;t.x=o[12],t.y=o[13],t.z=o[14];const a=this.determinant();if(a===0)return s.set(1,1,1),e.identity(),this;let h=zt.set(o[0],o[1],o[2]).length();const i=zt.set(o[4],o[5],o[6]).length(),l=zt.set(o[8],o[9],o[10]).length();a<0&&(h=-h),X.copy(this);const n=1/h,r=1/i,c=1/l;return X.elements[0]*=n,X.elements[1]*=n,X.elements[2]*=n,X.elements[4]*=r,X.elements[5]*=r,X.elements[6]*=r,X.elements[8]*=c,X.elements[9]*=c,X.elements[10]*=c,e.setFromRotationMatrix(X),s.x=h,s.y=i,s.z=l,this}makePerspective(t,e,s,o,a,h,i=2e3,l=!1){const n=this.elements,r=2*a/(e-t),c=2*a/(s-o),d=(e+t)/(e-t),f=(s+o)/(s-o);let m,u;if(l)m=a/(h-a),u=h*a/(h-a);else if(i===2e3)m=-(h+a)/(h-a),u=-2*h*a/(h-a);else if(i===2001)m=-h/(h-a),u=-h*a/(h-a);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+i);return n[0]=r,n[4]=0,n[8]=d,n[12]=0,n[1]=0,n[5]=c,n[9]=f,n[13]=0,n[2]=0,n[6]=0,n[10]=m,n[14]=u,n[3]=0,n[7]=0,n[11]=-1,n[15]=0,this}makeOrthographic(t,e,s,o,a,h,i=2e3,l=!1){const n=this.elements,r=2/(e-t),c=2/(s-o),d=-(e+t)/(e-t),f=-(s+o)/(s-o);let m,u;if(l)m=1/(h-a),u=h/(h-a);else if(i===2e3)m=-2/(h-a),u=-(h+a)/(h-a);else if(i===2001)m=-1/(h-a),u=-a/(h-a);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+i);return n[0]=r,n[4]=0,n[8]=0,n[12]=d,n[1]=0,n[5]=c,n[9]=0,n[13]=f,n[2]=0,n[6]=0,n[10]=m,n[14]=u,n[3]=0,n[7]=0,n[11]=0,n[15]=1,this}equals(t){const e=this.elements,s=t.elements;for(let o=0;o<16;o++)if(e[o]!==s[o])return!1;return!0}fromArray(t,e=0){for(let s=0;s<16;s++)this.elements[s]=t[s+e];return this}toArray(t=[],e=0){const s=this.elements;return t[e]=s[0],t[e+1]=s[1],t[e+2]=s[2],t[e+3]=s[3],t[e+4]=s[4],t[e+5]=s[5],t[e+6]=s[6],t[e+7]=s[7],t[e+8]=s[8],t[e+9]=s[9],t[e+10]=s[10],t[e+11]=s[11],t[e+12]=s[12],t[e+13]=s[13],t[e+14]=s[14],t[e+15]=s[15],t}}const zt=new M,X=new Y,Oe=new M(0,0,0),Be=new M(1,1,1),it=new M,Dt=new M,D=new M,we=new Y,ve=new Ct;class jt{constructor(t=0,e=0,s=0,o=jt.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=s,this._order=o}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,s,o=this._order){return this._x=t,this._y=e,this._z=s,this._order=o,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,s=!0){const o=t.elements,a=o[0],h=o[4],i=o[8],l=o[1],n=o[5],r=o[9],c=o[2],d=o[6],f=o[10];switch(e){case"XYZ":this._y=Math.asin(E(i,-1,1)),Math.abs(i)<.9999999?(this._x=Math.atan2(-r,f),this._z=Math.atan2(-h,a)):(this._x=Math.atan2(d,n),this._z=0);break;case"YXZ":this._x=Math.asin(-E(r,-1,1)),Math.abs(r)<.9999999?(this._y=Math.atan2(i,f),this._z=Math.atan2(l,n)):(this._y=Math.atan2(-c,a),this._z=0);break;case"ZXY":this._x=Math.asin(E(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-c,f),this._z=Math.atan2(-h,n)):(this._y=0,this._z=Math.atan2(l,a));break;case"ZYX":this._y=Math.asin(-E(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,a)):(this._x=0,this._z=Math.atan2(-h,n));break;case"YZX":this._z=Math.asin(E(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-r,n),this._y=Math.atan2(-c,a)):(this._x=0,this._y=Math.atan2(i,f));break;case"XZY":this._z=Math.asin(-E(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,n),this._y=Math.atan2(i,a)):(this._x=Math.atan2(-r,f),this._y=0);break;default:Z("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,s===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,s){return we.makeRotationFromQuaternion(t),this.setFromRotationMatrix(we,e,s)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ve.setFromEuler(this),this.setFromQuaternion(ve,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}jt.DEFAULT_ORDER="XYZ";class Le{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Ne=0;const ge=new M,At=new Ct,tt=new Y,Vt=new M,Et=new M,Ie=new M,Ue=new Ct,be=new M(1,0,0),ke=new M(0,1,0),Me=new M(0,0,1),_e={type:"added"},He={type:"removed"},qt={type:"childadded",child:null},ne={type:"childremoved",child:null};class nt extends te{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ne++}),this.uuid=Ht(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=nt.DEFAULT_UP.clone();const t=new M,e=new jt,s=new Ct,o=new M(1,1,1);function a(){s.setFromEuler(e,!1)}function h(){e.setFromQuaternion(s,void 0,!1)}e._onChange(a),s._onChange(h),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:s},scale:{configurable:!0,enumerable:!0,value:o},modelViewMatrix:{value:new Y},normalMatrix:{value:new Mt}}),this.matrix=new Y,this.matrixWorld=new Y,this.matrixAutoUpdate=nt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=nt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Le,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return At.setFromAxisAngle(t,e),this.quaternion.multiply(At),this}rotateOnWorldAxis(t,e){return At.setFromAxisAngle(t,e),this.quaternion.premultiply(At),this}rotateX(t){return this.rotateOnAxis(be,t)}rotateY(t){return this.rotateOnAxis(ke,t)}rotateZ(t){return this.rotateOnAxis(Me,t)}translateOnAxis(t,e){return ge.copy(t).applyQuaternion(this.quaternion),this.position.add(ge.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(be,t)}translateY(t){return this.translateOnAxis(ke,t)}translateZ(t){return this.translateOnAxis(Me,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(tt.copy(this.matrixWorld).invert())}lookAt(t,e,s){t.isVector3?Vt.copy(t):Vt.set(t,e,s);const o=this.parent;this.updateWorldMatrix(!0,!1),Et.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?tt.lookAt(Et,Vt,this.up):tt.lookAt(Vt,Et,this.up),this.quaternion.setFromRotationMatrix(tt),o&&(tt.extractRotation(o.matrixWorld),At.setFromRotationMatrix(tt),this.quaternion.premultiply(At.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(ct("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(_e),qt.child=t,this.dispatchEvent(qt),qt.child=null):ct("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let s=0;s<arguments.length;s++)this.remove(arguments[s]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(He),ne.child=t,this.dispatchEvent(ne),ne.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),tt.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),tt.multiply(t.parent.matrixWorld)),t.applyMatrix4(tt),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(_e),qt.child=t,this.dispatchEvent(qt),qt.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let s=0,o=this.children.length;s<o;s++){const h=this.children[s].getObjectByProperty(t,e);if(h!==void 0)return h}}getObjectsByProperty(t,e,s=[]){this[t]===e&&s.push(this);const o=this.children;for(let a=0,h=o.length;a<h;a++)o[a].getObjectsByProperty(t,e,s);return s}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Et,t,Ie),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Et,Ue,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let s=0,o=e.length;s<o;s++)e[s].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let s=0,o=e.length;s<o;s++)e[s].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,s=t.y,o=t.z,a=this.matrix.elements;a[12]+=e-a[0]*e-a[4]*s-a[8]*o,a[13]+=s-a[1]*e-a[5]*s-a[9]*o,a[14]+=o-a[2]*e-a[6]*s-a[10]*o}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let s=0,o=e.length;s<o;s++)e[s].updateMatrixWorld(t)}updateWorldMatrix(t,e){const s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const o=this.children;for(let a=0,h=o.length;a<h;a++)o[a].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",s={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},s.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const o={};o.uuid=this.uuid,o.type=this.type,this.name!==""&&(o.name=this.name),this.castShadow===!0&&(o.castShadow=!0),this.receiveShadow===!0&&(o.receiveShadow=!0),this.visible===!1&&(o.visible=!1),this.frustumCulled===!1&&(o.frustumCulled=!1),this.renderOrder!==0&&(o.renderOrder=this.renderOrder),this.static!==!1&&(o.static=this.static),Object.keys(this.userData).length>0&&(o.userData=this.userData),o.layers=this.layers.mask,o.matrix=this.matrix.toArray(),o.up=this.up.toArray(),this.pivot!==null&&(o.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(o.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(o.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(o.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(o.type="InstancedMesh",o.count=this.count,o.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(o.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(o.type="BatchedMesh",o.perObjectFrustumCulled=this.perObjectFrustumCulled,o.sortObjects=this.sortObjects,o.drawRanges=this._drawRanges,o.reservedRanges=this._reservedRanges,o.geometryInfo=this._geometryInfo.map(i=>({...i,boundingBox:i.boundingBox?i.boundingBox.toJSON():void 0,boundingSphere:i.boundingSphere?i.boundingSphere.toJSON():void 0})),o.instanceInfo=this._instanceInfo.map(i=>({...i})),o.availableInstanceIds=this._availableInstanceIds.slice(),o.availableGeometryIds=this._availableGeometryIds.slice(),o.nextIndexStart=this._nextIndexStart,o.nextVertexStart=this._nextVertexStart,o.geometryCount=this._geometryCount,o.maxInstanceCount=this._maxInstanceCount,o.maxVertexCount=this._maxVertexCount,o.maxIndexCount=this._maxIndexCount,o.geometryInitialized=this._geometryInitialized,o.matricesTexture=this._matricesTexture.toJSON(t),o.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(o.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(o.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(o.boundingBox=this.boundingBox.toJSON()));function a(i,l){return i[l.uuid]===void 0&&(i[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?o.background=this.background.toJSON():this.background.isTexture&&(o.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(o.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){o.geometry=a(t.geometries,this.geometry);const i=this.geometry.parameters;if(i!==void 0&&i.shapes!==void 0){const l=i.shapes;if(Array.isArray(l))for(let n=0,r=l.length;n<r;n++){const c=l[n];a(t.shapes,c)}else a(t.shapes,l)}}if(this.isSkinnedMesh&&(o.bindMode=this.bindMode,o.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(a(t.skeletons,this.skeleton),o.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const i=[];for(let l=0,n=this.material.length;l<n;l++)i.push(a(t.materials,this.material[l]));o.material=i}else o.material=a(t.materials,this.material);if(this.children.length>0){o.children=[];for(let i=0;i<this.children.length;i++)o.children.push(this.children[i].toJSON(t).object)}if(this.animations.length>0){o.animations=[];for(let i=0;i<this.animations.length;i++){const l=this.animations[i];o.animations.push(a(t.animations,l))}}if(e){const i=h(t.geometries),l=h(t.materials),n=h(t.textures),r=h(t.images),c=h(t.shapes),d=h(t.skeletons),f=h(t.animations),m=h(t.nodes);i.length>0&&(s.geometries=i),l.length>0&&(s.materials=l),n.length>0&&(s.textures=n),r.length>0&&(s.images=r),c.length>0&&(s.shapes=c),d.length>0&&(s.skeletons=d),f.length>0&&(s.animations=f),m.length>0&&(s.nodes=m)}return s.object=o,s;function h(i){const l=[];for(const n in i){const r=i[n];delete r.metadata,l.push(r)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),t.pivot!==null&&(this.pivot=t.pivot.clone()),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let s=0;s<t.children.length;s++){const o=t.children[s];this.add(o.clone())}return this}}nt.DEFAULT_UP=new M(0,1,0),nt.DEFAULT_MATRIX_AUTO_UPDATE=!0,nt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class Ot{constructor(t=new M(1/0,1/0,1/0),e=new M(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,s=t.length;e<s;e+=3)this.expandByPoint($.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,s=t.count;e<s;e++)this.expandByPoint($.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,s=t.length;e<s;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const s=$.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(s),this.max.copy(t).add(s),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const s=t.geometry;if(s!==void 0){const a=s.getAttribute("position");if(e===!0&&a!==void 0&&t.isInstancedMesh!==!0)for(let h=0,i=a.count;h<i;h++)t.isMesh===!0?t.getVertexPosition(h,$):$.fromBufferAttribute(a,h),$.applyMatrix4(t.matrixWorld),this.expandByPoint($);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Xt.copy(t.boundingBox)):(s.boundingBox===null&&s.computeBoundingBox(),Xt.copy(s.boundingBox)),Xt.applyMatrix4(t.matrixWorld),this.union(Xt)}const o=t.children;for(let a=0,h=o.length;a<h;a++)this.expandByObject(o[a],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,$),$.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,s;return t.normal.x>0?(e=t.normal.x*this.min.x,s=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,s=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,s+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,s+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,s+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,s+=t.normal.z*this.min.z),e<=-t.constant&&s>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Bt),$t.subVectors(this.max,Bt),St.subVectors(t.a,Bt),Wt.subVectors(t.b,Bt),Pt.subVectors(t.c,Bt),rt.subVectors(Wt,St),ht.subVectors(Pt,Wt),dt.subVectors(St,Pt);let e=[0,-rt.z,rt.y,0,-ht.z,ht.y,0,-dt.z,dt.y,rt.z,0,-rt.x,ht.z,0,-ht.x,dt.z,0,-dt.x,-rt.y,rt.x,0,-ht.y,ht.x,0,-dt.y,dt.x,0];return!re(e,St,Wt,Pt,$t)||(e=[1,0,0,0,1,0,0,0,1],!re(e,St,Wt,Pt,$t))?!1:(Gt.crossVectors(rt,ht),e=[Gt.x,Gt.y,Gt.z],re(e,St,Wt,Pt,$t))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,$).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize($).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(et[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),et[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),et[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),et[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),et[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),et[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),et[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),et[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(et),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const et=[new M,new M,new M,new M,new M,new M,new M,new M],$=new M,Xt=new Ot,St=new M,Wt=new M,Pt=new M,rt=new M,ht=new M,dt=new M,Bt=new M,$t=new M,Gt=new M,pt=new M;function re(p,t,e,s,o){for(let a=0,h=p.length-3;a<=h;a+=3){pt.fromArray(p,a);const i=o.x*Math.abs(pt.x)+o.y*Math.abs(pt.y)+o.z*Math.abs(pt.z),l=t.dot(pt),n=e.dot(pt),r=s.dot(pt);if(Math.max(-Math.max(l,n,r),Math.min(l,n,r))>i)return!1}return!0}const B=new M,Yt=new Q;let De=0;class K{constructor(t,e,s=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:De++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=s,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,s){t*=this.itemSize,s*=e.itemSize;for(let o=0,a=this.itemSize;o<a;o++)this.array[t+o]=e.array[s+o];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,s=this.count;e<s;e++)Yt.fromBufferAttribute(this,e),Yt.applyMatrix3(t),this.setXY(e,Yt.x,Yt.y);else if(this.itemSize===3)for(let e=0,s=this.count;e<s;e++)B.fromBufferAttribute(this,e),B.applyMatrix3(t),this.setXYZ(e,B.x,B.y,B.z);return this}applyMatrix4(t){for(let e=0,s=this.count;e<s;e++)B.fromBufferAttribute(this,e),B.applyMatrix4(t),this.setXYZ(e,B.x,B.y,B.z);return this}applyNormalMatrix(t){for(let e=0,s=this.count;e<s;e++)B.fromBufferAttribute(this,e),B.applyNormalMatrix(t),this.setXYZ(e,B.x,B.y,B.z);return this}transformDirection(t){for(let e=0,s=this.count;e<s;e++)B.fromBufferAttribute(this,e),B.transformDirection(t),this.setXYZ(e,B.x,B.y,B.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let s=this.array[t*this.itemSize+e];return this.normalized&&(s=Ft(s,this.array)),s}setComponent(t,e,s){return this.normalized&&(s=U(s,this.array)),this.array[t*this.itemSize+e]=s,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Ft(e,this.array)),e}setX(t,e){return this.normalized&&(e=U(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Ft(e,this.array)),e}setY(t,e){return this.normalized&&(e=U(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Ft(e,this.array)),e}setZ(t,e){return this.normalized&&(e=U(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Ft(e,this.array)),e}setW(t,e){return this.normalized&&(e=U(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,s){return t*=this.itemSize,this.normalized&&(e=U(e,this.array),s=U(s,this.array)),this.array[t+0]=e,this.array[t+1]=s,this}setXYZ(t,e,s,o){return t*=this.itemSize,this.normalized&&(e=U(e,this.array),s=U(s,this.array),o=U(o,this.array)),this.array[t+0]=e,this.array[t+1]=s,this.array[t+2]=o,this}setXYZW(t,e,s,o,a){return t*=this.itemSize,this.normalized&&(e=U(e,this.array),s=U(s,this.array),o=U(o,this.array),a=U(a,this.array)),this.array[t+0]=e,this.array[t+1]=s,this.array[t+2]=o,this.array[t+3]=a,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==35044&&(t.usage=this.usage),t}}class je extends K{constructor(t,e,s){super(new Uint16Array(t),e,s)}}class Ve extends K{constructor(t,e,s){super(new Uint32Array(t),e,s)}}class Xe extends K{constructor(t,e,s){super(new Float32Array(t),e,s)}}const $e=new Ot,Lt=new M,he=new M;class Ge{constructor(t=new M,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const s=this.center;e!==void 0?s.copy(e):$e.setFromPoints(t).getCenter(s);let o=0;for(let a=0,h=t.length;a<h;a++)o=Math.max(o,s.distanceToSquared(t[a]));return this.radius=Math.sqrt(o),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const s=this.center.distanceToSquared(t);return e.copy(t),s>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Lt.subVectors(t,this.center);const e=Lt.lengthSq();if(e>this.radius*this.radius){const s=Math.sqrt(e),o=(s-this.radius)*.5;this.center.addScaledVector(Lt,o/s),this.radius+=o}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(he.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Lt.copy(t.center).add(he)),this.expandByPoint(Lt.copy(t.center).sub(he))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let Ye=0;const V=new Y,le=new nt,Rt=new M,j=new Ot,Nt=new Ot,N=new M;class ce extends te{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ye++}),this.uuid=Ht(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Re(t)?Ve:je)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,s=0){this.groups.push({start:t,count:e,materialIndex:s})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const s=this.attributes.normal;if(s!==void 0){const a=new Mt().getNormalMatrix(t);s.applyNormalMatrix(a),s.needsUpdate=!0}const o=this.attributes.tangent;return o!==void 0&&(o.transformDirection(t),o.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return V.makeRotationFromQuaternion(t),this.applyMatrix4(V),this}rotateX(t){return V.makeRotationX(t),this.applyMatrix4(V),this}rotateY(t){return V.makeRotationY(t),this.applyMatrix4(V),this}rotateZ(t){return V.makeRotationZ(t),this.applyMatrix4(V),this}translate(t,e,s){return V.makeTranslation(t,e,s),this.applyMatrix4(V),this}scale(t,e,s){return V.makeScale(t,e,s),this.applyMatrix4(V),this}lookAt(t){return le.lookAt(t),le.updateMatrix(),this.applyMatrix4(le.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Rt).negate(),this.translate(Rt.x,Rt.y,Rt.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const s=[];for(let o=0,a=t.length;o<a;o++){const h=t[o];s.push(h.x,h.y,h.z||0)}this.setAttribute("position",new Xe(s,3))}else{const s=Math.min(t.length,e.count);for(let o=0;o<s;o++){const a=t[o];e.setXYZ(o,a.x,a.y,a.z||0)}t.length>e.count&&Z("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ot);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ct("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new M(-1/0,-1/0,-1/0),new M(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let s=0,o=e.length;s<o;s++){const a=e[s];j.setFromBufferAttribute(a),this.morphTargetsRelative?(N.addVectors(this.boundingBox.min,j.min),this.boundingBox.expandByPoint(N),N.addVectors(this.boundingBox.max,j.max),this.boundingBox.expandByPoint(N)):(this.boundingBox.expandByPoint(j.min),this.boundingBox.expandByPoint(j.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ct('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ge);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ct("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new M,1/0);return}if(t){const s=this.boundingSphere.center;if(j.setFromBufferAttribute(t),e)for(let a=0,h=e.length;a<h;a++){const i=e[a];Nt.setFromBufferAttribute(i),this.morphTargetsRelative?(N.addVectors(j.min,Nt.min),j.expandByPoint(N),N.addVectors(j.max,Nt.max),j.expandByPoint(N)):(j.expandByPoint(Nt.min),j.expandByPoint(Nt.max))}j.getCenter(s);let o=0;for(let a=0,h=t.count;a<h;a++)N.fromBufferAttribute(t,a),o=Math.max(o,s.distanceToSquared(N));if(e)for(let a=0,h=e.length;a<h;a++){const i=e[a],l=this.morphTargetsRelative;for(let n=0,r=i.count;n<r;n++)N.fromBufferAttribute(i,n),l&&(Rt.fromBufferAttribute(t,n),N.add(Rt)),o=Math.max(o,s.distanceToSquared(N))}this.boundingSphere.radius=Math.sqrt(o),isNaN(this.boundingSphere.radius)&&ct('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){ct("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const s=e.position,o=e.normal,a=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new K(new Float32Array(4*s.count),4));const h=this.getAttribute("tangent"),i=[],l=[];for(let S=0;S<s.count;S++)i[S]=new M,l[S]=new M;const n=new M,r=new M,c=new M,d=new Q,f=new Q,m=new Q,u=new M,x=new M;function y(S,w,z){n.fromBufferAttribute(s,S),r.fromBufferAttribute(s,w),c.fromBufferAttribute(s,z),d.fromBufferAttribute(a,S),f.fromBufferAttribute(a,w),m.fromBufferAttribute(a,z),r.sub(n),c.sub(n),f.sub(d),m.sub(d);const g=1/(f.x*m.y-m.x*f.y);isFinite(g)&&(u.copy(r).multiplyScalar(m.y).addScaledVector(c,-f.y).multiplyScalar(g),x.copy(c).multiplyScalar(f.x).addScaledVector(r,-m.x).multiplyScalar(g),i[S].add(u),i[w].add(u),i[z].add(u),l[S].add(x),l[w].add(x),l[z].add(x))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let S=0,w=b.length;S<w;++S){const z=b[S],g=z.start,k=z.count;for(let q=g,F=g+k;q<F;q+=3)y(t.getX(q+0),t.getX(q+1),t.getX(q+2))}const v=new M,_=new M,A=new M,P=new M;function W(S){A.fromBufferAttribute(o,S),P.copy(A);const w=i[S];v.copy(w),v.sub(A.multiplyScalar(A.dot(w))).normalize(),_.crossVectors(P,w);const g=_.dot(l[S])<0?-1:1;h.setXYZW(S,v.x,v.y,v.z,g)}for(let S=0,w=b.length;S<w;++S){const z=b[S],g=z.start,k=z.count;for(let q=g,F=g+k;q<F;q+=3)W(t.getX(q+0)),W(t.getX(q+1)),W(t.getX(q+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let s=this.getAttribute("normal");if(s===void 0)s=new K(new Float32Array(e.count*3),3),this.setAttribute("normal",s);else for(let d=0,f=s.count;d<f;d++)s.setXYZ(d,0,0,0);const o=new M,a=new M,h=new M,i=new M,l=new M,n=new M,r=new M,c=new M;if(t)for(let d=0,f=t.count;d<f;d+=3){const m=t.getX(d+0),u=t.getX(d+1),x=t.getX(d+2);o.fromBufferAttribute(e,m),a.fromBufferAttribute(e,u),h.fromBufferAttribute(e,x),r.subVectors(h,a),c.subVectors(o,a),r.cross(c),i.fromBufferAttribute(s,m),l.fromBufferAttribute(s,u),n.fromBufferAttribute(s,x),i.add(r),l.add(r),n.add(r),s.setXYZ(m,i.x,i.y,i.z),s.setXYZ(u,l.x,l.y,l.z),s.setXYZ(x,n.x,n.y,n.z)}else for(let d=0,f=e.count;d<f;d+=3)o.fromBufferAttribute(e,d+0),a.fromBufferAttribute(e,d+1),h.fromBufferAttribute(e,d+2),r.subVectors(h,a),c.subVectors(o,a),r.cross(c),s.setXYZ(d+0,r.x,r.y,r.z),s.setXYZ(d+1,r.x,r.y,r.z),s.setXYZ(d+2,r.x,r.y,r.z);this.normalizeNormals(),s.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,s=t.count;e<s;e++)N.fromBufferAttribute(t,e),N.normalize(),t.setXYZ(e,N.x,N.y,N.z)}toNonIndexed(){function t(i,l){const n=i.array,r=i.itemSize,c=i.normalized,d=new n.constructor(l.length*r);let f=0,m=0;for(let u=0,x=l.length;u<x;u++){i.isInterleavedBufferAttribute?f=l[u]*i.data.stride+i.offset:f=l[u]*r;for(let y=0;y<r;y++)d[m++]=n[f++]}return new K(d,r,c)}if(this.index===null)return Z("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new ce,s=this.index.array,o=this.attributes;for(const i in o){const l=o[i],n=t(l,s);e.setAttribute(i,n)}const a=this.morphAttributes;for(const i in a){const l=[],n=a[i];for(let r=0,c=n.length;r<c;r++){const d=n[r],f=t(d,s);l.push(f)}e.morphAttributes[i]=l}e.morphTargetsRelative=this.morphTargetsRelative;const h=this.groups;for(let i=0,l=h.length;i<l;i++){const n=h[i];e.addGroup(n.start,n.count,n.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const n in l)l[n]!==void 0&&(t[n]=l[n]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const s=this.attributes;for(const l in s){const n=s[l];t.data.attributes[l]=n.toJSON(t.data)}const o={};let a=!1;for(const l in this.morphAttributes){const n=this.morphAttributes[l],r=[];for(let c=0,d=n.length;c<d;c++){const f=n[c];r.push(f.toJSON(t.data))}r.length>0&&(o[l]=r,a=!0)}a&&(t.data.morphAttributes=o,t.data.morphTargetsRelative=this.morphTargetsRelative);const h=this.groups;h.length>0&&(t.data.groups=JSON.parse(JSON.stringify(h)));const i=this.boundingSphere;return i!==null&&(t.data.boundingSphere=i.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const s=t.index;s!==null&&this.setIndex(s.clone());const o=t.attributes;for(const n in o){const r=o[n];this.setAttribute(n,r.clone(e))}const a=t.morphAttributes;for(const n in a){const r=[],c=a[n];for(let d=0,f=c.length;d<f;d++)r.push(c[d].clone(e));this.morphAttributes[n]=r}this.morphTargetsRelative=t.morphTargetsRelative;const h=t.groups;for(let n=0,r=h.length;n<r;n++){const c=h[n];this.addGroup(c.start,c.count,c.materialIndex)}const i=t.boundingBox;i!==null&&(this.boundingBox=i.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"183"}})),typeof window<"u"&&(window.__THREE__?Z("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="183");const It={size:5,lift:.1,deep:.1,toneWall:.08,toneRoof:.12},st={on:typeof location<"u"&&/[?&]paintLight=0\b/.test(location.search)?0:1,shade:[.9,.86,.81],cast:[.8,.78,.88],sun:[1,.985,.94],paper:.1,foot:{m:1.6,depth:.28},air:[140,1600]},Ke=(p="vnoise")=>`
uniform sampler2D uNoise;
float ${p}(vec2 p) {
  vec2 i = floor(p), f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  vec4 c = texelFetch(uNoise, ivec2(i) & 255, 0);
  c.xy = mix(c.xz, c.yw, f.x);
  return mix(c.x, c.y, f.y);
}`,Je=`
uniform vec4 uWashLook;
// the same hue, deeper and a little richer: the colour of a wash where more pigment lies
vec3 washDeeper(vec3 c) {
  vec3 hue = c / max(max(c.r, c.g), max(c.b, 1e-4));
  return c * pow(hue, vec3(0.9)) * 0.93;
}
// a hue shift that keeps the colour's lightness: warm (ochre, less blue) against a paler cooler cream, rosier against more
// golden. Never towards green or blue-grey: a wall in either read as another stuff, or as dirt
vec3 washHue(vec3 c, float warm, float pink) {
  float l0 = dot(c, vec3(0.2126, 0.7152, 0.0722));
  vec3 s = c * (1.0 + max(warm, 0.0) * vec3(0.06, 0.01, -0.12) + min(warm, 0.0) * vec3(0.01, 0.0, -0.035)
                    + max(pink, 0.0) * vec3(0.045, -0.03, -0.005) + min(pink, 0.0) * vec3(-0.005, -0.015, 0.06));
  float l1 = dot(s, vec3(0.2126, 0.7152, 0.0722));
  return s * (l0 / max(l1, 1e-4));
}
`,Ze=`
  // not on instanced pieces (the kit's small parts, the plain trees) nor on anything green (a tree or a hedge drawn as plaster)
  #ifdef USE_INSTANCING
  bool washOk = false;
  #else
  bool washOk = vColor.g <= vColor.r * 1.02;
  #endif
  if (dot(uWashLook, vec4(1.0)) > 0.0 && !leaf && !own && washOk) {
    bool isRoof = abs(vMat - 1.0) < 0.5;
    bool isWall = !wl && (vMat < 0.5 || abs(vMat - 3.0) < 0.5) && abs(fn.y) < 0.5;
    bool isFar = vMat > 8.5 && vMat < 10.5;
    bool isTop = !wl && (vMat < 0.5 || abs(vMat - 3.0) < 0.5) && fn.y > 0.5;   // a flat roof or a terrace
    if (isRoof || isWall || isFar || isTop) {
      vec3 N = normalize(vHint);
      vec2 nh = normalize(N.xz + 1e-5);
      float ang = atan(N.z, N.x + 1e-5);
      bool hasRuv = isWall && vRuv.x + vRuv.y > 0.05;
      float width = hasRuv ? vRuv.x + vRuv.y : 0.0;
      float leftEnd = alongW - vRuv.x;                     // the face's left end, metres along its wall: one value per face
      // a key that is the same all over one face and differs from the next (its plane, and where along the wall it starts)
      // (a flat roof: by its height and where it lies, so neighbouring terraces differ and one large one drifts)
      vec2 key = (isTop || (isWall && !hasRuv)) ? vec2(vWorld.y * (isTop ? 0.9 : 0.0), 0.0) + vWorld.xz * 0.05
               : isRoof ? vec2(dot(vWorld, N) * 0.83, ang * 1.7 + 3.1)
                        : vec2(dot(vWorld.xz, nh) * 0.71 + (hasRuv ? leftEnd * 0.53 : 0.0), ang * 1.9 + (hasRuv ? leftEnd * 0.21 : 0.0));
      float k1 = vnoise(key * 1.3 + 2.7), k2 = vnoise(key * 1.7 + 9.4), k3 = vnoise(key * 2.3 + 21.1), k4 = vnoise(key * 0.9 + 33.3);
      float mpp = max(max(length(dFdx(vWorld)), length(dFdy(vWorld))), 1e-4);   // metres to a pixel here
      float lit = 1.0 - clamp(sh, 0.0, 1.0);
      float farOff = 1.0 - smoothstep(700.0, 1600.0, dist);

      // ---- where the face is: across it (-0.5..0.5) and up it (-0.5..0.5) -------------------------------------
      vec2 fq;
      if (isRoof) fq = vec2(clamp(vRuv.x / 9.0, -0.6, 0.6), clamp(vRuv.y / 5.0, 0.0, 1.0) - 0.5);
      else if (hasRuv) fq = vec2(vRuv.x / width - 0.5, clamp(vHeight / 10.0, 0.0, 1.0) - 0.5);
      else if (isFar) fq = vec2(vRuv.x - 0.5, vRuv.y - 0.5);
      else if (isTop) fq = 0.5 * vec2(sin(vWorld.x * 0.11 + k2 * 6.0), sin(vWorld.z * 0.13 + k3 * 6.0));
      else fq = vec2(sin(vWorld.x * 0.13 + vWorld.z * 0.09 + k1 * 6.0) * 0.5, clamp(vHeight / 10.0, 0.0, 1.0) - 0.5);   // across facets, unbroken
      // the brush's wobble: the gradient is no ruled ramp
      fq += 0.12 * vec2(vnoise(vec2(alongW, vWorld.y) * 0.35 + key) - 0.5, vnoise(vec2(alongW, vWorld.y) * 0.3 + key.yx + 5.0) - 0.5);

      // ---- hue: from face to face, and drifting within one ---------------------------------------------------
      vec2 gdir = vec2(cos(k1 * 12.566), sin(k1 * 12.566));
      float g = dot(fq, gdir);                                  // -0.7..0.7 across the face, along its own direction
      float hueAmp = uWashLook.w * (isRoof ? 1.35 : 1.0) * mix(0.5, 1.0, farOff);
      col = washHue(col, hueAmp * (2.0 * (k2 - 0.5) + 0.8 * g), hueAmp * (1.8 * (k3 - 0.5) - 0.6 * g));

      // ---- gradient: the pigment pooled at one end ---------------------------------------------------------------
      float pool = smoothstep(-0.45, 0.65, g) * (0.55 + 0.45 * k4);
      if (isWall) pool = max(pool, 0.6 * (1.0 - smoothstep(0.0, 2.2, vHeight)) * k4);   // and where a wall's wash ran down to its foot
      col = mix(col, washDeeper(col), uWashLook.x * (isRoof ? 0.42 : 1.15) * pool * mix(0.6, 1.0, farOff));
      col *= 1.0 + uWashLook.x * 0.06 * (0.5 - pool) * (isRoof ? 0.8 : 1.0);          // and the other end thinner, lighter

      // ---- the wet edge, and the wash a hair off the pen ---------------------------------------------------------
      float dE = 1e3;                                          // metres to the face's nearest edge
      if (hasRuv) dE = min(min(vRuv.x, vRuv.y), vHeight + 0.15);
      if (isRoof) dE = max(vRuv.y, 0.0);
      float edgeAlong = isRoof ? vRuv.x : vWorld.y + alongW;
      float rag = vnoise(vec2(edgeAlong * 1.7, k2 * 40.0)) * 0.65 + vnoise(vec2(edgeAlong * 5.3, k3 * 40.0)) * 0.35;
      float dpx = dE / mpp + 2.2 * (rag - 0.5);                // pixels in from the edge, ragged
      // the wash's own edge: on some faces a pixel or two short of the pen (paper between), on others right at it
      float off = mix(-1.0, 2.4, smoothstep(0.35, 0.85, k3)) * uWashLook.z;
      float bandPx = clamp(0.26 / mpp, 2.5, 7.0);              // the rim: a quarter metre near, never under 2.5 px
      float faceOk = hasRuv ? smoothstep(0.9, 2.6, width) * smoothstep(10.0, 24.0, width / mpp) : (isRoof ? 1.0 : 0.0);
      float rimRun = 0.55 + 0.45 * smoothstep(0.25, 0.6, vnoise(vec2(edgeAlong * 0.45, k1 * 30.0)));   // it gathers in stretches
      float wet = smoothstep(off - 0.6, off + 0.6, dpx) * (1.0 - smoothstep(0.0, bandPx, dpx - off)) * rimRun;
      col = mix(col, washDeeper(washDeeper(col)), uWashLook.y * (isRoof ? 0.5 : 0.75) * wet * faceOk * farOff);
      float short_ = (1.0 - smoothstep(off - 0.6, off + 0.6, dpx)) * step(0.0, off) * faceOk * (isRoof ? 0.0 : 1.0);   // not on a roof: a pale line along the eave read as frost
      vec3 paper = vec3(1.0, 0.972, 0.925);
      col = mix(col, paper, uWashLook.z * 0.8 * short_ * farOff);

    }
  }
`,Qe=`
const float LOOK5_WASH = ${{wash:1}.wash.toFixed(2)};
uniform vec4 uWall;       // paper (0..1 how far the wall's colour goes to paper), blotches (0..1), share of houses with string courses, metres per floor
uniform vec3 uWallTint;   // what a blotch multiplies the wall by
// A set of slanting pen strokes at p (metres along, up): x how much ink, y a number of the stroke's own (0..1). The strokes stay
// 5 to 8 px apart at any distance: every second one goes as they crowd, so the ones that stay never move.
vec2 penHatch(vec2 p, float slope, float gapPx) {
  float c = p.x + slope * p.y;
  float fc = max(length(vec2(dFdx(c), dFdy(c))), 1e-5);
  float lvl = max(log2(fc * gapPx / 0.05), 0.0), l0 = floor(lvl);
  float sp = 0.05 * exp2(l0);
  c += sp * 0.45 * (vnoise(vec2(p.y / sp * 0.11, p.x / sp * 0.07)) - 0.5);      // a hand's strokes, not a ruler's
  float i = floor(c / sp + 0.5);
  float line = 1.0 - smoothstep(0.35, 1.05, abs(c - i * sp) / fc);
  float odd = mod(i, 2.0) > 0.5 ? 1.0 - smoothstep(0.1, 0.5, lvl - l0) : 1.0;
  return vec2(line * odd, hash(vec2(floor(i * exp2(l0) + 0.5), 7.7)));
}
// a drawn dark (a window, a door, a shop's mouth): the pen lays slanting strokes over it, closer at its head
vec3 penGlass(vec3 c, vec2 p) {
  // each opening's own hand, told by its colour (monuments.js depth): how the strokes lean, how wide apart, how hard the pen was pressed
  vec3 q = floor(c * 255.0 + 0.5);
  float k = hash(q.rg + 3.0), j = hash(q.gb + 11.0);
  vec2 h = penHatch(p, 0.8 + 0.5 * (k - 0.5), 3.6 * (0.9 + 0.7 * j));
  return mix(c * vec3(1.0, 0.97, 0.94), vec3(0.045, 0.030, 0.022), (0.76 - 0.42 * j * k) * h.x);
}
// the blotches' field: big soft shapes, and three finer noises that tear their edges, each only while it is a few pixels
float blotchField(vec2 p, float mpp) {
  float f = 0.60 * vnoise(p * vec2(0.17, 0.24)) + 0.26 * vnoise(p * vec2(0.55, 0.7) + 7.0);
  // (each finer noise is asked for only where it shows)
  f += 0.0735;
  if (mpp < 0.35) f += 0.085 * smoothstep(0.35, 0.12, mpp) * (vnoise(p * 1.9 + 3.0) - 0.5);
  if (mpp < 0.12) f += 0.04 * smoothstep(0.12, 0.04, mpp) * (vnoise(p * 5.3 + 1.0) - 0.5);
  if (mpp < 0.045) f += 0.022 * smoothstep(0.045, 0.016, mpp) * (vnoise(p * 14.0) - 0.5);
  return f;
}
`,ts=`
  if (wl) {
    bool flatTop = nUp > 0.5;                                                          // a terrace, a flat roof: the same paper and blotches, lying down
    vec2 p = flatTop ? vWorld.xz : vec2(alongW, vWorld.y);
    vec2 pk = p + (flatTop ? vec2(vWorld.y * 9.0, 0.0) : vec2(dot(vWorld.xz, normalize(vHint.xz + 1e-5)) * 3.7, 0.0));   // each wall its own piece of the pattern
    bool facet = !flatTop && !band && vRuv.x + vRuv.y < 0.05;                           // a side of a round tower: one wash runs on round it
    if (facet) pk = vec2(vWorld.x * 0.8 - vWorld.z * 0.6, vWorld.y);
    if (vMat > 2.5 && vMat < 3.5) pk *= 0.5;                                           // the great stone buildings: blotches to their size
    float mpp = max(max(length(dFdx(p)), length(dFdy(p))), 1e-5);
    float lumW = dot(vColor, vec3(0.2126, 0.7152, 0.0722));
    float pale = smoothstep(0.42, 0.62, lumW);                                         // brick, stone bands and the red walls keep their colour
    vec3 paperW = vec3(1.0, 0.955, 0.865);
    vec3 bare = mix(vColor, paperW, (flatTop ? max(uWall.x, 0.82) : uWall.x) * pale);   // a flat roof the palest: the sheet itself
    bool ends = !band && !flatTop && vRuv.x + vRuv.y > 0.05;
    float dEnd = ends ? min(vRuv.x, vRuv.y) : 9.0;
    float houseKey = hash(floor(vColor.rg * 255.0 + 0.5) + 3.0);
    vec3 penC = vec3(0.045, 0.028, 0.018);

    // look3/facades: every wall washed its own way, by a number of its own (its plane and its house's colour): some with no blotch
    // at all, some with one large stain, some damp at the foot alone, the rest between, small marks or wide ones
    vec2 nW = normalize(vHint.xz + 1e-5);
    float plane = flatTop ? vWorld.y * 1.7 : dot(vWorld.xz, nW);
    float hK = hash(floor(vColor.rb * 255.0 + 0.5) + 11.0);
    vec2 kv = vec2(plane * 0.31 + hK * 61.0, (flatTop ? 0.0 : atan(nW.y, nW.x) * 2.3) + hK * 29.0);
    if (facet) kv = vWorld.xz * 0.012 + hK * 61.0;
    float wA = smoothstep(0.2, 0.8, vnoise(kv)), wB = smoothstep(0.2, 0.8, vnoise(kv + 17.3)), wC = smoothstep(0.2, 0.8, vnoise(kv * 1.3 + 41.9));
    float none = (1.0 - smoothstep(0.14, 0.18, wA)) * (ends && vRuv.x + vRuv.y > 11.0 ? 0.0 : 1.0), stain = facet ? 0.0 : smoothstep(0.72, 0.76, wA);   // none, or one large stain
    float size = stain > 0.5 ? 0.42 : wB < 0.25 ? 0.7 : wB < 0.55 ? 1.1 : wB < 0.8 ? 1.7 : 2.4;
    // seen at a sharp angle a blotch is only a smear down the wall: there it thins out to paper
    float facing = flatTop ? 1.0 : abs(dot(normalize(uEye - vWorld).xz, nW));
    float seen = smoothstep(0.10, 0.34, facing);

    // the blotches
    float bias = 0.075 * (1.0 - smoothstep(0.0, 2.4, dEnd)) + (flatTop ? 0.0 : 0.05 * (1.0 - smoothstep(0.0, 1.6, vHeight)));
    if (band) bias += 0.09 * smoothstep(1.0, 0.3, vRuv.y);
    float thr = mix(0.74, 0.585, uWall.y);
    // look5/drawn: the first wash of a wall is a shape of its own, laid inside the pen: along some stretches of an edge it stops a
    // few pixels short and the white of the sheet stays, along the others it runs to the line; its pigment gathered in a thin
    // rim there, the middle of the wall dried paler, and in a place or two water ran back into it and pushed a torn ring
    // of pigment out. Each wall has its own strength and hue of it, from bare paper to a full wash
    float full1 = (1.0 - none) * (0.25 + 0.75 * wC) * (flatTop ? 0.45 : 1.0) * mix(0.35, 1.0, pale);
    vec3 tint1 = mix(uWallTint, uWallTint * vec3(1.02, 0.94, 1.0), smoothstep(0.35, 0.75, hK));
    float seeW = LOOK5_WASH * (1.0 - smoothstep(180.0, 420.0, dist));
    float in1 = 1.0, dpx = 60.0;
    if (ends && seeW > 0.0) {
      float sk = vRuv.x < vRuv.y ? 3.0 : 8.0, fx = max(length(vec2(dFdx(alongW), dFdy(alongW))), 1e-5);
      float rag = vnoise(vec2(p.y * 0.9, sk + hK * 20.0)) * 0.7 + vnoise(vec2(p.y * 4.1, sk * 2.0)) * 0.3;
      float gapPx = clamp(0.08 / mpp, 1.3, 4.5) * (0.25 + 1.5 * rag) * smoothstep(0.42, 0.5, vnoise(vec2(p.y * 0.23 + wB * 40.0, sk)));
      dpx = dEnd / fx - gapPx;
      in1 = mix(1.0, smoothstep(-0.6, 0.6, dpx), step(0.5, gapPx));
    }
    float wide = clamp(1.1 / mpp, 12.0, 70.0);
    float pool1 = 1.0 - smoothstep(0.0, wide, dpx);                                      // more pigment towards the ends
    float rim1 = (1.0 - smoothstep(0.7, 1.4 + clamp(0.03 / mpp, 0.6, 2.2), dpx)) * step(-0.6, dpx);
    float amt = full1 * (0.10 + 0.30 * pool1 + 0.42 * rim1);
    vec3 cW = bare;
    if (seeW > 0.0) {
      // the water that ran back: crisp torn rings, pale inside
      float bn = vnoise(pk * 0.21 + 61.0) * 0.72 + vnoise(pk * 1.1 + 13.0) * 0.16;
      if (mpp < 0.12) bn += 0.09 * (vnoise(pk * 4.3 + 7.0) - 0.5) + 0.035 * (vnoise(pk * 11.0) - 0.5);
      float fb = max(length(vec2(dFdx(bn), dFdy(bn))), 1e-5), bp = (bn - 0.605) / fb;
      float back = smoothstep(-0.6, 0.6, bp) * (1.0 - smoothstep(0.1, 0.3, fb)), backRim = back * (1.0 - smoothstep(0.9, 2.6, bp));
      amt = mix(amt, amt * 0.12, back * seen) + full1 * 0.42 * backRim * seen;
      // the pigment settles in the tooth of the sheet
      amt *= 1.0 + 0.9 * smoothstep(0.10, 0.03, mpp) * (vnoise(p * 17.0) - 0.5) + 0.5 * (vnoise(pk * 1.9 + 77.0) - 0.5);
      cW = mix(bare, bare * mix(vec3(1.0), tint1, amt), seeW);
      cW = mix(cW, mix(paperW, vec3(1.0, 0.975, 0.925), 0.25), 0.8 * seeW * (1.0 - in1) * pale);
    }
    float seeB = seen * in1 * (1.0 - smoothstep(400.0, 1000.0, dist));
    if (dist < 1000.0) {
      float f = blotchField(pk * (flatTop ? 1.0 : size) + wC * 3.0, mpp) + bias * (0.3 + 1.2 * wB) - 0.3 * none * (flatTop ? 0.0 : 1.0) + 0.05 * (wC - 0.35) + 0.025 * stain;
      float fwF = max(length(vec2(dFdx(f), dFdy(f))), 1e-5);
      if (seeB > 0.0 && f > thr - 0.055 - fwF) {
        float lost = smoothstep(0.52, 0.72, vnoise(pk * 0.37 + 31.0));                     // here and there the edge was wetted away
        for (int i = 0; i < 2; i++) {
          float d = f - thr - (i == 0 ? -0.055 : 0.03);
          float gp = d / fwF;                                                              // pixels in from the edge
          float in_ = smoothstep(-0.6, 0.6, gp);
          float rimP = in_ * (1.0 - smoothstep(0.8, 1.0 + clamp(0.05 / mpp, 1.2, 4.0), gp)) * (1.0 - 0.75 * lost);
          float body = in_ * mix(1.0, smoothstep(0.0, 0.09, d), lost) * (0.8 + 0.4 * vnoise(pk * 2.7 + 9.0));
          body *= 1.0 - 0.45 * LOOK5_WASH * smoothstep(0.015, 0.085, d);                    // look5: a blotch dries paler in its middle
          vec3 t = i == 0 ? mix(vec3(1.0), tint1, 0.36) : mix(vec3(1.0), uWallTint, 0.62);
          cW *= mix(vec3(1.0), t, seeB * body);
          cW *= mix(vec3(1.0), mix(vec3(1.0), uWallTint, 0.62) * 0.945, seeB * rimP * smoothstep(0.30, 0.45, vnoise(pk * 1.1 + 5.0)));
        }
      }
    }
    // the damp foot: a low wash with a torn top edge
    if (!flatTop && dist < 320.0) {
    float footT = (0.22 + 0.55 * vnoise(vec2(p.x * 0.7, 3.7)) + 0.18 * vnoise(vec2(p.x * 4.1, 9.1))) * (wC > 0.7 ? 2.6 : wC < 0.3 ? 0.35 : 1.0);   // look3: on some walls it has climbed, on some there is hardly any
    float footD = (footT - vHeight) / max(fwidth(footT - vHeight), 1e-5);
    float foot = smoothstep(-0.6, 0.6, footD) * (1.0 - smoothstep(150.0, 320.0, dist));
    cW *= mix(vec3(1.0), vec3(0.90, 0.83, 0.70), 0.55 * foot + 0.3 * foot * (1.0 - smoothstep(0.8, 3.0, footD)));
    }

    // light: the sunlit wall is paper; a wall turned away is one step down, still warm; a shadow cast on it a second
    float air = 1.0 - 0.6 * airP;
    vec3 lightW = mix(vec3(1.0), vec3(0.95, 0.915, 0.85), unlit * air);
    lightW *= mix(vec3(1.0), vec3(0.90, 0.865, 0.82), clamp(vShade, 0.0, 1.0) * (1.0 - 0.45 * unlit) * air);
    cW *= lightW;

    float mFar = 1.0 - smoothstep(170.0, 300.0, dist);
    // the string courses: a pale band between two pen lines at every floor, on some houses
    float F = uWall.w, kF = floor(vHeight / F + 0.35);
    if (ends && vMat < 0.5 && kF > 0.5 && houseKey < uWall.z) {
      float y0 = kF * F + 0.04 + 0.03 * (vnoise(vec2(p.x * 0.6, kF)) - 0.5);
      float fy = max(fwidth(vHeight), 1e-5);
      float yb = (vHeight - y0) / fy, yt = (y0 + 0.24 - vHeight) / fy;                 // pixels over its foot, under its head
      float inB = smoothstep(-0.5, 0.5, yb) * smoothstep(-0.5, 0.5, yt) * smoothstep(1.5, 3.0, 0.24 / fy);
      cW = mix(cW, mix(bare, paperW, 0.55) * lightW, 0.9 * inB * mFar);
      float shB = smoothstep(-0.10 / fy - 0.5, -0.10 / fy + 0.5, yb) * (1.0 - smoothstep(-0.5, 0.5, yb));
      cW *= mix(vec3(1.0), vec3(0.80, 0.72, 0.62), 0.8 * shB * mFar);
      float lift = smoothstep(0.24, 0.30, vnoise(vec2(p.x * 0.33, kF * 3.0 + houseKey * 40.0)));     // the pen lifts for a stretch
      float ln = max(1.0 - smoothstep(0.45, 1.15, abs(yb)), 0.75 * lift * (1.0 - smoothstep(0.35, 1.0, abs(yt))) * smoothstep(2.0, 4.0, 0.24 / fy));
      cW = mix(cW, penC, 0.82 * ln * mFar);
    }

    // look3/facades: the courses of the stone, or of the brick where the plaster shows it (detail-marks.js courseWork)
    if (!flatTop && !band && vPart < 0.5) cW = courseWork(cW, vec2(alongW, vWorld.y), vHeight, dEnd, vMat > 2.5 ? wB : fract(wB * 7.0 + hK), vMat > 2.5 ? 1.0 : 0.0, 1.0 - smoothstep(0.56, 0.64, lumW), dist, penC);

    // what the hand adds: a rare bare patch, dressed corner stones (detail-marks.js)
    if (ends && vMat < 0.5) cW = detailMarks(cW, vec2(alongW, vHeight), vRuv, dist, sh, smoothstep(0.32, 0.42, vColor.b));

    // hatching. Under an eave: a thin grey wash with a torn edge and slanting strokes of uneven length over it
    if (band) {
      float dn = vRuv.y;                                                               // metres under the eave
      float fd = max(fwidth(dn), 1e-5);
      float edge = 0.34 + 0.22 * vnoise(vec2(p.x * 0.8, 2.0)) + 0.1 * vnoise(vec2(p.x * 3.7, 5.0));
      float inS = smoothstep(-0.6, 0.6, (edge - dn) / fd);
      cW *= mix(vec3(1.0), vec3(0.77, 0.70, 0.655), inS * 0.9);
      vec2 h = penHatch(p, 0.8, 5.0);
      // look3: groups of strokes, long and short, with the pen lifted between them (it ran on along the whole eave like a comb)
      float grp = vnoise(vec2(p.x * 0.42 + hK * 40.0, 8.0)) * 0.7 + vnoise(vec2(p.x * 1.3 + hK * 9.0, 2.0)) * 0.3;
      float len = (edge + 0.02 + 0.42 * h.y * h.y) * smoothstep(0.26, 0.58, grp) * (0.55 + 0.9 * grp);
      float on = smoothstep(-0.5, 0.5, (len - dn) / fd);
      cW = mix(cW, penC, 0.62 * h.x * on * mFar * smoothstep(3.0, 7.0, 0.5 / fd));
      cW *= mix(vec3(1.0), vec3(0.9, 0.87, 0.83), (1.0 - mFar) * inS);
    } else if (ends && vShade > 0.45) {
      // and over a wall in a cast shadow, in patches
      vec2 h = penHatch(p, 0.8, 6.0);
      // look3: loose groups, some long, some a few short strokes, whole parts of the wall left alone
      vec2 pg = vec2(p.x + 0.8 * p.y, p.y);
      float pat = vnoise(vec2(pg.x * 0.55, pg.y * 0.12) + wB * 50.0) * 0.32 + vnoise(pk * 0.27 + 3.0) * 0.68 + 0.13 * (h.y - 0.5);
      pat = smoothstep(0.63, 0.655, pat) * step(0.12, h.y);
      float cut = p.y * (0.22 + 0.25 * h.y) + h.y * 23.0;
      pat *= step(fract(cut), 0.35 + 0.5 * hash(vec2(floor(cut), h.y * 91.0)));      // each stroke its own length, the pen lifted between
      cW = mix(cW, penC, 0.32 * h.x * pat * smoothstep(0.45, 0.7, vShade) * mFar);
    }

    // the paper's tooth: grains some two or three pixels wide, fixed to the wall, a bigger grain taking over further off
    float gl = log2(mpp * 2.1), g0 = floor(gl), gf = gl - g0;
    vec2 ga = p / exp2(g0), gb = ga * 0.5;
    float grain = mix(vnoise(ga) * 0.65 + vnoise(ga * 0.41 + 3.0) * 0.35, vnoise(gb) * 0.65 + vnoise(gb * 0.41 + 3.0) * 0.35, gf) - 0.5;
    cW *= 1.0 + 0.11 * grain;
    col = cW;
  } else if (glassy || abs(vMat - 2.0) < 0.5) {
    // look3/facades: the middle distance. From some 250 m on the windows, doors and timbers pale towards the wall they are in, as a
    // painter lets them go: at full strength the houses 400-800 m off were a busy dark band (Paris, Cairo)
    col = mix(col, vec3(0.86, 0.765, 0.62), 0.62 * smoothstep(230.0, 620.0, dist));
  }
`,Kt=p=>p.toFixed(3),es=({tileW:p,course:t,coverCourse:e})=>`
uniform float uPx;
uniform float uPlainTile;
const float LOOK5_CALM = 0.7;   // look5/drawn: 0: every tile of a sunlit slope drawn
const vec2 RF_BARREL = vec2(${Kt(p)}, ${Kt(t)});
const vec2 RF_PLAIN = vec2(0.34, 0.26);
const vec3 RF_PEN = vec3(0.060, 0.030, 0.016);
const vec3 RF_PAPER = vec3(1.0, 0.86, 0.68);
// a line thinner than a pixel is drawn a pixel wide and lighter: drawn at its true width it broke up into dots that shimmered while
// the map moved (Mac, check 26)
float rfLine(float dpx, float hw) {
  float w = max(hw, 0.5);
  return sqrt(clamp(hw / w, 0.0, 1.0)) * (1.0 - smoothstep(w - 0.5, w + 0.5, dpx));
}

// one tile's own firing: a flat tone, and tiles of a kind lie together here and there (a repair, a bleached stretch)
// round 4: a stretch of a slope laid again, a dozen tiles or so in a block: newer and stronger in colour, or older and pale
vec3 rfPatch(vec3 c, vec2 id, float key, bool slate) {
  vec2 b = floor((id + vec2(3.0 * hash(vec2(floor(id.y / 5.0), key)), 0.0)) / vec2(7.0, 5.0));
  float h = hash(b + key * 3.1 + 7.0);
  if (h > 0.13) return c;
  vec2 e = id - b * vec2(7.0, 5.0);
  if (hash(id * 1.3 + 2.0) < 0.22 || e.y > 2.0 + 3.0 * hash(b + 1.0)) return c;     // its edge is ragged, tile by tile
  if (slate) return c * (h < 0.07 ? 1.22 : 0.80);
  return h < 0.055 ? c * vec3(1.05, 0.80, 0.66) : (h < 0.10 ? mix(c, RF_PAPER, 0.34) : c * vec3(0.80, 0.72, 0.68));
}
vec3 rfClay(vec3 c, vec2 id, bool slate) {
  float k = hash(id + 13.7) + 0.5 * (vnoise(id * vec2(0.21, 0.29) + 5.0) - 0.5);
  float j = hash(id + 44.9);
  c *= 0.97 + 0.08 * j;
  if (slate) return k < 0.18 ? c * vec3(1.18, 1.15, 1.10) : (k > 0.80 ? c * vec3(0.78, 0.80, 0.86) : c);
  if (k < 0.24) return mix(c, RF_PAPER, 0.30);
  if (k > 0.86) return c * vec3(0.92, 0.72, 0.58);
  if (k > 0.70) return c * vec3(0.97, 0.88, 0.81);
  return c;
}

// round 18 (Astra: "unpainted paper gaps"): here and there the wash was never laid: a patch of a few metres with a dried edge and
// the sheet's white in it; above 0 inside it. By where in the world it is.
// round 19: half the slopes were washed whole, with no patch at all (on every roof they read as weather, as melting snow)
float rfBare() {
  float n = vnoise(vWorld.xz * 0.36 + 5.3) * 0.74 + vnoise(vWorld.xz * 0.93 + 17.0) * 0.21 + vnoise(vWorld.xz * 3.9) * 0.05 - 0.685;
  return n - 0.3 * step(hash(vec2(floor(fract(dot(normalize(vHint), vec3(3.7, 1.3, 5.1)) * 2.0 + 0.031) * 23.0), 8.0)), 0.5);
}

// the tiles at one scale s (1 = true size, 2 = the inker's coarser tile farther off): colour in, drawn roof out
// m: metres along the eave and up the slope; dx, dy: its change per pixel; U: the pen's unit in pixels
// wx: 0..1 how far a barrel roof has gone over to tiles twice the size. Round 4: the big tile is two small ones each way, their edges
// on edges of the small ones, so going over is the pen leaving out every second row and column, a little more with each step back,
// and the tones of four tiles running into one; nothing jumps and a neighbour's roof is never clearly of another size
float rfSlip(vec2 id) {
  return 0.10 * (hash(id + 71.3) - 0.5) - 0.34 * step(0.967, hash(id + 17.9));
}

vec3 rfTiles(vec3 clay, vec2 m, vec2 dx, vec2 dy, float s, float key, float U, bool slate, float wx, float calm) {
  bool plain = uPlainTile > 0.5;
  vec2 size = (plain ? RF_PLAIN : RF_BARREL) * s;
  vec2 t = m / size, tx = dx / size, ty = dy / size;
  // the hand: a row sags and climbs over a few tiles, a column leans (held still at the eave, where the tile ends stand)
  float off = smoothstep(0.0, 3.0, t.y);
  t.y += (plain ? 0.62 : 0.34) * (vnoise(vec2(t.x * 0.13 + key, t.y * 0.21)) - 0.5) + 0.16 * (vnoise(vec2(t.x * 0.7, t.y * 0.45 + key)) - 0.5);
  t.x += off * 0.34 * (vnoise(vec2(t.y * 0.24 + key, t.x * 0.17)) - 0.5);
  float gx = max(length(vec2(tx.x, ty.x)), 1e-5), gy = max(length(vec2(tx.y, ty.y)), 1e-5);
  float wpx = 1.0 / (gx * U), hpx = 1.0 / (gy * U);            // a tile on the screen, in pen units
  vec2 id, q; float gA, lipIn;
  float head = 1.0;                                            // where the tile ends under the one above, in tiles
  vec2 id2 = vec2(0.0), q2 = vec2(0.0); float gA2 = 1.0, oddR = 0.0, oddJ = 0.0;
  if (plain) {
    // small flat tiles, staggered, each with a lower edge of its own height
    float row = floor(t.y);
    for (int i = 0; i < 2; i++) {
      float x = t.x + 0.5 * mod(row, 2.0) + 0.24 * (hash(vec2(row, key + 2.0)) - 0.5);
      id = vec2(floor(x), row);
      q = vec2(x - id.x - 0.5, t.y - row - 0.20 * (hash(id + 71.3) - 0.2) - 0.10 * (hash(id + 5.1) - 0.5) * (x - id.x - 0.5));
      if (q.y >= 0.0) break;
      row -= 1.0;
    }
    gA = gy; lipIn = 0.0;
  } else {
    float c = floor(t.x + 0.5);
    float x = t.x - c;
    float r2 = sqrt(max(0.012, 1.0 - 4.0 * x * x));
    float lip = 0.20 * (1.0 - r2);
    float y = t.y + 0.18 * (hash(vec2(c, 3.1 + key)) - 0.5) - lip;
    float r = floor(y);
    // each tile lies a little out of its row, and one in thirty has slid a good way down over the one below
    float slip = rfSlip(vec2(c, r)), slipUp = rfSlip(vec2(c, r + 1.0));
    if (y - r < slip) { r -= 1.0; slip = rfSlip(vec2(c, r)); }
    else if (y - r - 1.0 > slipUp) { r += 1.0; slip = slipUp; }
    id = vec2(c, r);
    q = vec2(x, y - r - slip);
    if (wx <= 0.0) head = 1.0 + rfSlip(vec2(c, r + 1.0)) - slip;
    float dl = clamp(0.8 * x / r2, -2.5, 2.5);
    gA = max(length(vec2(tx.y - dl * tx.x, ty.y - dl * ty.x)), 1e-5);
    // beside a joint the arc turns upright; on a squeezed slope that sliver is thinner than a pixel and its distance estimate
    // ran up the whole tile, a row of dots along the joint: it may reach no further than a tenth of the tile
    gA = min(gA, max(gy, 0.10));
    lipIn = lip;
    if (wx > 0.0) {
      // the big tile this pixel lies in: columns 2k and 2k + 1, rows 2n and 2n + 1
      float X = (t.x + 0.5) * 0.5, C = floor(X), x2 = X - C - 0.5;
      float R2 = sqrt(max(0.012, 1.0 - 4.0 * x2 * x2));
      float y2 = t.y * 0.5 + 0.10 * (hash(vec2(C, 8.1 + key)) - 0.5) - 0.20 * (1.0 - R2);
      // the small rows follow the big one's edge as they go over to it
      float yw = mix(y, 2.0 * y2, wx), rw = floor(yw);
      id = vec2(c, rw); q = vec2(x, yw - rw);
      id2 = vec2(C, floor(y2)); q2 = vec2(x2, y2 - id2.y);
      float d2 = clamp(0.8 * x2 / R2, -2.5, 2.5);
      gA2 = min(max(length(vec2(0.5 * (tx.y - d2 * tx.x), 0.5 * (ty.y - d2 * ty.x))), 1e-5), max(0.5 * gy, 0.10));
      gA = mix(gA, 2.0 * gA2, wx);
      oddR = abs(mod(q.y < 0.5 ? rw : rw + 1.0, 2.0));                      // the line nearest is one the big tiles leave out
      oddJ = abs(mod(x < 0.0 ? c : c + 1.0, 2.0));
      wpx *= 1.0 + wx; hpx *= 1.0 + wx;
    }
  }
  float big = plain ? smoothstep(5.0, 17.0, min(wpx, hpx * 1.3)) : smoothstep(4.0, 9.0, min(wpx, hpx * 1.3));        // how far a tile can still be told
  // look5/drawn: in the calm of a sunlit slope (rfRoof) the brush ran over many tiles at once and the pen set down only the odd
  // lower end; where the calm stops is decided tile by tile
  float rest = smoothstep(0.42, 0.58, calm + 0.42 * (hash(id + 81.0) - 0.5));
  vec3 one = rfClay(clay, id + key * 7.0, slate);
  if (wx > 0.0) one = mix(one, rfClay(clay, id2 + key * 7.0 + 31.0, slate), wx);
  vec3 col = rfPatch(mix(clay, one, mix(0.35, 1.0, big) * (plain ? 0.62 + 0.30 * rest : 1.0) * (1.0 - 0.45 * rest)), floor(id * s), key, slate);
  if (!slate) col = mix(col, mix(clay, RF_PAPER, 0.16), 0.55 * rest);

  // flat shade, two shapes with an edge: under the lower end of the tile above, and down the side away from the sun
  float up = head - q.y;
  float under = 1.0 - smoothstep(-0.5, 0.5, (up - (plain ? 0.12 : 0.15) * (0.75 + 0.5 * hash(id + 3.7))) / gA);
  if (wx > 0.0) under = mix(under, 1.0 - smoothstep(-0.5, 0.5, (1.0 - q2.y - 0.15 * (0.75 + 0.5 * hash(id2 + 3.7))) / gA2), wx);
  col = mix(col, col * (slate ? vec3(0.70, 0.72, 0.78) : vec3(0.80, 0.62, 0.52)), big * 0.8 * under * (1.0 - 0.6 * rest));
  if (!plain) {
    float side = smoothstep(-0.5, 0.5, (q.x - 0.24 - 0.12 * (vnoise(vec2(q.y * 2.0 + id.y * 3.0, id.x * 5.0)) - 0.5)) / gx);
    if (wx > 0.0) side = mix(side, smoothstep(-0.5, 0.5, (q2.x - 0.24 - 0.12 * (vnoise(vec2(q2.y * 2.0 + id2.y * 3.0, id2.x * 5.0)) - 0.5)) / (0.5 * gx)), wx);
    col = mix(col, col * vec3(0.88, 0.76, 0.68), big * 0.75 * side * (1.0 - 0.8 * rest));
  }

  // where a tile slid down, the pale crust of mortar it lay on shows above it
  if (q.y > 1.0 && head > 1.12) col = mix(col, mix(clay, RF_PAPER * vec3(0.90, 0.84, 0.76), 0.55) * mix(1.0, 0.82, under), big);

  // the pen: the lower ends (the rows) first, the joints between two columns lighter; each line has its own weight and
  // now and then lifts off, more often the smaller the tile
  float seeR = plain ? smoothstep(3.5, 10.0, hpx) : smoothstep(2.6, 5.5, hpx), seeJ = plain ? smoothstep(6.0, 16.0, wpx) : smoothstep(3.0, 7.0, wpx);   // (flat tiles come in slowly: small and all told apart they shimmer; Mac, check 62)
  float small = 1.0 - smoothstep(6.0, 15.0, min(wpx, hpx));
  float smallJ = 1.0 - smoothstep(6.0, 15.0, wpx);               // (the joints by their own width: on a squeezed slope they carry the tiles)
  float below = q.y < 0.5 ? id.y : id.y + 1.0;                  // the line at the tile's foot, or the one at its head
  // whether the pen rests is drawn by lot for the line, not for the tile: two neighbours share a line and each paints its own half,
  // and with one half missing it fell into dots (Mac, check 27)
  float restR = smoothstep(0.42, 0.58, calm + 0.42 * (hash(vec2(floor(t.x + 0.5), below) + 81.0) - 0.5));
  float rowN = vnoise(vec2(t.x * 0.75 + below * 17.0, below * 3.1 + key));
  float keepR = smoothstep(0.0, 0.10, rowN - mix(0.08, 0.34, small) - 0.52 * restR);
  float hwR = U * mix(0.62, 1.35, vnoise(vec2(t.x * 1.4 + below * 5.0, below * 2.3 + 9.0))) * mix(0.75, 1.15, smoothstep(8.0, 30.0, hpx)) * (1.0 - 0.45 * restR);
  float arc = rfLine(min(q.y, up) / gA, hwR) * keepR;
  float side2 = q.x < 0.0 ? id.x : id.x + 1.0;
  float restJ = smoothstep(0.42, 0.58, calm + 0.42 * (hash(vec2(side2, floor(t.y)) + 181.0) - 0.5));
  float colN = vnoise(vec2((t.y + side2 * 11.0) * 0.8, side2 * 2.7 + key));
  float keepJ = smoothstep(0.0, 0.12, colN - mix(0.06, 0.34, smallJ) - 0.66 * restJ);
  float hwJ = U * mix(0.55, 1.05, vnoise(vec2(t.y * 1.1 + side2 * 7.0, side2 * 4.1))) * mix(0.75, 1.1, smoothstep(8.0, 30.0, wpx));
  float joint = rfLine((0.5 - abs(q.x)) / gx, hwJ) * keepJ;
  arc *= 1.0 - wx * oddR; joint *= 1.0 - wx * oddJ;
  // small flat tiles all penned alike lay over Paris as a net, and shimmered when the map slid (50 %, Rome 17; Mac, check 61): the rows
  // carry them, the joints are a thinner line, and the smaller a tile is drawn, the paler the pen
  if (plain) { float faint = mix(0.60, 1.0, smoothstep(9.0, 30.0, min(wpx, hpx))); arc *= faint * mix(0.70, 1.0, step(0.38, hash(vec2(below, floor(t.x * 0.21 + below * 0.37) + key)))); joint *= 0.72 * faint; }
  col = mix(col, mix(col * vec3(0.42, 0.28, 0.22), RF_PEN, 0.94 - 0.30 * small), max(seeR * mix(0.96, 0.78, small) * (1.0 - 0.35 * restR) * arc, seeJ * mix(0.90, 0.62, smallJ) * joint));

  // close by, a crack across one tile in a dozen, and short strokes of the pen down the shaded side of some
  if (min(wpx, hpx) > 22.0 && wx < 0.5) {
    float h = hash(id + 51.3), see = smoothstep(22.0, 34.0, min(wpx, hpx));
    if (h < 0.08) {
      float cy = 0.3 + 0.4 * hash(id + 31.7) + (hash(id + 2.9) - 0.5) * q.x + 0.14 * (vnoise(vec2(q.x * 7.0, h * 91.0)) - 0.5);
      col = mix(col, RF_PEN, see * 0.7 * rfLine(abs(q.y - cy) / gy, U * 0.4) * step(h < 0.04 ? -0.5 : 0.0, q.x));
    } else if (!plain && rest < 0.5 && max(h - 0.010, hash(floor(id * vec2(0.5, 1.0)) + key + 13.7)) > 0.983) {
      // the tile is gone, or two side by side: the pale crust of mortar it lay on, crumbled to the clay below, and a thin
      // shade of the tile above (a dark bed read as a speck from any distance; Mac, check 24)
      float crumb = vnoise(vec2(q.x * 5.0 + id.x * 5.0, q.y * 4.0 + id.y * 7.0));
      vec3 bed = mix(clay * vec3(0.76, 0.63, 0.56), RF_PAPER * vec3(0.90, 0.84, 0.76), 0.55 + 0.35 * step(0.45, crumb));
      float hole = step(0.10 * crumb, q.y) * step(q.y, 1.04 - 0.16 * crumb);
      col = mix(col, bed * mix(1.0, 0.80, step(up, 0.10 + 0.12 * crumb)), see * hole * (1.0 - max(arc, joint)));
    } else if (!plain && h > 0.45 && rest < 0.5) {
      float n = 7.0, sy = q.y * n + q.x * 1.6, si = floor(sy);
      float st = rfLine((0.5 - abs(fract(sy) - 0.5)) / (gy * n), U * 0.32) * step(0.27 + 0.10 * hash(id + si), q.x) * step(si, 2.0 + 4.0 * h) * step(q.y, 0.82);
      col = mix(col, RF_PEN, see * 0.55 * st);
    }
  }
  return col;
}

// a wash laid over the whole slope: darker pools and thin places, each with the edge it dried to (metres in, tones out)
vec3 rfPools(vec3 col, vec2 m, float key, float U, vec3 deep, vec3 thin, float scale) {
  m += 1.6 * vec2(vnoise(m * 0.7 + key), vnoise(m.yx * 0.6 + key + 7.0)) / (scale * 4.0);   // (bent, or the noise's square grid shows)
  float n = vnoise(m * scale + key * 13.0) * 0.62 + vnoise(m * scale * 2.7 + key * 5.0) * 0.26 + vnoise(m * scale * 8.0) * 0.12;
  float g = max(length(vec2(dFdx(n), dFdy(n))), 1e-6);
  float see = 1.0 - smoothstep(0.05, 0.16, g * U);
  float a = smoothstep(-0.6, 0.6, (n - 0.60) / g), b = smoothstep(-0.6, 0.6, (0.36 - n) / g);
  col = mix(col, col * deep, see * a);
  col = mix(col, col * deep, see * 0.7 * a * (1.0 - smoothstep(0.8 * U, 2.0 * U, (n - 0.60) / g)));       // the rim, where the pigment gathered
  return mix(col, thin, see * 0.14 * b);
}

vec3 rfRoof(vec3 base, vec2 m, vec3 N, float key, float farStrokes) {
  float U = max(0.5 * uPx, 0.35);
  vec2 dx = dFdx(m), dy = dFdy(m);
  // metres to a pixel square to the eye: how far off the roof is, whatever its slope (without an eye: along its less squeezed way)
  float eyeM = distance(uEye, vWorld);
  float mpp = max(eyeM < 1e5 ? eyeM * length(dFdx(normalize(vWorld - uEye))) : min(length(dx), length(dy)), 1e-5);
  // the size of the drawn tile is chosen for the slope as a whole, from the middle of its eave: a slope is drawn with one tile all over
  vec3 Sv = normalize(vec3(0.0, 1.0, 0.0) - N * N.y), Eu = cross(Sv, N);
  if (dot(vec2(dot(Eu, dFdx(vWorld)), dot(Eu, dFdy(vWorld))), vec2(dx.x, dy.x)) < 0.0) Eu = -Eu;
  vec3 foot = vWorld - Eu * m.x - Sv * m.y;
  float slopeM = mpp * clamp(distance(uEye, foot) / max(eyeM, 0.1), 0.4, 2.5);
  // a slope seen nearly edge-on is drawn coarser still: at its true size its rows crowd into a scribble
  slopeM *= sqrt(clamp(0.3 / max(abs(dot(normalize(uEye - foot), N)), 0.05), 1.0, 4.0));
  bool plain = uPlainTile > 0.5;
  bool slate = base.b > base.r;
  base *= slate ? vec3(1.0) : (plain ? vec3(1.07, 1.09, 1.10) : vec3(1.13, 1.18, 1.20));             // the wash as bright as the target's: the pen and the burnt tiles take the rest
  float w0 = (plain ? RF_PLAIN.x : RF_BARREL.x) / (mpp * U);     // a true tile, in pen units
  vec3 clay = rfPools(base, m, key, U, slate ? vec3(0.84, 0.87, 0.92) : vec3(0.95, 0.82, 0.73), slate ? vec3(0.86, 0.89, 0.93) : RF_PAPER, 0.30);
  // moss: on some slopes, those away from the sun first, an olive glaze that crept up from the eave and dried with a rim (check 60)
  if (!slate) {
    float mossy = step(hash(vec2(key, 41.0)), 0.62 - 0.40 * smoothstep(0.10, 0.45, dot(N, normalize(uSunDir))));
    float ms = vnoise(m * vec2(0.55, 0.34) + key * 7.0) * 0.72 + vnoise(m * vec2(2.1, 1.5) + key) * 0.28 - 0.085 * min(m.y, 5.0) - 0.36, mg = max(length(vec2(dFdx(ms), dFdy(ms))), 1e-6);
    float mIn = smoothstep(-0.6, 0.6, ms / mg) * (1.0 - smoothstep(0.05, 0.16, mg * U)), mRim = mIn * (1.0 - smoothstep(0.8 * U, 2.0 * U, ms / mg));
    clay = mix(clay, mix(clay * vec3(0.76, 0.92, 0.80), dot(clay, vec3(0.3, 0.6, 0.1)) * vec3(0.92, 0.98, 0.74), 0.45), mossy * (0.80 * mIn + 0.30 * mRim));   // (greyed: a plain olive glaze over orange turned mustard; Mac, check 61)
  }
  float lv = clamp(log2((plain ? 16.0 : 13.0) * slopeM * U / (plain ? RF_PLAIN.x : RF_BARREL.x)) + (plain ? 0.0 : 0.45), 0.0, plain ? 2.0 : 1.0);
  // round 4: between two sizes the roof goes over gradually (rfTiles wx; small flat tiles: the two sizes one over the other)
  float l0 = plain ? floor(lv) : 0.0, wx = plain ? smoothstep(0.3, 0.7, lv - l0) : smoothstep(0.1, 0.95, lv);
  float px = w0 * exp2(l0 + wx);                                       // the drawn tile, in pen units
  if (slate && !plain) return clay;                                // lead (a dome or a spire south of the slate): a wash, no tiles
  float near = smoothstep(3.2, 7.0, px);
  vec3 col = clay;
  if (near > 0.0) {   // (all of this for the tiles alone: a roof far off needs none of it)
    // look5/drawn: where the slope lies in the sun, away from its eave, the drawing rests in large ragged patches; the shaded
    // slopes, the eaves and the ridges keep their tiles
    float litR = smoothstep(0.10, 0.45, dot(N, normalize(uSunDir)));
    float restN = vnoise(vec2(m.x * 0.17 + key * 3.0, m.y * 0.26 + key)) * 0.7 + vnoise(vec2(m.x * 0.5, m.y * 0.7 + key * 2.0)) * 0.3;
    // round 12 (Astra, twice): Paris's small flat tiles crowd more than Rome's, so there the pen rests longer, and in the shade too
    float calm = (plain ? mix(0.42, 0.60, litR) : LOOK5_CALM * (0.35 + 0.65 * litR)) * smoothstep(0.5, 1.8, m.y) * (plain ? smoothstep(0.42, 0.56, restN) : smoothstep(0.36, 0.60, restN));
    // round 26 (Astra: all is drawn equally clear): the pen lifts too where the brush did, in the bare patches and a little round them;
    // inside, one line in five or so stays, and every tile is still told by its own tone
    calm = max(calm, 0.51 * smoothstep(-0.05, 0.01, rfBare()));   // (0.51: some tiles in there keep their pen; with none a patch is a hole)
    vec3 a = rfTiles(clay, m, dx, dy, exp2(l0), key, U, slate, plain ? 0.0 : wx, calm);
    if (plain && wx > 0.0) a = mix(a, rfTiles(clay, m, dx, dy, exp2(l0 + 1.0), key, U, slate, 0.0, calm), wx);
    col = mix(col, a, near);
  }
  if (near < 1.0) {
    col = mix(col, RF_PAPER, (slate ? 0.10 : 0.20) * (1.0 - near));   // and the far roofs are a thinner wash
    clay = col;
    // far: a few strokes along the courses, some ten pen units apart, most of them left out
    float lsp = log2(11.0 * mpp * U / 0.5), k0 = floor(lsp);
    float gy = max(length(vec2(dx.y, dy.y)), 1e-6);
    for (int k = 0; k < 2; k++) {
      float sp = 0.5 * exp2(k0 + float(k)), w = k == 0 ? 1.0 - smoothstep(0.3, 0.7, lsp - k0) : smoothstep(0.3, 0.7, lsp - k0);
      if (w <= 0.0) continue;
      float y = m.y / sp + 0.35 * (vnoise(vec2(m.x / sp * 0.35 + key, m.y / sp * 0.3)) - 0.5), r = floor(y);
      float run = m.x / (sp * 3.5) + hash(vec2(r, key)) * 9.0, seg = floor(run);
      float on = step(hash(vec2(seg, r) + key), 0.42) * step(fract(run), 0.45 + 0.5 * hash(vec2(seg, r) + 4.4));
      float ln = rfLine(abs(y - r - 0.5) * sp / gy, 0.5 * U) * smoothstep(2.0, 4.5, sp / (gy * U));
      col = mix(col, clay * (slate ? vec3(0.62, 0.64, 0.70) : vec3(0.62, 0.46, 0.38)), (1.0 - near) * farStrokes * w * on * ln);
    }
  }
  return col;
}

// a run of cover tiles along a ridge, a hip or a verge: separate pieces, each its own tone, its joint penned
vec3 rfCover(vec3 base, vec2 m, float key) {
  float y = m.y;
  float U = max(0.5 * uPx, 0.35);
  // pieces as long as an inker cares to draw: longer far off, never closer than some ten pen units
  float px0 = ${Kt(e)} * 1.3 / (max(fwidth(y), 1e-5) * U);
  float t = y / (${Kt(e)} * 1.3 * exp2(clamp(ceil(log2(11.0 / px0)), 0.0, 3.0)));
  t += 0.16 * (hash(vec2(floor(t + 0.5), key)) - 0.5);
  float g = max(fwidth(t), 1e-5), px = 1.0 / (g * U);
  float id = floor(t), f = t - id;
  vec3 col = mix(base, rfClay(base, vec2(id, 7.0 + key), base.b > base.r), smoothstep(3.0, 7.0, px));
  col = mix(col, col * vec3(0.80, 0.64, 0.55), smoothstep(5.0, 9.0, px) * (1.0 - smoothstep(-0.5, 0.5, (f - 0.17) / g)));
  float keep = step(mix(0.6, 0.12, smoothstep(9.0, 22.0, px)), hash(vec2(floor(t + 0.5), key + 3.0)));
  // its two long edges, where it lies on the tiles
  col = mix(col, RF_PEN, 0.85 * rfLine(max(0.15 - abs(m.x), 0.0) / max(fwidth(m.x), 1e-5), U * mix(0.5, 0.9, vnoise(vec2(y * 1.3, key)))) * smoothstep(2.0, 4.0, 0.3 / (max(fwidth(m.x), 1e-5) * U)));
  return mix(col, RF_PEN, smoothstep(4.0, 9.0, px) * 0.85 * keep * rfLine(min(f, 1.0 - f) / g, U * mix(0.35, 0.7, hash(vec2(floor(t + 0.5), 5.0)))));
}

// a flat roof: limewash on mud or stone, laid unevenly, with a few cracks and the odd stain
vec3 rfFlat(vec3 base, vec2 m, float key) {
  float U = max(0.5 * uPx, 0.35);
  vec3 col = mix(base, vec3(1.0, 0.955, 0.875), 0.62);
  vec3 ochre = mix(vec3(1.0), base * vec3(1.02, 0.97, 0.88), 0.45);
  col = rfPools(col, m, key, U, ochre, vec3(1.0, 0.98, 0.94), 0.085);
  // a rain stain: a second, greyer glaze in a few places, its rim darker than its middle
  float n = vnoise(m * 0.30 + 71.0) * 0.8 + vnoise(m * 1.4 + 3.0) * 0.2, g = max(length(vec2(dFdx(n), dFdy(n))), 1e-6);
  float s = smoothstep(-0.6, 0.6, (n - 0.76) / g), rim = s * (1.0 - smoothstep(0.8 * U, 1.8 * U, (n - 0.76) / g));
  col *= 1.0 - (vec3(0.05, 0.075, 0.10) * s + vec3(0.12, 0.16, 0.20) * rim) * (1.0 - smoothstep(0.05, 0.14, g * U));
  // cracks: the pen follows a wandering line for a metre or three, then lifts
  float c = vnoise(m * 0.36 + 23.0) * 0.93 + vnoise(m * 2.2 + 9.0) * 0.07, gc = max(length(vec2(dFdx(c), dFdy(c))), 1e-6);
  float here = smoothstep(0.66, 0.68, vnoise(m * 0.27 + 47.0)) * (1.0 - smoothstep(0.03, 0.08, gc * U));
  return mix(col, vec3(0.16, 0.10, 0.06), 0.62 * here * rfLine(abs(c - 0.5) / gc, U * mix(0.3, 0.7, vnoise(m * 1.3))));
}
`,ss=p=>`
  bool roofOwn = false;
  vec3 roofCol = vec3(0.0);
  float roofShade = 1.0;                                   // how much of the light's shade a roof takes
  {
    vec3 rN = normalize(vHint);
    // the same all over one slope, another on the next (rounded: a roof's corners differ in the last digits)
    float rKey = floor(fract(dot(rN, vec3(3.7, 1.3, 5.1)) * 2.0 + 0.031) * 23.0) * 1.7;
    if (abs(vMat - ${p.roof.toFixed(1)}) < 0.5) { roofOwn = true; roofCol = rfRoof(vColor, vRuv, rN, rKey, 0.85); }
    else if (abs(vMat - ${p.cover.toFixed(1)}) < 0.5) { roofOwn = true; roofCol = rfCover(vColor * vec3(1.13, 1.18, 1.20), vRuv, rKey); }
    else if (abs(vMat - ${p.tileEnd.toFixed(1)}) < 0.5) {
      // the last tile of a column over the eave: its round, and its open end, a dark hollow (ruv.y > 0 on the end)
      roofOwn = true;
      roofCol = rfClay(vColor * vec3(1.13, 1.18, 1.20), floor(vWorld.xz * 2.1), false);
      if (vRuv.y > 0.01) roofCol = RF_PEN * 2.2;
    }
  #ifndef USE_INSTANCING
    else if (vMat > 8.5 && vMat < 10.5 && rN.y > 0.2 && vColor.g < vColor.r * 0.72) {
      // the far town's hipped roofs: no roof metres of their own, so the courses are contour lines
      roofOwn = true;
      vec2 e = normalize(vec2(-rN.z, rN.x) + 1e-5);
      roofCol = rfRoof(vColor, vec2(dot(vWorld.xz, e), vWorld.y / max(sqrt(1.0 - rN.y * rN.y), 0.2)), rN, rKey, 0.7);
    } else if (vMat > 8.5 && vMat < 10.5 && rN.y > 0.2 && vColor.b > vColor.r) { roofOwn = true; roofCol = vColor; }
    else if (vMat < 0.5 && rN.y > 0.9 && vHeight > 2.4 && vColor.b > 0.28) {
      roofOwn = true; roofShade = 0.8;
      roofCol = rfFlat(vColor, vWorld.xz + vWorld.y * 3.1, rKey);
    }
  #endif
  }
`,os=`
  if (roofOwn) {
    bool cool = roofCol.b > roofCol.r;
    col = roofCol * mix(vec3(1.0), cool ? vec3(0.88, 0.89, 0.92) : vec3(0.93, 0.86, 0.81), roofShade * unlit * (1.0 - 0.5 * airP));
    if (dist < 230.0) {
      float bareAt = rfBare();
      float bareW = max(fwidth(bareAt), 1e-4), bareSee = (1.0 - smoothstep(110.0, 230.0, dist)) * smoothstep(0.35, 0.75, dot(col, vec3(0.5, 0.35, 0.15)) * 1.4);
      col *= 1.0 - 0.10 * bareSee * smoothstep(-0.035, -0.004, bareAt) * (1.0 - smoothstep(-bareW, bareW, bareAt));
      col = mix(col, vec3(0.985, 0.915, 0.80), 0.46 * bareSee * smoothstep(-bareW, bareW, bareAt));
    }
    col *= mix(vec3(1.0), PL_CAST, clamp(vShade, 0.0, 1.0) * (1.0 - 0.6 * airP));
  }
`,mt=(p,t={})=>({kind:"flat",c:p,parapet:[.5,1.1],steps:.35,...t}),Ut=(p,t={})=>({kind:"tile",c:p,pitch:[16,22],over:.45,gable:"side",hip:.2,...t}),Jt={kind:"brick",h:.22,len:.9,joint:.32,per:4},Zt={kind:"stone",h:.42,len:1.5,joint:.75,per:7},fe={kind:"plaster",h:.3,len:.7,per:11},as=["#e79a72","#dd8c66","#eaa680","#d98560"],is={constantinople:{walls:["#fbf0da","#f7e7ca","#fdf5e6","#f3dfc0","#efc7a4"],wallsRare:["#e6b08c","#f6e2b2"],marks:Jt,bands:{step:1.9,h:.38,c:"#e6b08d",share:.45},floorH:3.2,roof:Ut(["#e08d66","#d67f5a","#e59b74"],{hip:.5}),window:{shape:"rect",w:.8,h:1.35,bay:3.1,c:"#9a8674",frame:"#e9d3b4",blank:.25,ground:"slit"},door:{shape:"round",w:1.4,h:2.5,c:"#76543c",frame:"#dda07c"},shop:{shape:"round",w:2.6,h:2.8,c:"#7a6350",awning:["#e9c7a4","#c98a7a","#f1e2c4"],share:1},court:{share:.3,min:200,floor:"#efe3c9",tree:.6},extras:{balcony:.55,tower:.01},far:{dense:.5,roof:"tile",walls:["#fbf0da","#f3dfc0"],roofs:["#e08d66","#d98560"]},hills:{near:"#c3cfb4",far:"#d2dfdf",trees:.45,open:[85,8],haze:"#d0dfde",sea:"#c5dade"},ground:{fields:.5,slabs:!0,rows:22,paving:"#f4ebdc",worn:"#fbf5ea",dirt:"#e7d6b6",garden:"#cbdcae",yard:"#e6d8b8"},banks:{beach:6,green:.6,sand:"#e8d8b6"},water:"#7fb6c6",trees:{cypress:5,broadleaf:4,olive:1}},cordoba:{walls:["#fdfaf2","#fbf6ea","#fefcf6","#faf3e4"],wallsRare:["#f6dfae","#f5cfb4"],marks:fe,floorH:3.1,roof:Ut(["#dda27a","#d39570","#e3b089","#cf9a7c"],{over:.3,pitch:[14,19]}),window:{shape:"horseshoe",w:.75,h:1.2,bay:3.6,c:"#7b6a5e",frame:"#e6b98f",blank:.45,ground:"none"},door:{shape:"horseshoe",w:1.5,h:2.5,c:"#6f8a86",frame:"#dfa27c"},shop:{shape:"horseshoe",w:2.1,h:2.5,c:"#7d6654",awning:["#e8d3a6","#b9c7a2","#d99f86"],share:.8},court:{share:.85,min:95,floor:"#f1e6d2",tree:.8,tiled:!0},extras:{mashrabiya:.12,tower:.012,pots:.3},far:{dense:.65,roof:"tile",walls:["#fdfaf2","#faf3e4"],roofs:["#dda27a","#cf9a7c"]},hills:{near:"#c0cdb0",far:"#d0ddd6",trees:.55,low:"copses",open:[205,6]},ground:{fields:.55,earth:!0,kind:"gravel",paving:"#f6eede",worn:"#fcf7ec",dirt:"#ecdcb8",garden:"#c9dba6",yard:"#eddfbf"},banks:{beach:4,green:.95,grass:"#b9c98b"},water:"#a3c0a8",trees:{orange:4,palm:3,cypress:3,olive:2}},paris:{walls:["#f5ead2","#f1e2c4","#f8f0de","#ecdcc0"],wallsRare:["#eecb9d","#e2c8b0"],base:{c:"#e6dcc8",share:.75},floorH:2.8,roof:Ut(["#ee9e76","#e8936a","#f2aa83","#eb986e","#9fb1c8","#e58f68","#efa27b"],{plain:!0,pitch:[48,57],over:.25,verge:.42,gable:"street",hip:0}),jetty:.38,frame:{c:"#93694a",share:1,beams:!0},window:{shape:"rect",w:.95,h:1.25,bay:2.3,c:"#7c7470",frame:"#8a664a",blank:.2,ground:"none",panes:{c:"#a87c58",cross:.42,leaf:.2,board:"#a27a55"}},door:{shape:"pointed",w:1.1,h:2.1,c:"#6c4b36",frame:"#d8c9ae"},shop:{shape:"rect",w:2.3,h:1.9,c:"#75604e",awning:["#a5b0a0","#c98f7a","#d9c69b"],share:1},extras:{stack:.95,stackC:"#efe2cb",dormer:.6},far:{dense:.45,roof:"tile",steep:!0,walls:["#f5ead2","#ecdcc0"],roofs:["#eb9b74","#9fb1c8","#e48f69"]},hills:{near:"#c4d1ae",far:"#d3ded3",trees:.5,low:"copses",open:[197.7,10]},ground:{fields:.65,lush:1,kind:"setts",paving:"#e9e0cf",worn:"#f3ecdf",dirt:"#ddcfb2",garden:"#bfd3a0",yard:"#dccfae"},banks:{beach:6,green:.8,grass:"#b5c98a",sand:"#e6d6b2",stone:"#efe2c8",deck:5,inland:5,walls:[{line:[[2.3466,48.85745],[2.344,48.8583],[2.3412,48.8591]],r:42},{line:[[2.3436,48.854],[2.3418,48.8552],[2.3402,48.8563]],r:42}]},water:"#9dc0b4",trees:{broadleaf:7,poplar:3}},alexandria:{walls:["#fdf4df","#faeed4","#fff9ea","#f7e8c8"],wallsRare:["#f3d6ac","#e9d9c4"],marks:Zt,base:{c:"#f3e3c0",share:.5},floorH:3.4,roof:mt(["#f7ead0","#f3e3c4"],{parapet:[.6,1.2],steps:.45,tiled:.35,tc:as}),window:{shape:"rect",w:.95,h:1.5,bay:2.8,c:"#87786a",frame:"#fffaf0",blank:.15,ground:"slit"},door:{shape:"rect",w:1.4,h:2.8,c:"#6f7f86",frame:"#fffaf0"},shop:{shape:"rect",w:2.4,h:2.8,c:"#7d6856",awning:["#f3e7c8","#9cb8c2","#e3b48c"],share:1},court:{share:.5,min:170,floor:"#f4e7c9",tree:.5},extras:{balcony:.12,mat:.2},far:{dense:.75,roof:"flat",walls:["#fdf4df","#f7e8c8"],roofs:["#f7ead0","#e79a72"]},hills:{near:"#cfe1e0",far:"#dbe8e6",foot:"#cfe1e0",haze:"#bdd9dc",open:[33.6,6,319,5]},ground:{fields:0,grass:.4,slabs:!0,rows:22,paving:"#fdf6e6",worn:"#fffbf1",dirt:"#f0dfb8",garden:"#cfdcaa",yard:"#efe0bc"},clear:4,banks:{beach:9,green:.25,sand:"#f2dfb4"},water:"#6fb9c6",trees:{palm:6,sycamore:2,broadleaf:1}},cairo:{walls:["#f8ecd2","#f4e2c0","#fbf2df","#efdab2"],wallsRare:["#e8c596","#fcf6e8"],marks:Zt,base:{c:"#e6bd7c",share:.9},bands:{step:1.1,h:.55,c:"#dba982",share:.18},floorH:3.3,roof:mt(["#f5e8cc","#f0dfbd"],{parapet:[.5,1.1],steps:.6}),jetty:.22,window:{shape:"rect",w:.9,h:1.5,bay:2.5,c:"#866a50",frame:"#a9794f",blank:.1,ground:"none"},door:{shape:"pointed",w:1.5,h:2.8,c:"#6b4a34",frame:"#dcb079"},shop:{shape:"rect",w:2.2,h:2.3,c:"#6f5946",awning:["#fbf3e2","#e9dcc0","#d9b27d","#b9c2ae"],awnings:.8,share:1},court:{share:.7,min:130,floor:"#efdcb4",tree:.3},extras:{windcatch:.75,mashrabiya:.85,mat:.6,pots:.4},oriels:3,catcher:2.7,jars:2,merlons:.75,far:{dense:.6,roof:"flat",walls:["#f8ecd2","#efdab2"],roofs:["#f5e8cc","#f0dfbd"]},hills:{near:"#e3d3ad",far:"#e6dcc6",low:"palms",open:[198,5]},ground:{fields:.25,grass:.2,shade:"#a58a70",shadow:[.885,.815,.76],earth:!0,paving:"#f1e2c1",worn:"#f8edd4",dirt:"#e9d3a3",garden:"#e3d5a4",yard:"#e8d2a4"},clear:1.15,water:"#93bdb0",wash:{lift:.22,sat:1.12},trees:{palm:6,sycamore:4}},carthage:{walls:["#fdf7ea","#f2c552","#fffbf2","#f6d374","#f8ebd0"],wallsRare:["#eebb4e","#f0cfae"],marks:fe,patch:{c:"#e9c48c",share:.65},floorH:3,roof:mt(["#f3e3c6","#efdab6"],{parapet:[.5,1],steps:.5}),window:{shape:"rect",w:.7,h:1.05,bay:3,c:"#7d5a45",frame:"#efdfc4",blank:.45,ground:"none"},door:{shape:"rect",w:1.2,h:2.3,c:"#8b5b46",frame:"#e7c08f"},shop:{shape:"rect",w:2,h:2.2,c:"#75604e",awning:["#8a6d9b","#c79a86","#efe0c0"],share:.25},court:{share:.8,min:90,floor:"#efdfc0",tree:.4},extras:{spouts:.9,cistern:.6,mat:.12,pots:.35},far:{dense:.5,roof:"flat",walls:["#fcf5e6","#f3dfb7"],roofs:["#f3e3c6","#efdab6"]},hills:{near:"#bfcdb0",far:"#cddcdc",trees:.4,haze:"#d3e0d8",sea:"#d1dcd3"},ground:{fields:.5,earth:!0,paving:"#f3e5c9",worn:"#faf0db",dirt:"#e9d2a6",garden:"#c6d29c",yard:"#e9d5ae"},banks:{beach:9,green:.35,sand:"#efdab0",beyond:[[10.32585,36.844]]},water:"#7dbac8",trees:{olive:6,palm:2,orange:2,pine:1}},baghdad:{walls:["#f5dfb8","#f2d7ab","#f8e8c9","#efd0a0"],wallsRare:["#faf0da","#ecbf94"],marks:Jt,floorH:3.6,roof:mt(["#f7e9cb","#f3e2bf"],{parapet:[.7,1.1],steps:.3,lip:.6,coping:.85}),window:{shape:"rect",w:.6,h:1,bay:3.8,c:"#80644c",frame:null,blank:.5,ground:"none"},door:{shape:"rect",w:1.3,h:2.5,c:"#b98a5c",frame:"#8f6a48"},shop:{shape:"pointed",w:2.6,h:2.95,c:"#8a705a",awning:["#fbf3e2","#e9e2d2","#cfdcd2"],share:1},court:{share:.95,min:85,floor:"#f6e8ca",tree:.75,open:[.46,.6]},extras:{mat:.15,windcatch:.05,dome:.03,pots:.4,beams:.35},far:{dense:.6,roof:"flat",walls:["#f7e5c4","#f2d9b0"],roofs:["#fff8e9","#fdf1da"]},hills:{near:"#b9c78c",far:"#ddd8c2",low:"palms",open:[54.5,5],foot:"#e4e6cd",plain:"#d6d9aa",haze:"#dfe2c1"},clear:2.3,ground:{fields:.72,earth:!0,paving:"#fdf5e6",worn:"#fffaf0",dirt:"#f3e2bf",garden:"#c9d8a2",yard:"#f1dfba",court:"#f8ecd3"},banks:{beach:4,green:.7,grass:"#bfcb86",sand:"#ecd3a4"},water:"#8fbdb6",wash:{lift:.2,sat:1.15},trees:{palm:9,broadleaf:1}},babylon:{walls:["#f6dcb6","#f3d2a6","#f8e4c6","#f0c79a"],wallsRare:["#fbeedb","#eebd8e"],marks:fe,floorH:3.7,roof:mt(["#f8e6c6","#f5dfb9"],{parapet:[.45,.8],steps:.35,lip:.95}),window:{shape:"rect",w:.6,h:.5,bay:3.8,c:"#735842",frame:"#a97c55",blank:.55,ground:"none",high:!0},door:{shape:"rect",w:1.25,h:2.4,c:"#8a6448",frame:"#a97c55"},shop:{shape:"rect",w:1.7,h:2.3,c:"#8a6c52",awning:["#f6e8cb","#e4c9a0"],share:.4},court:{share:.95,min:80,floor:"#f7e6c8",tree:.35,open:[.44,.58]},extras:{saw:.35,beams:.5,mat:.45,pots:.35},far:{dense:.5,roof:"flat",walls:["#f6dcb6","#f0c79a"],roofs:["#f8e6c6","#f5dfb9"]},hills:{near:"#c9d0a2",far:"#ddd8c2",low:"palms"},ground:{fields:.45,earth:!0,patches:.75,paving:"#fbf0dc",worn:"#fff8ea",dirt:"#f0dbb6",garden:"#bfd094",yard:"#efd9b2"},banks:{beach:4,green:.7,grass:"#bfcb86",sand:"#ecd3a4"},water:"#8fbdb6",wash:{lift:.16,sat:1.22},trees:{palm:9,tamarisk:2}},isfahan:{walls:["#efd3a4","#eacb98","#f3dcb3","#e4c08b"],wallsRare:["#f8ecd3","#deb483"],marks:Jt,floorH:3.3,roof:mt(["#ecd4a7","#e7cb99"],{parapet:[.5,.9],steps:.25}),window:{shape:"pointed",w:.95,h:1.5,bay:3,c:"#816a58",frame:"#f8efdc",blank:.35,ground:"none"},door:{shape:"pointed",w:1.6,h:2.8,c:"#6a7f7d",frame:"#8dbcc6"},shop:{shape:"pointed",w:2.7,h:2.9,c:"#735c4a",awning:["#d9b684","#8fb3b5"],share:1},court:{share:.9,min:100,floor:"#efdcb6",tree:.7,pool:"#9cc7cf"},extras:{dome:.75,badgir:.06,loggia:.25},far:{dense:.55,roof:"flat",domes:!0,walls:["#efd3a4","#e4c08b"],roofs:["#ecd4a7","#e7cb99"]},hills:{near:"#d9c6a6",far:"#d8d3cf",haze:"#ecdfc6",open:[166,8]},clear:1.8,ground:{fields:.15,earth:!0,paving:"#f2dfba",worn:"#f8ebcf",dirt:"#e8d0a0",garden:"#bfd298",yard:"#e7cf9f"},banks:{kind:"quay",stone:"#efe0c2",inland:3},trees:{plane:6,poplar:5,cypress:2}},venice:{walls:["#f3c3b2","#efb5a4","#f7d6c4","#f5e3b8","#f8e9cf"],wallsRare:["#e3a08c","#f1dd9e"],marks:Jt,patch:{c:"#dd9a78",share:.75},base:{c:"#f3e8d8",share:.35},floorH:3.4,roof:Ut(["#efb088","#e9a47a","#f4ba93"],{over:.45,shade:.4,pitch:[15,20],hip:.55}),window:{shape:"rect",w:.85,h:1.55,bay:2.7,c:"#6f7376",frame:"#fffaf1",blank:.12,ground:"slit",shutters:{c:"#8a9a6c",share:.75},panes:{c:"#f6ecd6",cross:.4,leaf:0,board:"#8a9a6c"}},loggia:{shape:"pointed",w:.95,h:2.3,frame:"#fffaf1"},door:{shape:"pointed",w:1.5,h:2.7,c:"#5f7470",frame:"#fffaf1"},shop:{shape:"rect",w:2.1,h:2.3,c:"#6c5a50",awning:["#c9796a","#e9d7b0","#8ea6a2"],awnings:.8,share:.9},court:{share:.2,min:260,floor:"#eee3d2",tree:.25},extras:{funnel:.95,altana:.12,balcony:.08,loggia:.6},far:{dense:.95,bank:2.5,roof:"tile",walls:["#efb9a0","#f3cbb0"],roofs:["#efb088","#f2b78f"]},hills:{near:"#c5d2c0",far:"#d3e0e8",low:"shore",haze:"#d0e2dc",sea:"#c4dcd6"},ground:{fields:0,grass:0,slabs:!0,kind:"brick",rows:44,paved:!0,paving:"#f3d9c6",worn:"#f8e8da",dirt:"#ecd3bf",garden:"#c5d6a8",yard:"#e9dcc4"},banks:{kind:"quay",stone:"#f0e2cb",inland:3.5,poles:!0},water:"#8cc0b8",trees:{broadleaf:2,cypress:1}},florence:{walls:["#f5dfa6","#f1d596","#f8e8bd","#eecb8c","#f8edcd"],wallsRare:["#efc294","#ecd2a2"],marks:Zt,base:{c:"#e3bd82",share:.85},towerC:"#ecd7ad",floorH:3.6,roof:Ut(["#f1b085","#eba476","#f4b98f"],{over:1.35,pitch:[14,18],hip:.45,brackets:"#96683f"}),window:{shape:"rect",w:.85,h:1.75,bay:2.8,c:"#7c6857",frame:"#fbf1dc",blank:.12,ground:"slit",hood:!0,panes:{c:"#e9d8b8",cross:.34,leaf:.24,board:"#a9835e"}},door:{shape:"round",w:1.7,h:3,c:"#6d4c36",frame:"#cfb180"},shop:{shape:"round",w:2.7,h:3,c:"#705944",awning:["#c47a5e","#ead9b0","#93a08a"],share:.9},court:{share:.3,min:300,floor:"#efe0c0",tree:.3},extras:{tower:.06,loggia:.2,stack:.4},far:{dense:.4,roof:"tile",walls:["#f0d39d","#e9c78c"],roofs:["#f0ae83","#f3b78d"]},hills:{near:"#bfcdb0",far:"#cddcd6",trees:.8,open:[48,11]},ground:{fields:.65,slabs:!0,rows:22,paving:"#efe5d2",worn:"#f8f1e3",dirt:"#e6d5b0",garden:"#c2d2a0",yard:"#e6d6b2"},banks:{beach:5,green:.75,grass:"#bccb8c",sand:"#ead8b4",stone:"#ead3a6",deck:5,inland:5,smooth:16,walls:[{line:[[11.2607,43.766],[11.25885,43.76685],[11.25345,43.76844],[11.2511,43.76955],[11.24795,43.77045],[11.2465,43.771]],r:48}]},water:"#9cc3b8",trees:{cypress:5,olive:4,broadleaf:1}},hormuz:{walls:["#fcf6ea","#f7eddb","#fffaf1","#f0dfc4"],wallsRare:["#e9c4a4","#ecd5a6"],marks:Zt,patch:{c:"#ecc9a2",share:.6},base:{c:"#ead7ba",share:.4},floorH:3.3,roof:mt(["#f3e6cc","#efdfc0"],{parapet:[.8,1.5],steps:.5}),window:{shape:"rect",w:.75,h:1.25,bay:3.2,c:"#7f6a5b",frame:"#fffdf6",blank:.4,ground:"slit"},door:{shape:"rect",w:1.5,h:2.6,c:"#745038",frame:"#fffdf6"},shop:{shape:"rect",w:2.3,h:2.4,c:"#725c4b",awning:["#e5cd9d","#b9705c","#7fa3a8"],awnings:.8,share:1},court:{share:.7,min:120,floor:"#f1e4c8",tree:.15},extras:{badgir:.45,mat:.85,beams:.35,pots:.65},jars:4,far:{dense:.25,roof:"flat",walls:["#fcf6ea","#f0dfc4"],roofs:["#f3e6cc","#efdfc0"]},hills:{near:"#e2c4b2",far:"#e2d6d6",sea:"#dcdfd0",bare:!0,trees:0},ground:{fields:0,grass:0,earth:!0,paving:"#f4e6cb",worn:"#faf0dc",dirt:"#ecd4ac",garden:"#d5d3a4",yard:"#ebd5b0",shade:"#a0785f"},banks:{beach:14,green:0,sand:"#f0dcb2"},water:"#7cc0c4",trees:{}}};new Map(Object.entries(is).map(([p,t])=>[t,p]));const ns=`
uniform vec4 uDetail;     // on, crack share, patch share, streak strength
uniform vec4 uDetail2;    // floor height (m), quoin share, kind (0 brick, 1 stone, 2 mud brick), putlog share
uniform vec3 uDetailCol;  // the stuff under the plaster
uniform vec4 uCourse;     // look3/facades: course height, block length (m), share of plaster walls with some, strength on stone
uniform float uPutlog;    // share of putlog holes in a stone tower
// The wall's own masonry in pen: bed joints that follow the wall in broken runs, upright joints between them, a stone here and
// there a little deeper in tone. q: metres along the wall and up, in the world's
// height (vHeight is stretched on a wall that runs on down a slope, and drew stones three times too tall); hgt: about how far over
// the wall's foot; dEnd: metres to the wall's nearer end; wk: a number
// of the wall's own; stone: 1 on a stone wall (drawn in large parts of it, fading out into bare paper between), 0 on plaster (a few
// runs only); full: 1 on a coloured stone ground floor (Florence, Cairo), drawn most of the way, with places left out.
// Every second course goes as they crowd under 5 px, and past two such steps all of it.
vec3 courseWork(vec3 col, vec2 q, float hgt, float dEnd, float wk, float stone, float full, float dist, vec3 pen) {
  float str = stone > 0.5 ? uCourse.w : smoothstep(0.02, 0.1, uCourse.z - wk);
  if (str <= 0.0) return col;
  vec2 fw = max(vec2(length(vec2(dFdx(q.x), dFdy(q.x))), length(vec2(dFdx(q.y), dFdy(q.y)))), vec2(1e-5));
  float H = uCourse.x, lvl = max(log2(fw.y * 5.0 / H), 0.0);
  float more = log2(0.42 / H);                         // a small brick goes on to be drawn several courses as one
  float see = str * (1.0 - smoothstep((stone > 0.5 ? 1.7 : 0.7) + more, (stone > 0.5 ? 2.5 : 1.3) + more, lvl));
  if (see <= 0.0) return col;
  float l0 = floor(lvl), sp = H * exp2(l0), len = uCourse.y * exp2(l0);
  float y = (q.y + H * 0.16 * (vnoise(vec2(q.x * 0.6, wk * 31.0)) - 0.5)) / sp;
  float row = floor(y), bed = floor(y + 0.5);
  // where there is any: x at the bed joint, y in the row of stones under and over it
  vec2 P;
  for (int i = 0; i < 2; i++) {
    float r = (i == 0 ? bed : row + 0.5) * exp2(l0);
    float big = vnoise(vec2(q.x * 0.13 + wk * 57.0, r * H * 0.19 + wk * 13.0));
    float run = vnoise(vec2(q.x * 0.85 / exp2(l0) + wk * 7.0, r * 7.31));
    float corner = 1.0 - smoothstep(0.0, 0.2 + (stone > 0.5 ? 2.3 : 1.3) * vnoise(vec2(r * 0.41, wk * 71.0 + (q.x > 0.0 ? 3.0 : 0.0))), dEnd);
    float foot = 1.0 - smoothstep(0.0, 0.1 + 1.3 * vnoise(vec2(q.x * 0.33, wk * 19.0)), hgt);
    float p = stone > 0.5 ? mix(1.9 * big - 0.52 + 0.4 * max(corner, foot), 0.26 + 0.95 * big, full) : max(max(0.7 * corner, 0.66 * foot), 1.0 * smoothstep(0.7, 0.92, big));
    float d = p + 0.85 * (run - 0.5);
    if (i == 0) P.x = smoothstep(0.52, 0.6, d); else P.y = smoothstep(0.55, 0.62, d);
  }
  float line = (1.0 - smoothstep(0.35, 1.1, abs(y - bed) * sp / fw.y)) * P.x * (0.6 + 0.4 * vnoise(vec2(q.x * 2.1, bed)));
  if (mod(bed, 2.0) > 0.5) line *= 1.0 - smoothstep(0.35, 0.9, lvl - l0);
  // the upright joints: each stone its own length
  float bx = q.x / len + 0.5 * mod(row, 2.0) + 0.45 * hash(vec2(row, 2.0)) + wk * 13.0;
  float j = floor(bx + 0.5), jx = j + 0.42 * (hash(vec2(j, row) + 5.0) - 0.5);
  float up = (1.0 - smoothstep(0.35, 1.1, abs(bx - jx) * len / fw.x)) * P.y * step(0.12, hash(vec2(j, row) + 17.0)) * smoothstep(3.5, 7.0, len / fw.x);
  float near = smoothstep(3.0, 6.0, sp / fw.y);
  if (stone > 0.5) {
    vec2 id = vec2(bx < jx ? j - 1.0 : j, row);
    float t = hash(id + 41.0);
    col *= mix(vec3(1.0), t > 0.72 ? vec3(0.93, 0.87, 0.77) : vec3(1.0) + 0.05 * (t - 0.36), see * near * P.y);
  }
  col = mix(col, pen, see * (stone > 0.5 ? 0.6 : 0.52) * max(line, 0.85 * up));
  // putlog holes: small dark sockets up a tower, a few of them, in loose rows
  if (stone > 0.5 && uPutlog > 0.0 && hgt > 3.6 && dEnd > 0.5) {
    vec2 g = vec2(1.9, 2.3), c = floor(q / g + vec2(wk * 3.0, 0.0));
    vec2 o = (c + 0.5 - vec2(wk * 3.0, 0.0) + vec2(0.36, 0.1) * (vec2(hash(c + 3.0), hash(c + 8.0)) - 0.5)) * g;
    vec2 a = (0.12 - abs(q - o)) / fw;
    col = mix(col, pen, 0.8 * step(hash(c + 27.0), uPutlog) * clamp(min(a.x, a.y) + 0.5, 0.0, 1.0) * smoothstep(0.7, 1.6, 0.24 / fw.y));
  }
  return col;
}
// noise in straight lines between its points: its contours are all corners, as broken plaster is
float tornNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
// q: (metres along the wall, metres over its foot); wr: metres from the wall's two ends (0, 0: not known); dist: metres from
// the eye; sh: how far in shade; pl: 1 on plaster
vec3 detailMarks(vec3 col, vec2 q, vec2 wr, float dist, float sh, float pl) {
  if (uDetail.x < 0.5 || dist > 190.0) return col;
  float mpp = max(length(fwidth(q)) * 0.7071, 1e-5);   // metres to a pixel
  float F = uDetail2.x;
  vec3 pen = vec3(0.06, 0.038, 0.025);
  float near = 1.0 - smoothstep(95.0, 175.0, dist);
  float k = floor(q.y / F + 0.5);                      // the nearest floor line
  float yk = k * F;

  // ---- quoins: a few dressed stones up the corner -------------------------------------------------------------------
  if (wr.x + wr.y > 1.0 && uDetail2.y > 0.0) {
    float dC = min(wr.x, wr.y);
    float end = wr.x < wr.y ? 0.0 : 1.0;
    float wid = floor((wr.x + wr.y) * 4.0);             // the wall, by its length
    float course = 0.36;
    float ci = floor(q.y / course);
    float wq = (mod(ci, 2.0) < 0.5 ? 0.5 : 0.24) + 0.28 * hash(vec2(ci, wid + end));   // look3: no two alike (a ladder of the same two stones)
    float onWall = step(hash(vec2(wid, end + 2.0)), uDetail2.y);
    float runs = smoothstep(0.42, 0.5, vnoise(vec2(ci * 0.35, wid + end * 7.0)));   // runs of a few stones, the rest under plaster
    if (onWall * runs > 0.0 && dC < wq + 0.05 && q.y > 0.2) {
      float inside = 1.0 - smoothstep(wq - mpp, wq, dC);
      float see = near * smoothstep(1.5, 4.0, course / mpp);
      col = mix(col, col * vec3(1.03, 1.01, 0.96) + vec3(0.015), see * inside * 0.8);
      float jy = abs(fract(q.y / course + 0.5) - 0.5) * course;          // to a bed joint
      float pj = 1.0 - smoothstep(0.35, 1.05, jy / mpp);
      float pv = 1.0 - smoothstep(0.35, 1.05, abs(dC - wq) / mpp);
      float pe = max(pj * step(dC, wq), pv * step(abs(q.y - (ci + 0.5) * course), course * 0.5));
      col = mix(col, pen, see * 0.45 * pe);
      col *= 1.0 - see * inside * 0.06 * (hash(vec2(ci, wid)) - 0.3);
    }
  }

  // ---- bare patches: plaster fallen off, the brick or stone under it. Rare, and each torn its own way: a turned box cut by
  // straight-lined noise, so its edge is all corners -----------------------------------------------------------------------
  if (pl > 0.5 && uDetail.z > 0.0) {
    float cw = 7.0;
    float cx = floor(q.x / cw);
    vec2 id = vec2(cx, k);
    float hp = hash(id + 61.3);
    bool foot = k < 0.5;
    if (hp < uDetail.z) {
      float wide = step(0.3, uDetail2.y);                   // look6: in Rome (the most of them) some are the better part of a floor high
      float rx = 0.5 + (0.9 + 0.8 * wide) * hash(id + 3.7), ry = 0.35 + (0.6 + 0.35 * wide) * hash(id + 5.9);
      vec2 c = vec2((cx + 0.5) * cw + (cw - 2.0 * rx - 1.0) * (hash(id + 8.3) - 0.5), foot ? 0.1 + ry * 0.5 : yk + 0.3 * (hash(id + 1.1) - 0.5));
      vec2 d2 = q - c;
      float tn = 1.6 * (hash(id + 14.2) - 0.5);
      d2 = vec2(d2.x + tn * d2.y, d2.y - 0.3 * tn * d2.x) / vec2(rx, ry);
      float r = max(abs(d2.x), abs(d2.y)) * 0.55 + length(d2) * 0.45;
      r += 0.95 * (tornNoise(q * 1.7 + hp * 90.0) - 0.5) + 0.42 * (tornNoise(q * 5.1 + hp * 50.0) - 0.5);
      float fr = max(fwidth(r), 1e-5);
      float see = near * smoothstep(3.0, 8.0, rx / mpp);
      if (r < 1.2 && see > 0.0) {
        float inside = 1.0 - smoothstep(-0.6, 0.6, (r - 1.0) / fr);
        // too far to tell a brick, a bare patch was one red blot (by the Colosseum it read as a stain): there it is a thin wash
        see *= mix(0.22, 1.0, smoothstep(1.4, 3.0, (uDetail2.z < 0.5 ? 0.13 : uDetail2.z < 1.5 ? 0.3 : 0.15) / mpp));
        // the stuff: courses of brick (or stone, or mud brick), each its own firing, the joints in a fine pen
        float ch = uDetail2.z < 0.5 ? 0.13 : uDetail2.z < 1.5 ? 0.3 : 0.15;
        float bl = uDetail2.z < 0.5 ? 0.34 : uDetail2.z < 1.5 ? 0.62 : 0.42;
        float row = floor(q.y / ch);
        float bx = q.x / bl + 0.5 * mod(row, 2.0) + (uDetail2.z > 0.5 ? 0.35 * hash(vec2(row, 4.0)) : 0.0);
        vec2 bid = vec2(floor(bx), row);
        vec3 stuff = uDetailCol * (0.88 + 0.26 * hash(bid + 2.0)) * mix(vec3(1.0), vec3(1.04, 0.94, 0.86), hash(bid + 7.0));
        float jY = abs(fract(q.y / ch + 0.5) - 0.5) * ch / mpp;
        float jX = abs(fract(bx + 0.5) - 0.5) * bl / mpp;
        float jSee = smoothstep(2.6, 5.0, ch / mpp);
        float joint = (1.0 - smoothstep(0.3, 1.0, min(jY, jX))) * jSee;
        stuff = mix(stuff, stuff * vec3(0.45, 0.35, 0.28), (uDetail2.z > 1.5 ? 0.5 : 0.75) * joint);
        // the plaster's broken edge stands proud: a crisp shade along the top of the hole
        stuff *= 1.0 - 0.3 * step(0.8, r) * step(0.1, d2.y);
        col = mix(col, stuff, inside * see);
        float edge = 1.0 - smoothstep(0.45, 1.2, abs(r - 1.0) / fr);
        col = mix(col, pen, see * 0.8 * edge);
      }
    }
  }

  // ---- putlog holes, beam ends: small dark sockets in a row under a floor line ------------------------------------
  if (uDetail2.w > 0.0 && k > 0.5) {
    float row = hash(vec2(floor(q.x / 9.0), k) + 21.0);
    if (row < uDetail2.w) {
      float sp = 1.35;
      float ix = floor(q.x / sp);
      vec2 c = vec2((ix + 0.5) * sp, yk - 0.32);
      vec2 dd = abs(q - c);
      float s0 = 0.09;
      float hole = (1.0 - smoothstep(s0 - mpp, s0, dd.x)) * (1.0 - smoothstep(s0 - mpp, s0, dd.y));
      float drip = (1.0 - smoothstep(0.02, 0.05, dd.x)) * step(q.y, c.y) * (1.0 - smoothstep(0.0, 0.45, c.y - q.y));
      float see = near * smoothstep(2.0, 4.0, s0 * 2.0 / mpp) * step(0.3, hash(vec2(ix, k + 3.0)));
      col = mix(col, col * vec3(0.84, 0.79, 0.72), see * 0.5 * drip * (1.0 - hole));
      col = mix(col, col * vec3(0.3, 0.22, 0.16), see * 0.85 * hole);
    }
  }
  return col;
}
// a roof tile slid out of line now and then (t: tiles across, courses up; fw: tiles to a pixel): the gap it left at its top in
// deep shade and a pen line along it, the tile itself a little paler where it lifts. Mid distance only (near, the relief draws)
vec3 roofSlips(vec3 col, vec2 t, vec2 fw) {
  if (uDetail.x < 0.5) return col;
  vec2 cell = floor(vec2(t.x + 0.5, t.y));
  float h = hash(cell + 91.7);
  if (h > 0.03 + 0.02 * vnoise(cell * 0.11)) return col;
  float see = smoothstep(4.0, 9.0, 1.0 / max(fw.x, fw.y));
  float fx = fract(t.x + 0.5) - 0.5, fy = fract(t.y);
  float sl = 0.18 + 0.22 * hash(cell + 3.3);
  float body = step(abs(fx), 0.44);
  float gap = step(1.0 - sl, fy) * body;
  col = mix(col, col * vec3(0.5, 0.38, 0.32), see * 0.75 * gap);
  col = mix(col, col * 1.07, see * (1.0 - gap) * body);
  float edge = 1.0 - smoothstep(0.4, 1.2, abs(fy - (1.0 - sl)) / fw.y);
  return mix(col, vec3(0.075, 0.042, 0.028), see * 0.7 * edge * body);
}
`;typeof performance>"u"||performance.now();const rs=`
varying float vShare;
bool notMine(float h) { return vShare < 0.9999 && (vShare < 0.0 ? h < 1.0 + vShare : h >= vShare); }`,hs=`
varying vec3 vPiece;
varying float vPart;
const vec3 PK_PEN = vec3(0.040, 0.024, 0.015);
float pkLine(float d, float mpp) { return 1.0 - smoothstep(0.4, 1.15, abs(d) / mpp); }          // a hair of the pen, d metres off
float pkIn(float d, float mpp) { return smoothstep(-0.55, 0.55, d / mpp); }                      // a crisp edge, inside where d > 0
float pkSee(float size, float mpp) { return smoothstep(2.6, 5.5, size / mpp); }                  // only while a thing is some pixels
// a wash laid in two goes, each with a dried edge
vec3 pkWash(vec3 c, vec2 p, float mpp, float amt) {
  float f = 0.62 * vnoise(p * 0.9) + 0.38 * mix(0.5, vnoise(p * 3.1 + 5.0), smoothstep(0.2, 0.06, mpp));
  float fw = max(length(vec2(dFdx(f), dFdy(f))), 1e-5);
  float a = smoothstep(-0.6, 0.6, (f - 0.42) / fw), b = smoothstep(-0.6, 0.6, (f - 0.60) / fw);
  return c * mix(vec3(1.0), vec3(0.93, 0.89, 0.83), amt * a) * mix(vec3(1.0), vec3(0.90, 0.85, 0.78), amt * b);
}
// boards: q metres along the grain and across it; H the face's size (0: not known); seed 0..1; un: how far it turns from the light
vec3 pkWood(vec3 c, vec2 q, vec2 H, float seed, float un, float mppIn) {
  float fu = max(fwidth(q.x), 1e-5), fv = max(fwidth(q.y), 1e-5);
  bool one = H.y > 0.0 && H.y < 0.36;
  const float BW = 0.21;
  float kn = floor(q.y / BW + 0.5);
  float jp = (kn + 0.34 * (hash(vec2(kn, 3.0 + seed * 90.0)) - 0.5)) * BW + 0.012 * (vnoise(vec2(q.x * 1.3, kn * 5.0)) - 0.5);
  float dj = q.y - jp;
  float id = one ? seed * 91.0 : (dj < 0.0 ? kn - 1.0 : kn) + seed * 91.0;
  float bs = one ? 1.0 : pkSee(BW, fv);
  c *= mix(1.0, 0.80 + 0.40 * hash(vec2(id, 1.7)), bs);
  c *= mix(vec3(1.0), mix(vec3(1.05, 0.96, 0.84), vec3(0.96, 1.0, 1.08), hash(vec2(id, 8.1))), bs);
  c = pkWash(c, vec2(q.x * 0.9, q.y * 2.2) + id * 3.1, max(fu, fv), 0.8);
  // the grain: strokes 5 px or so apart that start and stop, closer where the wood turns from the light
  float gv = q.y + 0.016 * (vnoise(vec2(q.x * 1.1, id * 7.0)) - 0.5);
  float lvl = max(log2(fv * 4.6 / 0.028), 0.0), l0 = floor(lvl), sp = 0.028 * exp2(l0);
  float gi = floor(gv / sp + 0.5), gline = 1.0 - smoothstep(0.3, 1.0, abs(gv - gi * sp) / fv);
  float odd = mod(gi, 2.0) > 0.5 ? 1.0 - smoothstep(0.1, 0.6, lvl - l0) : 1.0;
  float run = step(mix(0.60, 0.42, un), vnoise(vec2(q.x * 1.25 + gi * 3.7, gi * 7.7 + id)));
  c = mix(c, c * vec3(0.42, 0.34, 0.28), 0.72 * gline * odd * run * (1.0 - smoothstep(2.2, 3.6, lvl)));
  // a knot here and there
  vec2 kc = vec2(floor(q.x / 1.7), id), kp = vec2((kc.x + 0.2 + 0.6 * hash(kc)) * 1.7 - q.x, (one ? 0.5 * H.y - q.y : dj - (dj < 0.0 ? -0.5 : 0.5) * BW));
  float kr = length(kp * vec2(0.55, 1.0)), ks = step(hash(kc + 4.4), 0.3) * pkSee(0.05, fv);
  c = mix(c, PK_PEN, 0.75 * ks * max(pkLine(kr - 0.034, fv), 1.0 - smoothstep(0.008, 0.016, kr)));
  // the joints of the boards, and round a loose beam its own edges
  if (!one) c = mix(c, PK_PEN, 0.8 * bs * (1.0 - smoothstep(0.35, 1.1 + 0.5 * hash(vec2(kn, 2.0)), abs(dj) / fv)));
  if (H.y > 0.0) {
    float e = min(min(q.y, H.y - q.y) / fv, min(q.x, H.x - q.x) / fu);
    c = mix(c, PK_PEN, 0.85 * (1.0 - smoothstep(0.7, 1.7, e)) * smoothstep(2.5, 5.0, H.y / fv));
  }
  return c;
}
vec3 pkLattice(vec3 c, vec2 q) {
  const float PW = 0.8, PH = 2.4;
  vec2 m = vec2(q.x * PW, clamp(q.y, 0.0, 1.0) * PH);
  float fx = max(fwidth(m.x), 1e-5), fy = max(fwidth(m.y), 1e-5), mpp = max(fx, fy);
  float pid = floor(q.x), px = fract(q.x) * PW;
  float lo = m.y < 0.70 ? 0.09 : m.y < 1.92 ? 0.76 : 1.98, hi = m.y < 0.70 ? 0.64 : m.y < 1.92 ? 1.86 : 2.30;
  float k = m.y < 0.70 ? 0.0 : m.y < 1.92 ? 1.0 : 2.0;
  float d = min((min(px, PW - px) - 0.055) / fx, min(m.y - lo, hi - m.y) / fy);                 // pixels into the panel
  c *= 0.90 + 0.2 * hash(vec2(pid, 3.0));
  c = pkWash(c, m * 1.6 + pid, mpp, 1.0);
  vec3 wood = mix(c, c * vec3(0.5, 0.42, 0.36), 0.6 * pkLine(fract((px < 0.1 ? px : m.y) / 0.03 + 0.5) * 0.03 - 0.015, px < 0.1 ? fx : fy) * step(0.5, vnoise(m * vec2(3.0, 5.0))) * pkSee(0.03, mpp));
  vec3 dark = c * vec3(0.16, 0.12, 0.10) + vec3(0.012, 0.007, 0.004);
  vec3 inner;
  if (k < 0.5) {                                                                                 // boards, a raised field in each
    float g = fract(px / 0.115) - 0.5;
    inner = c * vec3(0.86, 0.80, 0.74);
    inner = mix(inner, PK_PEN, 0.62 * pkLine(g * 0.115, fx) * pkSee(0.115, fx));
    inner = mix(inner, PK_PEN, 0.6 * pkLine(min(min(px, PW - px) - 0.11, min(m.y - lo, hi - m.y) - 0.07), mpp) * pkSee(0.08, mpp));
  } else {                                                                                       // turned lattice: bars with a bead at every crossing
    vec2 l = vec2(px - 0.055, m.y - lo);
    float n = k < 1.5 ? 6.0 : 8.0, cw = (PW - 0.11) / n, ch = (hi - lo) / (k < 1.5 ? 10.0 : 3.0);
    vec2 g = (fract(vec2(l.x / cw, l.y / ch)) - 0.5) * vec2(cw, ch);
    g = vec2(0.5 * cw - abs(g.x), 0.5 * ch - abs(g.y));                                          // metres to the nearest bar's middle
    float sd = min(min(g.x, g.y) - 0.013, length(g) - 0.036);
    float hole = pkIn(sd, mpp);
    float see = smoothstep(2.6, 4.6, cw / mpp);
    bool open_ = k < 1.5 && hash(vec2(pid, 6.6)) < 0.22 && m.y < 1.32;                           // a small shutter standing open
    vec3 lat = mix(wood * 1.06, dark, open_ ? 1.0 : hole);
    inner = mix(mix(wood, dark, 0.42), lat, see);
    inner = mix(inner, dark, 0.6 * (1.0 - smoothstep(0.0, 0.16, hi - m.y)) * step(hash(vec2(floor(l.x / cw), 4.0)), 0.9));   // dark under the rail
    if (open_) inner = mix(inner, PK_PEN, 0.0);
  }
  vec3 o = mix(wood, inner, smoothstep(-0.5, 0.5, d));
  o = mix(o, PK_PEN, 0.9 * (1.0 - smoothstep(0.5, 1.25, abs(d))) * pkSee(0.3, mpp));
  // the mouldings: a line on every rail
  for (int i = 0; i < 3; i++) { float y = i == 0 ? 0.045 : i == 1 ? 0.70 : 2.35; o = mix(o, PK_PEN, 0.7 * pkLine(m.y - y, fy) * pkSee(0.12, fy)); }
  return o;
}
vec3 pkBrick(vec3 c, vec2 q, float un) {
  float seed = floor(q.x / 8.0);
  vec2 fq = max(fwidth(q), vec2(1e-5)); float mpp = max(fq.x, fq.y);
  bool red = c.g < c.r * 0.62;
  if (!red) c = mix(c, vec3(1.0, 0.95, 0.855), 0.5);
  vec2 bs = red ? vec2(0.27, 0.105) : vec2(0.58, 0.31);
  float w = 0.012 * (vnoise(q * vec2(2.0, 6.0) + seed) - 0.5);
  float row = floor((q.y + w) / bs.y), bx = q.x / bs.x + 0.5 * mod(row, 2.0) + (red ? 0.0 : 0.5 * hash(vec2(row, seed)));
  vec2 id = vec2(floor(bx), row + seed * 3.0);
  float see = pkSee(bs.y, fq.y);
  float h = hash(id + 2.0);
  vec3 b = c * mix(vec3(1.0), red ? (0.80 + 0.36 * h) * mix(vec3(1.05, 0.96, 0.9), vec3(1.0, 1.08, 1.12), hash(id + 5.0)) : vec3(0.90 + 0.14 * h), see);
  b = pkWash(b, q * 1.3 + seed, mpp, red ? 0.6 : 0.8);
  float joint = max(pkLine((fract((q.y + w) / bs.y + 0.5) - 0.5) * bs.y, fq.y), pkLine((fract(bx + 0.5) - 0.5) * bs.x, fq.x));
  float gone = red ? 1.0 : 0.30 + 0.70 * step(0.52, vnoise(q * 1.9 + seed * 3.0));
  b = mix(b, red ? b * vec3(0.38, 0.27, 0.22) : PK_PEN, (red ? 0.85 : 0.52) * joint * gone * see);
  // plaster still on it, its edge torn
  if (red) {
    float t = 0.62 * tornNoise(q * vec2(1.1, 0.95) + seed * 7.3) + 0.38 * tornNoise(q * 3.4 + seed) + 0.10 * smoothstep(0.6, 2.4, q.y) - 0.60;
    float ft = max(length(vec2(dFdx(t), dFdy(t))), 1e-5), in_ = smoothstep(-0.6, 0.6, t / ft), on = step(q.y, 90.0) * step(hash(vec2(seed, 1.9)), 0.7);
    vec3 pl = pkWash(vec3(0.94, 0.84, 0.70), q + 9.0, mpp, 0.8);
    b = mix(b, pl, in_ * on);
    b = mix(b, PK_PEN, 0.8 * on * (1.0 - smoothstep(0.5, 1.2, abs(t) / ft)) * pkSee(0.3, mpp));
  }
  if (q.y < 4.0) {
    // soot from the mouth: a grey wash, its foot run down in tongues; and the cap's own shadow
    float s = 0.16 + 0.55 * vnoise(vec2(q.x * 2.6, seed)) * vnoise(vec2(q.x * 7.0, seed + 4.0)) + 0.12 * vnoise(vec2(q.x * 11.0, 2.0));
    b *= mix(vec3(1.0), vec3(0.66, 0.62, 0.60), 0.8 * pkIn(s - q.y, fq.y));
    b *= mix(vec3(1.0), vec3(0.62, 0.55, 0.52), pkIn(0.09 - q.y, fq.y));
  }
  return b;
}
vec3 pkCloth(vec3 c, vec2 q, float below) {
  float kind = floor(q.x / 8.0), x = q.x - kind * 8.0, y = q.y;
  float fx = max(fwidth(x), 1e-5), fy = max(fwidth(y), 1e-5);
  float drop = max(y - 1.0, 0.0);
  if (kind > 4.5) {                                                                              // reeds, tied in rows
    float r = x / 0.05, rs = pkSee(0.05, fx);
    c *= mix(1.0, 0.82 + 0.3 * hash(vec2(floor(r), 2.0)), rs);
    c = mix(c, c * vec3(0.4, 0.32, 0.24), 0.7 * rs * pkLine((fract(r) - 0.5) * 0.05, fx));
    float ty = fract(y * 5.0) - 0.5;
    c = mix(c, PK_PEN, 0.6 * (1.0 - smoothstep(0.4, 1.2, abs(ty) / max(fwidth(y * 5.0), 1e-5))) * pkSee(0.2, fy));
  } else {
    if (kind > 2.5) {
      float sw = kind > 3.5 ? 0.42 : 0.24, sx = x / sw + 0.05 * (vnoise(vec2(y * 3.0, floor(x / sw))) - 0.5), fs = max(fwidth(sx), 1e-5);
      float d = (0.25 - abs(fract(sx) - 0.5)) / fs;                                              // crisp stripes, half and half
      vec3 other = c.b > 0.5 ? vec3(0.80, 0.50, 0.33) : vec3(0.97, 0.89, 0.76);
      c = mix(c, other, mix(0.5, smoothstep(-0.5, 0.5, d), smoothstep(1.5, 3.0, 1.0 / fs)));
    }
    c = pkWash(c, vec2(x * 1.2, y * 1.6) + kind * 5.0 + c.r * 9.0, max(fx, fy), 0.7);
    if (y < 1.0) {
      // the belly of the cloth, and its folds: strokes that run in from the wall and from the front edge
      float belly = pkIn(y - 0.42 - 0.10 * sin(x * 2.1 + kind) - 0.08 * vnoise(vec2(x * 3.0, 1.0)), fy) * pkIn(0.93 - y, fy);
      c *= mix(vec3(1.0), vec3(0.88, 0.85, 0.83), 0.75 * belly);
      float f = x / 0.31 + 0.16 * sin(y * 4.0 + x), fi = floor(f + 0.5), ff = max(fwidth(f), 1e-5), h = hash(vec2(fi, kind + 3.0));
      float on = h < 0.45 ? step(y, 0.25 + h) : step(1.35 - 0.8 * h, y);
      c = mix(c, PK_PEN, 0.62 * on * (1.0 - smoothstep(0.3, 1.05, abs(f - fi) / ff)) * smoothstep(5.0, 9.0, 1.0 / ff));
      c *= mix(1.0, 0.86, on * pkIn(f - fi, ff) * pkIn(0.22 - (f - fi), ff) * smoothstep(5.0, 9.0, 1.0 / ff));
    } else {
      float s = x / 0.27, e = abs(fract(s) - 0.5) * 2.0, cut = 0.50 + 0.44 * sqrt(max(0.0, 1.0 - e * e));
      if (drop > cut) discard;
      c *= vec3(0.90, 0.87, 0.85);
      c *= mix(vec3(1.0), vec3(0.84, 0.80, 0.78), pkIn(0.2 - drop, fy));
      c = mix(c, PK_PEN, 0.8 * (1.0 - smoothstep(1.0, 2.0, (cut - drop) / fy)) * smoothstep(3.0, 6.0, 1.0 / fy));
      c = mix(c, PK_PEN, 0.6 * pkLine((fract(s + 0.5) - 0.5), fwidth(s)) * step(0.25, drop) * smoothstep(5.0, 9.0, 1.0 / fwidth(s)));
    }
    c = mix(c, PK_PEN, 0.8 * (1.0 - smoothstep(0.5, 1.3, abs(y - 1.0) / fy)));
  }
  return c * mix(vec3(1.0), vec3(0.62, 0.55, 0.50), below);
}
vec3 pkRail(vec3 c, vec2 q) {
  float fx = max(fwidth(q.x), 1e-5), fy = max(fwidth(q.y), 1e-5), my = q.y * 0.95, fm = fy * 0.95;
  float post = 0.95, bal = 0.19;
  float dp = max(0.045, 0.6 * fx) - abs(fract(q.x / post + 0.5) - 0.5) * post;
  float db = max(0.019, 0.5 * fx) - abs(fract(q.x / bal + 0.5) - 0.5) * bal;
  float dt = my - 0.86, dl = 0.045 - abs(my - 0.14);
  if (bal / fx < 2.6) db = -1.0;                                                                 // far: posts and rails only
  float px = max(max(dp, db) / fx, max(dt, dl) / fm);
  if (px < 0.0) discard;
  c = pkWash(c * (0.88 + 0.24 * hash(vec2(floor(q.x / bal + 0.5), 3.0))), q * vec2(2.0, 1.0), max(fx, fm), 0.7);
  float big = step(max(dp, dt), 0.0) > 0.5 ? smoothstep(3.0, 6.0, 0.05 / fx) : smoothstep(2.0, 5.0, 0.09 / max(fx, fm));
  return mix(c, PK_PEN, 0.85 * big * (1.0 - smoothstep(0.7, 1.5, px)));
}
vec3 pkCorbel(vec3 c, vec2 q) {
  vec2 fq = max(fwidth(q), vec2(1e-5));
  float x = abs(fract(q.x) - 0.5) * 2.0, r = 0.62;
  float top = 0.34 + 0.34 * sqrt(max(0.0, 1.0 - (x / r) * (x / r)));
  float d = min((r - x) / (2.0 * fq.x), (top - q.y) / fq.y), see = smoothstep(4.0, 8.0, 1.0 / fq.x);
  vec3 o = mix(c, c * vec3(0.44, 0.35, 0.29), smoothstep(-0.5, 0.5, d) * mix(0.6, 1.0, see));
  o = mix(o, PK_PEN, 0.85 * see * (1.0 - smoothstep(0.4, 1.2, abs(d))));
  for (int i = 0; i < 2; i++) o = mix(o, PK_PEN, 0.8 * (1.0 - smoothstep(0.4, 1.2, abs(q.y - (i == 0 ? 0.78 : 0.95)) / fq.y)) * smoothstep(3.0, 7.0, 0.2 / fq.y));
  return o;
}
// glazed tile, drawn as a pen and a small brush would: pale scrolls and rosettes left out of the blue, whole at any distance because
// the pattern doubles its size before it would crowd. p in cells; pl a pixel in cells; x: how much pale, y: how much pen, z: the flower
vec3 pkScroll(vec2 p, float pl) {
  float row = floor(p.y);
  vec2 g = vec2(p.x + 0.5 * mod(row, 2.0), p.y), id = floor(g), f = fract(g) - 0.5;
  float h = hash(id + 3.0), w = max(0.03, 0.42 * pl);
  float r = length(f), a = r > 1e-3 ? atan(f.y, f.x) : 0.0, pet = 0.13 + 0.035 * cos(6.0 * a + h * 6.0);
  float v1 = f.y - 0.36 * sin(6.2832 * g.x + 1.6), v2 = f.y + 0.36 * sin(6.2832 * g.x + 1.6);
  float vine = max(1.0 - smoothstep(w, w + pl, abs(v1) * 0.45), (1.0 - smoothstep(w, w + pl, abs(v2) * 0.45)) * 0.8) * step(0.17, r) * step(0.16, vnoise(p * 2.3 + 5.0));
  vec2 lf = abs(f) - vec2(0.36, 0.22);
  float leaf = 1.0 - smoothstep(0.065, 0.065 + pl, length(vec2(lf.x * 0.8 + lf.y * 0.5, lf.y * 1.5)));
  float flower = 1.0 - smoothstep(pet, pet + pl, r);
  float pen = (1.0 - smoothstep(0.6 * pl, 1.3 * pl, abs(r - pet))) + (1.0 - smoothstep(0.05, 0.05 + pl, r));
  return vec3(max(max(vine, leaf), flower), clamp(pen, 0.0, 1.0), flower);
}
// writing: tall uprights that lean and stop at their own heights over a running, looping line, with dots. x in heights of the band
float pkScript(vec2 q, vec2 fq, float k) {
  float sp = 0.17 * k, i = floor(q.x / sp), out_ = 0.0;
  for (int j = -1; j <= 1; j++) {
    float n = i + float(j), h = hash(vec2(n, 4.0)), h2 = hash(vec2(n, 9.0)), top = h < 0.22 ? 0.42 : 0.56 + 0.32 * h2;
    float x = (n + 0.5 + 0.3 * (h2 - 0.5)) * sp + 0.10 * k * (q.y - 0.4) * (h - 0.3);
    out_ = max(out_, (1.0 - smoothstep(0.022 * k, 0.022 * k + fq.x, abs(q.x - x))) * step(0.24, q.y) * step(q.y, top));
  }
  float bowl = 0.27 + 0.075 * sin(q.x / sp * 2.1) + 0.05 * sin(q.x / sp * 0.9 + 2.0);
  out_ = max(out_, (1.0 - smoothstep(0.035, 0.035 + fq.y, abs(q.y - bowl))) * step(0.2, vnoise(vec2(q.x / sp * 0.8, 3.0))));
  float up = 0.70 + 0.07 * sin(q.x / sp * 1.3 + 1.0);
  return max(out_, (1.0 - smoothstep(0.022, 0.022 + fq.y, abs(q.y - up))) * step(0.62, vnoise(vec2(q.x / sp * 0.6, 8.0))));
}
vec3 pkTile(vec3 c, vec2 r, float un) {
  float kind = floor((r.x + 4.0) / 96.0);
  vec2 q = vec2(r.x - kind * 96.0, r.y), fq = max(fwidth(q), vec2(1e-5));
  float mpp = max(fq.x, fq.y);
  bool blue = c.b > c.r;
  vec3 pale = blue ? vec3(0.93, 0.925, 0.86) : vec3(0.985, 0.955, 0.88), deep = blue ? c * vec3(0.30, 0.42, 0.62) : vec3(0.10, 0.22, 0.46);
  vec3 o = c;
  if (kind > 0.5 && kind < 1.5) {
    float k = exp2(clamp(ceil(log2(fq.x * 4.2 / 0.17)), 0.0, 3.0));
    float in_ = min(q.y, 1.0 - q.y);
    o = mix(c, pale, 0.94 * pkScript(q, fq, k) * step(0.13, in_));
    o = mix(o, pale, smoothstep(0.5 * fq.y, -0.5 * fq.y, abs(in_ - 0.075) - max(0.03, 0.4 * fq.y)));
    o = mix(o, PK_PEN, 0.8 * (1.0 - smoothstep(0.5, 1.3, in_ / fq.y)));
  } else if (kind > 1.5 && kind < 2.5) {
    float lv = max(ceil(log2(mpp * 4.5 / 0.62)), 0.0), s = 0.62 * exp2(lv), u = (q.x + q.y * 0.8) / s, v = (q.x - q.y * 0.8) / s, pl = mpp * 1.2 / s;
    float a = abs(fract(u) - 0.5), b = abs(fract(v) - 0.5), w = max(0.13, 0.5 * pl);
    float la = 1.0 - smoothstep(w, w + pl, a), lb = 1.0 - smoothstep(w, w + pl, b);
    o = mix(o, deep, 0.85 * la); o = mix(o, pale, 0.9 * lb);
    o = mix(o, deep, 0.9 * (1.0 - smoothstep(0.13, 0.13 + pl, length(vec2(fract(u), fract(v)) - 0.5 - 0.5 * step(0.5, vec2(fract(u), fract(v))) + 0.25))));
  } else if (kind > 3.5) {
    // brick laid in rings: the pen keeps to stretches of them, a few short uprights between, more where it turns from the sun
    float lv = max(ceil(log2(fq.y * 6.0 / 0.26)), 0.0), sp = 0.26 * exp2(lv), y = q.y + 0.05 * (vnoise(q * vec2(0.6, 0.3)) - 0.5), i = floor(y / sp + 0.5);
    float ring = pkLine(y - i * sp, fq.y), bx = q.x / (sp * 2.0) + 0.5 * mod(floor(y / sp), 2.0), up = pkLine((fract(bx) - 0.5) * sp * 2.0, fq.x);
    float zone = 0.6 * vnoise(q * 0.35 + 3.0) + 0.4 * vnoise(q * 1.1 + 9.0) + 0.22 * (un - 0.5);
    o = pkWash(o, q * 0.5, mpp, 1.0);
    o = mix(o, PK_PEN, 0.5 * step(0.52, zone) * max(ring * step(0.25, vnoise(vec2(q.x * 0.9, i * 3.1))), up * 0.8 * step(0.6, zone)));
  } else {
    float unit = kind > 2.5 ? 2.6 : 1.5, lv = max(log2(mpp * 11.0 / unit), 0.0), l0 = floor(lv), s = unit * exp2(l0), t = smoothstep(0.55, 0.95, lv - l0);
    vec3 a = pkScroll(q / s, mpp / s), b = pkScroll(q / (2.0 * s) + 0.37, mpp / (2.0 * s)), m = mix(a, b, t);
    // under the scrolls the field is not one blue: cartouches of a deeper one
    float cart = vnoise(q / (s * 2.6) + 4.0);
    o = mix(o, mix(o, deep, 0.55), smoothstep(-0.6, 0.6, (cart - 0.56) / max(fwidth(cart), 1e-5)));
    o = mix(o, blue ? pale : c * vec3(0.62, 0.52, 0.42), (kind > 2.5 ? 0.72 : 0.62) * m.x * mix(1.0, 0.62, smoothstep(0.5, 2.0, lv)));
    o = mix(o, blue ? vec3(0.86, 0.66, 0.30) : deep, 0.4 * m.z * step(0.5, hash(floor(q / s))));
    o = mix(o, blue ? deep * 0.6 : PK_PEN, 0.75 * m.y * mix(1.0, 0.4, smoothstep(0.5, 2.0, lv)));
  }
  // glazed wet over wet: two goes of the wash, and a patch of light where the glaze shines
  o = pkWash(o, q * 0.35 + kind * 7.0, mpp, 0.9);
  float shine = vnoise(q * 0.16 + 21.0 + kind);
  o = mix(o, pale, 0.30 * smoothstep(-0.7, 0.7, (shine - 0.64) / max(fwidth(shine), 1e-5)));
  if (kind > 1.5) {   // a dome, a shaft: the side away from the sun a second glaze with a crisp edge, and the pen down its outline
    float turn = un + 0.10 * (vnoise(q * 0.5 + 3.0) - 0.5);
    o *= mix(vec3(1.0), blue ? vec3(0.74, 0.79, 0.88) : vec3(0.86, 0.79, 0.70), smoothstep(-0.7, 0.7, (turn - 0.42) / max(fwidth(turn), 1e-5)));
    float face_ = abs(dot(normalize(vHint), normalize(uEye - vWorld))), ff = max(fwidth(face_), 1e-3);
    o = mix(o, PK_PEN, 0.88 * (1.0 - smoothstep(max(1.2 * ff, 0.05), max(2.2 * ff, 0.05 + ff), face_)));
  }
  return o;
}
// the courses of a big stone wall in a light pen: whole stones, in a few drifts, and the wall's own wash left alone between (Astra, check 59:
// evenly repeated detail). A joint is there when a stone on either side of it is, so none is cut off at the edge of a drift.
float pkOn(vec2 at, float seed) { return smoothstep(0.495, 0.545, 0.62 * vnoise(at * vec2(0.10, 0.15) + seed) + 0.38 * vnoise(at * 0.45 + seed + 7.0)); }
// one size of stone: how much pen, and how much darker this one is; p metres along and up the wall, y the same height with the hand's sag
vec2 pkCourses(vec2 p, float y, float sp, float seed, float fx, float fy) {
  float bl = sp * 2.1, i = floor(y / sp + 0.5), row = floor(y / sp), off = 0.5 * mod(row, 2.0) + 0.3 * hash(vec2(row, 3.0)), bx = p.x / bl + off, n = floor(bx + 0.5);
  float on = pkOn(vec2((n - off) * bl, (row + 0.5) * sp), seed);
  float onU = max(on, pkOn(vec2((n + (bx > n ? 1.0 : -1.0) - off) * bl, (row + 0.5) * sp), seed));
  float r2 = i > row ? row + 1.0 : row - 1.0, off2 = 0.5 * mod(r2, 2.0) + 0.3 * hash(vec2(r2, 3.0)), n2 = floor(p.x / bl + off2 + 0.5);
  float onB = max(on, pkOn(vec2((n2 - off2) * bl, (r2 + 0.5) * sp), seed));
  float bed = pkLine(y - i * sp, fy) * step(0.3, vnoise(vec2(p.x * 0.7 / sp, i * 3.3))), up = pkLine((fract(bx) - 0.5) * bl, fx);
  float t = hash(vec2(n, row) + 8.0);
  return vec2(max(bed * (0.05 + 0.41 * onB), up * 0.46 * onU), on * step(0.62, t) * 0.11 * (t - 0.3));
}
// (further off the stones are drawn twice as large, one size melting into the next: upright joints used to go all at once; Mac, check 60)
vec3 pkAshlar(vec3 c, vec2 p, float seed, float dist) {
  float fx = max(fwidth(p.x), 1e-5), fy = max(fwidth(p.y), 1e-5);
  float unit = vColor.g < vColor.r * 0.72 ? 0.24 : 0.48;   // a red wall is brick: smaller courses
  float lvl = max(log2(max(fy * 7.5, fx * 4.0) / unit), 0.0), l0 = floor(lvl), k = smoothstep(0.15, 0.95, lvl - l0), sp = unit * exp2(l0);
  float y = p.y + 0.03 * (vnoise(vec2(p.x * 0.35, p.y * 0.2)) - 0.5);
  vec2 a = k < 0.999 ? pkCourses(p, y, sp, seed, fx, fy) : vec2(0.0);
  if (k > 0.001) a = mix(a, pkCourses(p, y, sp * 2.0, seed, fx, fy), k);
  c *= 1.0 - a.y * vec3(0.8, 1.2, 1.9);
  return mix(c, PK_PEN, (1.0 - smoothstep(500.0, 1100.0, dist)) * a.x);
}
`,ls=`
  if (vPart > 0.5 && abs(fn.y) < 0.5) col = pkAshlar(col, vec2(alongW, vHeight), dot(vHint.xz, vec2(3.1, 7.7)), dist);
  bool pkW = abs(vMat - 2.0) < 0.5;
  if (pkW || (vMat > 14.5 && vMat < 21.5)) {
    vec3 c = vColor;
    float un = clamp(unlit, 0.0, 1.0) * (1.0 - 0.6 * airP);
    float mppP = max(max(length(dFdx(vWorld)), length(dFdy(vWorld))), 1e-5);
    if (pkW) {
      bool woody = dot(c, vec3(0.2126, 0.7152, 0.0722)) < 0.62 && c.b < c.g * 0.72;
      if (woody) c = pkWood(c + (vec3(1.0, 0.80, 0.55) - c) * 0.14, vRuv, vPiece.xy, vPiece.z, un, mppP);
      else c = pkWash(c, vec2(alongW, vWorld.y) * 1.7, mppP, 0.6);                               // dressed stone: a lintel, a sill
    } else if (vMat < 15.5) c = pkLattice(c + (vec3(1.0, 0.80, 0.55) - c) * 0.20, vRuv);
    else if (vMat < 16.5) c = pkBrick(c, vRuv, un);
    else if (vMat < 17.5) c = pkCloth(c, vRuv, step(dot(uEye - vWorld, vHint), 0.0));
    else if (vMat < 18.5) c = pkRail(c, vRuv);
    else if (vMat > 20.5) c = pkTile(c, vRuv, un);
    else if (vMat > 19.5) c = pkCorbel(mix(c, vec3(1.0, 0.955, 0.865), 0.7 * uWall.x), vRuv);
    // light: the wall's three values, a little stronger, and on the side away from the sun slanting strokes over them
    c *= mix(vec3(1.0), vMat > 15.5 && vMat < 16.5 && c.g > c.r * 0.7 ? vec3(0.90, 0.84, 0.75) : vec3(0.84, 0.77, 0.71), un);
    c *= mix(vec3(1.0), vec3(0.74, 0.69, 0.66), clamp(vShade, 0.0, 1.0) * (1.0 - 0.5 * un) * (1.0 - 0.6 * airP));
    if (abs(fn.y) < 0.6 && (vMat > 15.5 && vMat < 16.5)) {
      vec2 h = penHatch(vec2(alongW, vWorld.y), 0.8, 4.6);
      c = mix(c, PK_PEN, 0.34 * h.x * smoothstep(0.62, 0.7, unlit) * step(0.2, h.y) * (1.0 - smoothstep(170.0, 300.0, dist)));
    }
    col = c;
  }
`,de=p=>`vec3(${p.map(t=>t.toFixed(3)).join(", ")})`,cs=.045,fs=.06,ds=.48,ps=.42,ms=.62,us={roof:1,cover:5,tileEnd:14},ze=[650,3600],xs={value:st.on};typeof window<"u"&&/[?&]lookTest=street\b/.test(window.location?.search??"")&&(window.__paintLight=xs),`${rs}${de(st.shade)}${de(st.cast)}${de(st.sun)}${st.paper.toFixed(3)}${st.foot.m.toFixed(3)}${st.foot.depth.toFixed(3)}${st.air[0].toFixed(1)}${st.air[1].toFixed(1)}${ze[0].toFixed(1)}${Ke()}${Je}${Qe}${ns}${hs}${It.size.toFixed(2)}${It.lift.toFixed(3)}${It.toneWall.toFixed(3)}${It.toneRoof.toFixed(3)}${It.deep.toFixed(3)}${es({tileW:ds,course:ms,coverCourse:ps})}${ss(us)}${cs.toFixed(3)}${fs.toFixed(2)}${Ze}${ts}${ls}${os}${ze[0].toFixed(1)}`;const Ae=(p,t,e)=>{let s=Math.imul(p|0,374761393)+Math.imul(t|0,668265263)+Math.imul(e|0,2246822519)|0;return s=Math.imul(s^s>>>13,1274126177),s^=s>>>16,(s>>>0)/4294967296*2-1},ut=new Uint8Array(512),ys=new Float32Array(256);for(let p=0;p<256;p++)ut[p]=p,ys[p]=Ae(p,0,5);for(let p=255;p>0;p--){const t=Math.floor((Ae(p,1,7)+1)/2*(p+1))%(p+1),e=ut[p];ut[p]=ut[t],ut[t]=e}for(let p=0;p<256;p++)ut[p+256]=ut[p];const G=p=>{let t=p>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},O={ink:0,body:1,wash:2,mark:3,limbInk:4,limb:5,twig:6},L={pine:0,cypress:1,bush:2,bark:3,palm:4,palmTrunk:5,date:6,plane:7,lime:8,oak:9,poplar:10,olive:11,orange:12,orangeFruit:13,fig:14,tamarisk:15},T=(p,t,e=1)=>[p[0]+t[0]*e,p[1]+t[1]*e,p[2]+t[2]*e],lt=(p,t,e)=>p.map((s,o)=>s+(t[o]-s)*e),C=p=>{const t=Math.hypot(...p)||1;return p.map(e=>e/t)};function xt(p,t){return e=>{let s=0;for(const{c:o,r:a}of p){const h=Math.hypot((e[0]-o[0])/a[0],(e[1]-o[1])/a[1],(e[2]-o[2])/a[2]);s+=Math.exp(-(h-1)*Math.min(a[0],a[1],a[2])/t)}return-Math.log(Math.max(s,1e-300))*t}}function pe(p,t,e,s){let o=0,a=s;if(p(T(t,e,a))<0)return T(t,e,a);const h=24;for(let i=h-1;i>=0;i--){const l=s*i/h;if(p(T(t,e,l))<0){o=l;break}a=l}for(let i=0;i<10;i++){const l=(o+a)/2;p(T(t,e,l))<0?o=l:a=l}return T(t,e,(o+a)/2)}const qe=(p,t,e=.004)=>C([0,1,2].map(s=>{const o=[...t],a=[...t];return o[s]+=e,a[s]-=e,p(o)-p(a)}));function yt(){const p=Object.fromEntries(Object.values(O).map(i=>[i,{pos:[],nor:[],card:[],tone:[],idx:[]}])),t=(i,l,n,r,c)=>(i.pos.push(...l),i.nor.push(...n),i.card.push(...r),i.tone.push(...c),i.pos.length/3-1);return{card:(i,l,n,r,c,d,f)=>{const m=p[i],u=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>t(m,l,n,[x,y,r,i],[c,d,f]));m.idx.push(u[0],u[1],u[2],u[0],u[2],u[3])},limb:(i,l,n,r=L.bark)=>{for(const c of[O.limbInk,O.limb]){const d=p[c];let f=0,m=null;i.forEach(({p:u,r:x},y)=>{y&&(f+=Math.hypot(...T(u,i[y-1].p,-1)));const b=C(T(i[Math.min(y+1,i.length-1)].p,i[Math.max(y-1,0)].p,-1)),v=[-1,1].map(_=>t(d,u,b,[_,f*40,x,c],[l,n,r]));m&&d.idx.push(m[0],m[1],v[1],m[0],v[1],v[0]),m=v})}},twig:(i,l)=>{const n=p[O.twig];let r=null;i.forEach(({p:c,r:d},f)=>{const m=C(T(i[Math.min(f+1,i.length-1)].p,i[Math.max(f-1,0)].p,-1)),u=[-1,1].map(x=>t(n,c,m,[x,0,d,O.twig],[1-f/(i.length-1),l,L.bark]));r&&n.idx.push(r[0],r[1],u[1],r[0],u[1],u[0]),r=u})},body:(i,l,n,r)=>{const c=p[O.body],d=i.map(({p:f,n:m})=>t(c,f,m,[0,0,.01,O.body],[n(f,m),0,r]));for(const f of l)c.idx.push(d[f[0]],d[f[1]],d[f[2]])},finish:()=>{const i=[O.limbInk,O.ink,O.limb,O.body,O.wash,O.twig,O.mark].map(d=>p[d]),l=new ce,n=d=>new Float32Array(i.flatMap(f=>f[d]));l.setAttribute("position",new K(n("pos"),3)),l.setAttribute("normal",new K(n("nor"),3)),l.setAttribute("aCard",new K(n("card"),4)),l.setAttribute("aTone",new K(n("tone"),3));const r=[];let c=0;for(const d of i){for(const f of d.idx)r.push(c+f);c+=d.pos.length/3}return l.setIndex(r),l.userData.triangles=r.length/3,l.userData.height=1,l}}}function wt(p,t,e){const s=t.speck?{...t,size:t.size*1.55,net:[3,Math.max(4,t.net[1]-3)],tries:260}:t,[o,a]=s.net,h=[],i=[],l=s.flat??1;for(let c=0;c<=o;c++)for(let d=0;d<a;d++){const f=c/o,m=d/a*6.283,u=Math.cos(f*Math.PI),x=Math.sin(f*Math.PI)*l+1e-4,y=s.axis?pe(s.field,[0,s.axis[1]+(s.axis[0]-s.axis[1])*f,0],[Math.cos(m),0,Math.sin(m)],.2):pe(s.field,s.centre,C([Math.cos(m)*x,u,Math.sin(m)*x]),s.reach),b=qe(s.field,y);if(h.push({p:T(y,b,-(s.inset??.75)*s.size),n:b}),c){const v=(c-1)*a,_=c*a,A=(d+1)%a;i.push([v+d,_+d,_+A],[v+d,_+A,v+A])}}s.open||p.body(h,i,s.tone,s.species);const n=s.tries??5e3,r=[];for(let c=0;c<n;c++){const d=1-2*e(),f=e()*6.283,m=Math.sqrt(1-d*d),u=s.axis?C([Math.cos(f),.25,Math.sin(f)]):C([Math.cos(f)*m*(s.flat??1),d,Math.sin(f)*m*(s.flat??1)]),x=pe(s.field,s.axis?[0,s.axis[0]+(s.axis[1]-s.axis[0])*(c?e():1),0]:s.centre,u,s.axis?.2:s.reach),y=s.size*(.65+.8*e()*e()+.15*e())*(s.taper?s.taper(x):1);if(r.some(v=>Math.hypot(v.p[0]-x[0],v.p[1]-x[1],v.p[2]-x[2])<(v.r+y)*.5*s.gap))continue;const b=qe(s.field,x);r.push({p:T(x,b,-(s.sink??0)),r:y,n:b,seed:e()})}for(const c of r){const d=s.tone(c.p,c.n);p.card(O.ink,c.p,c.n,c.r,d,c.seed,s.species),p.card(O.wash,c.p,c.n,c.r,d,c.seed,s.species)}if(s.marks)for(const c of r){const d=s.tone(c.p,c.n);e()>s.marks(d,c.p)||p.card(O.mark,T(c.p,[e()-.5,e()-.5,e()-.5],c.r),c.n,c.r*(.25+.4*e()),d,e(),s.species)}return r}const Se=(p,t,e,s,o,a)=>Array.from({length:a+1},(h,i)=>{const l=i/a;return{p:[0,1,2].map(n=>(1-l)*(1-l)*p[n]+2*(1-l)*l*t[n]+l*l*e[n]),r:s+(o-s)*l}}),me=(p,t,e)=>{const s=Math.cos(e),o=Math.sin(e),a=(t[0]*p[0]+t[1]*p[1]+t[2]*p[2])*(1-s);return[p[0]*s+(t[1]*p[2]-t[2]*p[1])*o+t[0]*a,p[1]*s+(t[2]*p[0]-t[0]*p[2])*o+t[1]*a,p[2]*s+(t[0]*p[1]-t[1]*p[0])*o+t[2]*a]},ot=(p,t)=>[Math.cos(p)*Math.cos(t),Math.sin(t),Math.sin(p)*Math.cos(t)];function at(p,t,e,s,o,a,h=[0,0,0]){const i=.36*Math.hypot(...T(e,p,-1)),l=T(p,t,i),n=T(e,s,-i);return{r0:o,r1:a,at:r=>{const c=1-r,d=Math.sin(r*6.283)*(1-.4*r);return[0,1,2].map(f=>c*c*c*p[f]+3*c*c*r*l[f]+3*c*r*r*n[f]+r*r*r*e[f]+d*h[f])},along:r=>{const c=1-r;return C([0,1,2].map(d=>c*c*(l[d]-p[d])+2*c*r*(n[d]-l[d])+r*r*(e[d]-n[d])))},r:r=>o+(a-o)*r}}const vt=(p,t)=>Array.from({length:t+1},(e,s)=>({p:p.at(s/t),r:p.r(s/t)}));function ws({R:p,lean:t,foot:e,inside:s,seed:o,rnd:a}){const h=[],i=u=>1+u*(2*a()-1),l=u=>{const x=a()*6.283;return[Math.cos(x)*u,.6*(a()-.5)*u,Math.sin(x)*u]},n=(u,x,y,b)=>{const v={order:u,from:x,t:y,wood:b};return h.push(v),v},r=a()*6.283,c=o%2===1,d=c?[r,r+Math.PI]:[r];for(const[u,x]of d.entries()){const y=[t+Math.cos(x)*p*(c?.36:.16),.775,Math.sin(x)*p*(c?.36:.16)],b=c?[Math.cos(x)*.045,-.03,Math.sin(x)*.045]:[0,-.03,0],v=n(0,null,0,at(b,ot(x+2.2,1.45),y,ot(x,1),c?.0225:.028,.0075,l(.022))),_=c?4:6;let A=x+(c?.5*(a()-.5):a()*6.283);for(let P=0;P<_;P++){const W=P/(_-1),S=.64+.025*u+(c?.23:.24)*W+.014*a(),w=v.wood.at(S),z=Math.sqrt(1-W),g=p*(.42+.36*z)*i(.08),k=[t+Math.cos(A)*g+(c?w[0]-t:0)*.55,0,Math.sin(A)*g+(c?w[2]:0)*.55],q=Math.hypot(k[0]-t,k[2]),F=Math.min(1,p*.8/q);k[0]=t+(k[0]-t)*F,k[2]*=F,k[1]=e(k[0],k[2])-.004;const R=Math.atan2(k[2]-w[2],k[0]-w[0]),H=v.wood.r(S),J=n(1,v,S,at(w,ot(R+.5*(a()-.5),.72+.25*W),k,ot(R+.5*(a()-.5),.15+.35*W),H*(.86-.12*W),.0042,l(.02*Math.hypot(...T(k,w,-1)))));f(J,P<2?5:4),A+=2.44*i(.12)}f(v,3,.9)}function f(u,x,y=.4){let b=a()<.5?-1:1;for(let v=0;v<x;v++,b=-b){const _=y+(.97-y)*(v+.25*a())/(x-.4),A=u.wood.at(_),P=u.wood.along(_),W=C(me([P[0],0,P[2]],[0,1,0],b*.72*i(.2))),S=p*(.34-.14*_)*i(.18),w=T(A,W,S);w[1]=e(w[0],w[2])+.012;const z=C([W[0],.55,W[2]]),g=s(w),k=n(2,u,_,at(A,C(lt(P,z,.55)),g,C(T(C(T(g,A,-1)),[0,.35,0])),Math.min(u.wood.r(_)*.72,.0075),.002));m(k,4)}}function m(u,x,y=.38){let b=a()<.5?-1:1;for(let v=0;v<x;v++,b=-b){const _=y+(1-y)*v/(x-.6),A=u.wood.at(_),P=u.wood.along(_),W=C(me([P[0],0,P[2]],[0,1,0],b*.6*i(.3))),S=s(T(A,[W[0],1*i(.3),W[2]],.062*i(.3)));n(3,u,_,at(A,C(lt(P,C(T(S,A,-1)),.6)),S,C(T(C(T(S,A,-1)),[0,.3,0])),Math.min(u.wood.r(_)*.7,.0018),6e-4))}}return h}function vs(p=0,t=0){const e=t>0,s=t>1,o=t>2,a=G(4242+p*101),h=yt(),i=.44+.04*a(),l=.8,n=.03*(a()-.5),r=[{c:[n,l,0],r:[i*.72,.07,i*.72]}],c=8,d=a()*6.283;for(let w=0;w<c;w++){const z=d+(w+.35*(a()-.5))/c*6.283,g=i*(.58+.12*a());r.push({c:[n+Math.cos(z)*g,l-.018-.025*a(),Math.sin(z)*g],r:[i*.33,.04+.018*a(),i*.33]})}for(let w=0;w<4;w++){const z=d+w*1.7+a(),g=i*.38*a();r.push({c:[n+Math.cos(z)*g,l+.056,Math.sin(z)*g],r:[i*.32,.052,i*.34]})}const f=xt(r,.014),m=[n,l+.02,0],u=(w,z)=>l-.012-.062*Math.pow(Math.hypot(w-n,z)/i,2),x=w=>u(w[0],w[2])+.012*Math.sin(w[0]*23+p)*Math.sin(w[2]*21+2*p)-w[1],y=w=>{const z=f(w),g=x(w),k=Math.max(0,.03-Math.abs(z-g))/.03;return Math.max(z,g)+k*k*.0075},b=w=>Math.sin(w[0]*15+p*2+3*w[2])*Math.sin(w[2]*13+p+4*w[1])+.6*Math.sin(w[0]*31+1)*Math.sin(w[2]*34+9*w[1]+p);wt(h,{speck:o,field:y,centre:m,reach:.6,size:s?.095:e?.044:.031,sink:s?.03:e?.012:0,gap:s?1.2:e?1.05:.95,net:s?[4,8]:e?[6,10]:[10,20],tone:(w,z)=>{const g=Math.max(0,(w[1]-u(w[0],w[2])+.02)/(l+.15-u(w[0],w[2])));return Math.max(.05,Math.min(1,.3+.52*Math.pow(g,.8)+.08*z[1]+.17*b(w)))},species:L.pine,tries:s?500:e?1500:5e3,flat:3,marks:e?null:w=>.3-.2*w},a);const _=w=>{let z=[w[0],Math.min(w[1],l+.055),w[2]];for(let g=0;g<14&&y(z)>-.01;g++)z=lt(z,[n,l+.01,0],.07);return z},A=G(9001+p*37),P=[[9,7,4,3],[6,5,3,0],[3,2,0,0]][Math.min(t,2)],W=ws({R:i,lean:n,foot:u,inside:_,seed:p,rnd:A}),S=new Map(W.filter(w=>w.order===2).map(w=>{let z=0;for(;z<1&&w.wood.at(z)[1]<u(w.wood.at(z)[0],w.wood.at(z)[2])-.004;)z+=.05;return[w,Math.min(1,z)]}));for(const w of W){const{order:z,wood:g,from:k}=w,q=P[z],F=g.r0*977%1;if(q){if(z<3&&h.limb(vt(g,q),z?.54:.58,F),!e&&z===2&&S.get(w)<.95){const R=S.get(w);h.twig(vt({at:H=>g.at(R+(1-R)*H),r:H=>.0024-.0017*H},q),F)}z===3&&k.order===2&&h.twig(vt(g,q),F)}}return h.finish()}function gs(p=0,t=0){const e=t>0,s=t>1,o=t>2,a=G(777+p*53),h=yt(),i=.056+.01*a(),l=[];for(let c=0;c<9;c++){const d=c/8,f=i*Math.pow(Math.sin(Math.PI*Math.pow(.1+.88*d,.55)),.8),m=a()*6.283;l.push({c:[Math.cos(m)*f*.14,.1+.8*d,Math.sin(m)*f*.14],r:[f,.1,f]})}const n=xt(l,.008);return wt(h,{speck:o,field:n,centre:[0,.5,0],axis:[.05,.96],reach:.55,size:s?.075:e?.05:.033,taper:c=>1-.62*Math.max(0,(c[1]-.55)/.45),gap:s?.95:e?.74:.72,net:s?[5,5]:e?[7,6]:[14,9],inset:e?.05:.35,tone:(c,d)=>Math.max(0,Math.min(1,.3+.3*c[1]+.2*(d[1]+.2)+.12*Math.sin(c[1]*37+Math.atan2(c[2],c[0])*3))),species:L.cypress,tries:e?500:3e3,marks:()=>e?0:.12},a),h.limb([{p:[0,-.03,0],r:.014},{p:[0,.09,0],r:.012}],.4,a()),h.finish()}function bs(p=0,t=!1,e=!1){const s=G(1777+p*71+(t?13:0)),o=yt(),a=t?.42:0,h=1-a,i=t?.27:.5,l=[],n=t?7:6,r=s()*6.283;l.push({c:[0,a+h*.45,0],r:[i*.42,h*.36,i*.42]});for(let f=0;f<n;f++){const m=r+f*2.4,u=i*(.52+.22*s()),x=a+h*(.2+.42*s());l.push({c:[Math.cos(m)*u,x,Math.sin(m)*u],r:[i*(.2+.12*s()),h*(.13+.08*s()),i*(.2+.12*s())]})}l.push({c:[i*.2*(s()-.5),a+h*.82,0],r:[i*.18,h*.15,i*.18]});const c=xt(l,.012),d=(f,m)=>Math.max(0,Math.min(1,.18+.62*(f[1]-a)/h+.26*m[1]));if(wt(o,{field:c,centre:[0,a+h*.45,0],reach:1.1,size:(t?.075:.12)*(e?1.75:1),gap:e?1.1:.95,net:e?[4,6]:[8,12],tone:d,species:L.bush,tries:e?300:1800},s),t)for(let f=0;f<(e?1:4);f++){const m=r+f*1.6,u=[.01,.3,0];o.limb(f?Se(u,[Math.cos(m)*.09,.36,Math.sin(m)*.09],[Math.cos(m)*.15,a+h*.3,Math.sin(m)*.15],.012,.004,4):Se([0,-.03,0],[.015,.15,0],[0,a+h*.4,0],.018,.009,4),.55,s())}return o.finish()}function We({stems:p,limbs:t,from:e,to:s,end:o,boughs:a=2,inside:h,rnd:i,sway:l=.015}){const n=[],r=f=>1+f*(2*i()-1),c=f=>{const m=i()*6.283;return[Math.cos(m)*f,.4*(i()-.5)*f,Math.sin(m)*f]},d=(f,m,u,x)=>{const y={order:f,from:m,t:u,wood:x};return n.push(y),y};return p.forEach((f,m)=>{const u=C(T(f.top,f.base,-1)),x=d(0,null,0,at(f.base,C(lt(u,[0,1,0],.5)),f.top,u,f.r0,f.r1,c(l)));let y=(f.az??i()*6.283)+(p.length>1?.4*(i()-.5):0);for(let b=0;b<t;b++,y+=2.44*r(.1)){const v=t>1?b/(t-1):0,_=e+(s-e)*v+.01*i(),A=x.wood.at(_),P=x.wood.along(_),W=h(o(y,v,f,m)),S=Math.hypot(...T(W,A,-1)),w=C(T(W,A,-1)),z=Math.atan2(w[2],w[0]),g=Math.asin(Math.max(-1,Math.min(1,w[1]))),k=d(1,x,_,at(A,C(lt(P,w,.55)),W,ot(z,g-.25),x.wood.r(_)*.72,Math.max(.002,f.r1*.4),c(.02*S)));let q=i()<.5?-1:1;for(let F=0;F<a;F++,q=-q){const R=.35+.5*(F+.3*i())/Math.max(1,a-.5),H=k.wood.at(R),J=k.wood.along(R),gt=C(me([J[0],0,J[2]],[0,1,0],q*.7*r(.2))),bt=h(T(H,C([gt[0],.7,gt[2]]),S*.45*r(.2))),kt=C(T(bt,H,-1));d(2,k,R,at(H,C(lt(J,kt,.55)),bt,C(T(kt,[0,.2,0])),k.wood.r(R)*.7,.0012))}}}),n}const Pe={plane:{row:L.plane,cy:.635,R:.36,H:.29,ring:8,ball:.44,top:3,stems:1,limbs:5,trunk:.026,size:.036,gap:.95},lime:{row:L.lime,cy:.6,R:.28,H:.33,ring:7,ball:.44,top:2,point:1,stems:1,limbs:5,trunk:.024,size:.034,gap:.9},oak:{row:L.oak,cy:.62,R:.42,H:.28,ring:9,ball:.5,top:4,lumpy:1,stems:1,limbs:6,trunk:.034,size:.04,gap:.95,sway:.03},olive:{row:L.olive,cy:.665,R:.46,H:.27,ring:7,ball:.42,top:2,lumpy:1.5,open:!0,stems:2,limbs:3,trunk:.03,size:.05,gap:1.25,sway:.035},orange:{row:L.orange,cy:.58,R:.38,H:.36,ring:6,ball:.5,top:2,stems:1,limbs:3,trunk:.03,size:.05,gap:.82,fruit:L.orangeFruit},fig:{row:L.fig,cy:.66,R:.62,H:.27,ring:10,ball:.4,top:4,flat:1.4,stems:3,limbs:3,trunk:.034,size:.042,gap:.95}};function ks(p="plane",t=0,e=0){const s=Pe[p]??Pe.plane,o=e>0,a=e>1,h=e>2,i=G(5150+t*89+s.row*1009),l=yt(),{cy:n,R:r,H:c}=s,d=.03*(i()-.5),f=s.lumpy??.6,m=[{c:[d,n,0],r:[r*.72,c*.78,r*.72]}],u=i()*6.283;for(let g=0;g<s.ring;g++){const k=u+(g+.4*(i()-.5))/s.ring*6.283,q=r*(.56+.12*i()),F=n-c*.12+c*.3*(i()-.5)*f,R=s.ball*(.85+.3*i());m.push({c:[d+Math.cos(k)*q,F,Math.sin(k)*q],r:[r*R,c*.55,r*R]})}for(let g=0;g<s.top;g++){const k=u+g*2.4+i(),q=r*.32*i();m.push({c:[d+Math.cos(k)*q,n+c*.42,Math.sin(k)*q],r:[r*.36,c*.45,r*.36]})}s.point&&m.push({c:[d,n+c*.8,0],r:[r*.24,c*.3,r*.24]});const x=xt(m,s.open?.01:.016),y=[d,n,0],b=g=>Math.sin(g[0]*13+t*2+3*g[2])*Math.sin(g[2]*11+t+4*g[1]),v=(g,k)=>Math.max(.05,Math.min(1,.2+.58*(g[1]-n+c)/(2*c)+.12*k[1]+.12*b(g))),_=a?Math.max(s.size/.036,r/.4):s.size/.036,A=wt(l,{speck:h,field:x,centre:y,reach:.9,flat:s.flat??1,size:(a?.1:o?.052:.036)*_,sink:a?.03:o?.012:0,gap:s.gap*(a?1.2:o?1.08:1),net:a?[4,8]:o?[6,10]:[9,16],inset:s.open?1.4:.75,tone:v,species:s.row,tries:a?400:o?1200:3500,marks:o?null:g=>.28-.2*g,open:s.open},i);if(s.fruit&&e<2){const g=e?14:36;for(const k of A.filter(q=>q.n[1]>-.3).sort((q,F)=>q.seed-F.seed).slice(0,g)){const q=v(k.p,k.n),F=T(k.p,k.n,k.r*.35),R=k.r*(e?.32:.42);l.card(O.ink,F,k.n,R,q,k.seed,s.fruit),l.card(O.wash,F,k.n,R,q,k.seed,s.fruit)}}const P=g=>{let k=[...g];for(let q=0;q<16&&x(k)>-.012;q++)k=lt(k,y,.08);return k},W=G(7001+t*41+s.row*13),S=Array.from({length:s.stems},(g,k)=>{const q=u+k/s.stems*6.283+.3*W(),F=s.stems>1?r*.34:0;return{base:[Math.cos(q)*.012*(s.stems>1),-.03,Math.sin(q)*.012*(s.stems>1)],top:[d*.6+Math.cos(q)*F,n-c*.25,Math.sin(q)*F],r0:s.trunk/Math.sqrt(s.stems),r1:s.trunk*.32,az:q}}),w=We({stems:S,limbs:s.limbs,from:.5,to:.9,boughs:a?0:2,inside:P,rnd:W,sway:s.sway??.015,end:(g,k,q)=>[q.top[0]*.5+d+Math.cos(g)*r*(.6-.25*k),n-c*.1+c*.45*k,q.top[2]*.5+Math.sin(g)*r*(.6-.25*k)]}),z=[[8,6,4],[5,4,0],[3,2,0]][Math.min(e,2)];for(const{order:g,wood:k}of w)z[g]&&l.limb(vt(k,z[g]),g?.54:.58,k.r0*977%1);return l.finish()}function Ms(p=0,t=0){const e=t>0,s=t>1,o=t>2,a=G(3301+p*61),h=yt(),i=.068+.012*a(),l=[];for(let c=0;c<9;c++){const d=c/8,f=i*Math.pow(Math.sin(Math.PI*(.12+.86*Math.pow(d,.8))),.7),m=a()*6.283;l.push({c:[Math.cos(m)*f*.2,.24+.66*d,Math.sin(m)*f*.2],r:[f,.1,f]})}const n=xt(l,.01);return wt(h,{speck:o,field:n,centre:[0,.55,0],axis:[.2,.96],reach:.6,size:s?.08:e?.052:.034,taper:c=>1-.4*Math.max(0,(c[1]-.6)/.4),gap:s?1:e?.85:.82,net:s?[5,6]:e?[7,7]:[12,10],inset:e?.1:.4,tone:(c,d)=>Math.max(0,Math.min(1,.26+.38*c[1]+.2*(d[1]+.2)+.12*Math.sin(c[1]*31+Math.atan2(c[2],c[0])*3+p))),species:L.poplar,tries:e?600:3e3,marks:()=>e?0:.15},a),h.limb([{p:[0,-.03,0],r:.017},{p:[.004,.14,0],r:.014},{p:[.006,.3,0],r:.01}],.5,a()),h.finish()}function _s(p=0,t=0){const e=t>0,s=t>1,o=t>2,a=G(6607+p*43),h=yt(),i=a()*6.283,n=Array.from({length:3},(v,_)=>{const A=i+_*2.2+.4*a();return[Math.cos(A)*.2,.5+.06*a(),Math.sin(A)*.2]}),r=[{c:[0,.68,0],r:[.24,.2,.24]}];for(const v of n)r.push({c:[v[0]*1.3,v[1]+.16,v[2]*1.3],r:[.17,.16,.17]}),r.push({c:[v[0]*1.6,v[1]+.02,v[2]*1.6],r:[.12,.1,.12]});const c=xt(r,.02),d=[0,.66,0];wt(h,{speck:o,field:c,centre:d,reach:.7,size:s?.085:e?.055:.036,gap:s?1.1:e?.85:.75,net:s?[4,6]:e?[6,8]:[8,12],inset:.9,tone:(v,_)=>Math.max(.05,Math.min(1,.2+.7*(v[1]-.45)/.5+.15*_[1])),species:L.tamarisk,tries:e?600:3e3,marks:e?null:()=>.12},a);const m=v=>{let _=[...v];for(let A=0;A<16&&c(_)>-.012;A++)_=lt(_,d,.08);return _},u=G(8807+p*29),x=n.map((v,_)=>({base:[v[0]*.08,-.03,v[2]*.08],top:v,r0:.011,r1:.004,az:i+_*2.2})),y=We({stems:x,limbs:2,from:.55,to:.85,boughs:0,inside:m,rnd:u,sway:.02,end:(v,_,A)=>[A.top[0]*1.4+Math.cos(v)*.08,A.top[1]+.1+.1*_,A.top[2]*1.4+Math.sin(v)*.08]}),b=[[7,5],[4,3],[3,0]][Math.min(t,2)];for(const{order:v,wood:_}of y)b[v]&&h.limb(vt(_,b[v]),.5,_.r0*977%1);return h.finish()}function zs(p=0,t=0){const e=G(2203+p*71),s=[.06+.05*e(),e()*6.283],o=[Math.cos(s[1])*s[0],.79,Math.sin(s[1])*s[0]],a=[38,28,20,15][t],h=[];let i=e()*6.283;for(let l=0;l<a;l++,i+=2.399963){const n=(l+.5)/a,r=1.02-1.32*n+.18*(e()-.5),c=(.3+.13*e())*(1-.3*Math.max(0,n-.7)),d=i+.15*(e()-.5),f=.85+.45*n+.2*(e()-.5),m=T(o,ot(d,r-f*.5),c),u=at(T(o,ot(d,r),.01),ot(d,r),m,ot(d,r-f),.03,0),x=(.029+.007*e())*[1,1.05,1.1,2.3][t];h.push({wood:{at:u.at,along:u.along,r:y=>.0016+x*Math.sin(Math.PI*Math.pow(Math.min(1,y),.55))*(1-.25*y)},h:n})}return{top:o,fronds:h}}function As(p=0,t=0){const e=t>0,s=t>1,o=t>2,a=G(9203+p*37),h=yt(),{top:i,fronds:l}=zs(p,t),n=[{c:[i[0],i[1]+.01,i[2]],r:[.045,.04,.045]},{c:[i[0],i[1]-.03,i[2]],r:[.035,.035,.035]}],r=xt(n,.006);wt(h,{speck:o,field:r,centre:i,reach:.15,size:s?.04:e?.026:.018,gap:1,net:[4,6],inset:.6,tone:(f,m)=>Math.max(.05,Math.min(1,.35+3*(f[1]-i[1])+.2*m[1])),species:L.palm,tries:s?100:400},a);const c=[-i[2],0,i[0]].map(f=>f*.6*(a()-.5)),d=at([0,-.03,0],[0,1,0],[i[0],i[1]-.02,i[2]],C([i[0]*2,1,i[2]*2]),.031,.024,c);h.limb(vt(d,[10,6,3,1][t]),.55,a(),L.palmTrunk);for(const{wood:f,h:m}of l)h.limb(vt(f,[9,6,3,2][t]),.86-.62*m+.16*(a()-.5),a(),L.palm);if(!e){const f=3+Math.floor(a()*2);for(let m=0;m<f;m++){const u=a()*6.283,x=T(i,[Math.cos(u)*.05,-.06,Math.sin(u)*.05]);for(let y=0;y<14;y++){const b=a(),v=T(x,[Math.cos(u)*.03*b+.022*(a()-.5),-.07*b-.01*a(),Math.sin(u)*.03*b+.022*(a()-.5)]);h.card(O.ink,v,C([Math.cos(u),.2,Math.sin(u)]),.007,.5,a(),L.date),h.card(O.wash,v,C([Math.cos(u),.2,Math.sin(u)]),.007,.3+.4*b,a(),L.date)}}}return h.finish()}const Tt=p=>(t,e)=>ks(p,t,e),qs={pine:vs,cypress:gs,bush:bs,palm:As,poplar:Ms,tamarisk:_s,plane:Tt("plane"),lime:Tt("lime"),oak:Tt("oak"),olive:Tt("olive"),orange:Tt("orange"),fig:Tt("fig")},Ss=(p,t)=>qs[p](...t);function Ws(p){const t=e=>p.getAttribute(e).array;return{position:t("position"),normal:t("normal"),aCard:t("aCard"),aTone:t("aTone"),index:p.index.array,userData:{...p.userData}}}self.onmessage=({data:{list:p}})=>{for(const[t,e,s]of p)try{const o=Ws(Ss(e,s));self.postMessage({key:t,plant:o},[o.position.buffer,o.normal.buffer,o.aCard.buffer,o.aTone.buffer,o.index.buffer])}catch(o){self.postMessage({key:t,error:String(o?.message||o)})}}})();
