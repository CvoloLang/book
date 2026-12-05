import test from 'node:test';
import assert from 'node:assert/strict';
import { renderDiagramSvg } from '@cvolo/visuals';

test('connection modes validate after expressions and retain the default renderer', () => {
  const body = {kind:'canvas',children:[
    {kind:'node',id:'a',x:0,y:0,title:'A'},
    {kind:'node',id:'b',x:200,y:100,title:'B'}
  ]};
  const source = mode => JSON.stringify({body,edges:[{from:'a',to:'b',mode}]});
  assert.equal(renderDiagramSvg(source(undefined)),renderDiagramSvg(source('orthogonal')));
  for (const mode of ['straight','rounded','bezier']) assert.match(renderDiagramSvg(source(mode)),/<path d="M /);
  assert.throws(() => renderDiagramSvg(source('unknown')),/edge.mode/);
});
