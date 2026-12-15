// Small geometry helpers shared by the map's builders.
import * as THREE from 'three'

/** A transform matrix from position, scale and a turn about the vertical axis. */
export const M=(x,y,z,sx,sy,sz,ry=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(sx,sy??sx,sz??sx));

/** Point in polygon (even-odd rule). P is a list of [x, z]. */
export function inPoly(x,z,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if(((zi>z)!==(zj>z))&&(x<(xj-xi)*(z-zi)/(zj-zi)+xi))c=!c}return c}
