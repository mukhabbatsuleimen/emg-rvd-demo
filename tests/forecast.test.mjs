import test from 'node:test';
import assert from 'node:assert/strict';
import {projectTrend} from '../forecast.js';
import {renderDesk} from '../workbench-ui.js';
import {makeV2,advance} from '../workbench-v2.js';
test('Illustrative forecast uses only supplied observations and caps extrapolation',()=>{const p=projectTrend([{at:0,v:10},{at:60,v:20}],'v');assert.equal(p.value,25);assert.equal(p.at,660);assert.equal(projectTrend([{at:0,v:10}],'v'),null);assert.equal(projectTrend([{at:0,v:10},{at:0,v:11}],'v'),null)});
test('Forecast is distinct and removed for gaps, depth, toggle off or changed regime',()=>{const s=makeV2(),o={well:'204',role:'duty',layer:'realtime',tab:'monitor',axis:'time',cursor:1,forecast:true};assert.match(renderDesk(s,o),/class="forecast-line"/);assert.doesNotMatch(renderDesk(s,{...o,forecast:false}),/class="forecast-line"/);assert.doesNotMatch(renderDesk(s,{...o,axis:'depth'}),/class="forecast-line"/);s.gap=true;assert.doesNotMatch(renderDesk(s,o),/class="forecast-line"/);s.gap=false;advance(s);advance(s);advance(s);assert.doesNotMatch(renderDesk(s,o),/class="forecast-line"/)});
