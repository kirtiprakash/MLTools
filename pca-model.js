/* Small deterministic datasets and symmetric matrix calculations for the lab. */
"use strict";
const Reduction = (() => {
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
  const sum=a=>a.reduce((s,x)=>s+x,0);
  const transpose=a=>a[0].map((_,i)=>a.map(row=>row[i]));
  const centre=rows=>{
    const means=transpose(rows).map(mean);
    return rows.map(row=>row.map((x,j)=>x-means[j]));
  };
  const gram=rows=>rows.map(a=>rows.map(b=>dot(a,b)/(rows.length-1)));
  // Jacobi rotations diagonalise a real symmetric matrix. Columns of V
  // are eigenvectors. Sort by eigenvalue and choose reproducible signs.
  function eigen(matrix) {
    const A=matrix.map(r=>r.slice()),n=A.length;
    const V=A.map((r,i)=>r.map((_,j)=>Number(i===j)));
    const tol=Math.max(1,...A.map((r,i)=>Math.abs(r[i])))*1e-12;
    for(let sweep=0;sweep<80;sweep++){
      let changed=false;
      for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
        if(Math.abs(A[i][j])<tol)continue;
        changed=true;
        const phi=.5*Math.atan2(2*A[i][j],A[i][i]-A[j][j]);
        const c=Math.cos(phi),s=Math.sin(phi);
        const ii=A[i][i],jj=A[j][j],ij=A[i][j];
        A[i][i]=c*c*ii+2*s*c*ij+s*s*jj;
        A[j][j]=s*s*ii-2*s*c*ij+c*c*jj;
        A[i][j]=A[j][i]=0;
        for(let k=0;k<n;k++){
          if(k!==i&&k!==j){
            const a=A[k][i],b=A[k][j];
            A[i][k]=A[k][i]=c*a+s*b;
            A[j][k]=A[k][j]=c*b-s*a;
          }
          const a=V[k][i],b=V[k][j];
          V[k][i]=c*a+s*b;V[k][j]=c*b-s*a;
        }
      }
      if(!changed)break;
    }
    return transpose(V).map((v,i)=>{
      const first=v.find(x=>Math.abs(x)>1e-7)??1;
      return {value:A[i][i],v:first<0?v.map(x=>-x):v};
    }).sort((a,b)=>b.value-a.value);
  }
  function pca(rows){
    const z=centre(rows),cols=transpose(z);
    const cov=cols.map(a=>cols.map(b=>dot(a,b)/(rows.length-1)));
    const axes=eigen(cov),total=sum(axes.map(a=>a.value));
    return {z,cov,axes,total,scores:z.map(row=>axes.map(a=>dot(row,a.v)))};
  }
  // Project onto the first k image components through the smaller sample
  // Gram matrix. U_k U_k^T Z is equivalent to Z V_k V_k^T.
  function imagePCA(rows){
    const z=centre(rows),avg=transpose(rows).map(mean);
    const axes=eigen(gram(z)).slice(0,rows.length-1);
    const total=sum(axes.map(a=>a.value)), modes=axes.map(({v})=>{
      const mode=avg.map(()=>0);
      for(let i=0;i<z.length;i++)for(let j=0;j<avg.length;j++)mode[j]+=v[i]*z[i][j];
      return mode;
    });
    function rebuild(index,k) {
      const out=avg.slice();
      for(let i=0;i<k;i++)for(let j=0;j<out.length;j++)out[j]+=axes[i].v[index]*modes[i][j];
      return out;
    }
    return {avg,axes,total,rebuild};
  }
  const leaves=[[4.1,2.2],[4.8,1.8],[5.4,3],[5.7,2.4],[6.2,3.6],[6.6,2.9],[7.2,4.2],
    [7.7,3.7],[8.1,4.9],[8.5,4.1],[9,5.4],[9.3,4.6],[9.9,5.7],[10.5,5.2]];
  const cloud=Array.from({length:33},(_,i)=>{
    const u=(i-16)/6,v=1.18*Math.cos(2.4*i),w=.64*Math.sin(i*4.8+.4);
    return [8+u+.5*v+.2*w,6+.6*u-.85*v+.5*w,5+.5*u-.4*v-w];
  });
  const trail=Array.from({length:35},(_,i)=>{
    const t=(-158+316*i/34)*Math.PI/180;
    return [Math.cos(t),Math.sin(t)];
  });
  // Isomap with the union of k-nearest-neighbour edges, shortest paths,
  // then one-dimensional classical multidimensional scaling.
  function isomap(points,k){
    const n=points.length;
    const dist=points.map(([x,y])=>points.map(([u,v])=>Math.hypot(x-u,y-v)));
    const graph=dist.map((r,i)=>r.map((_,j)=>i===j?0:Infinity));
    const edges=[];
    for(let i=0;i<n;i++){
      const nearest=dist[i].map((_,j)=>j).filter(j=>i!==j)
        .sort((a,b)=>Math.round((dist[i][a]-dist[i][b])*1e10)||a-b).slice(0,k);
      for(const j of nearest)if(!isFinite(graph[i][j])){
        graph[i][j]=graph[j][i]=dist[i][j];edges.push([i,j]);
      }
    }
    for(let t=0;t<n;t++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)
      graph[i][j]=Math.min(graph[i][j],graph[i][t]+graph[t][j]);
    const d2=graph.map(r=>r.map(x=>x*x)),means=d2.map(mean),all=mean(means);
    const B=d2.map((r,i)=>r.map((d,j)=>-.5*(d-means[i]-means[j]+all)));
    const first=eigen(B)[0];
    const scores=first.v.map(v=>v*Math.sqrt(first.value));
    if(scores[0]>scores[n-1])for(let i=0;i<n;i++)scores[i]*=-1;
    return {edges,scores,graph};
  }
  return {pca,dot,mean,sum,transpose,eigen,leaves,cloud,trail,isomap,imagePCA};
})();
